import crypto from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ApiError, asyncHandler, parsePagination } from '../utils/http.js';
import { analyzeCase } from '../services/ai/analyzer.js';
import { chatWithRules } from '../services/ai/mock.js';
import { geminiJson, isGeminiEnabled } from '../services/ai/gemini.js';
import { detectArea, truncate } from '../services/ai/text.js';
import { deriveCaseStatus, mergeStepProgress } from '../services/case-steps.js';
import { generateLegalDocument } from '../services/documents.js';

const router = Router();
router.use(requireAuth);

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
  message: {
    ok: false,
    code: 'RATE_LIMITED',
    message: 'Demasiadas solicitudes al asistente. Espera unos minutos e intenta nuevamente.',
  },
});

const AREAS = ['CIVIL', 'PENAL', 'LABORAL', 'FAMILIA', 'CONSTITUCIONAL', 'ADMINISTRATIVO'];
const STATUSES = ['PENDING', 'ANALYZING', 'ANALYZED', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'];
const STEP_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED'];
const DOCUMENT_TYPES = ['DEMANDA', 'CARTA_NOTARIAL', 'CARTA_RECLAMO', 'SOLICITUD', 'DENUNCIA', 'RECURSO', 'CONTRATO', 'OTRO'];

const caseInclude = {
  category: true,
  articles: {
    include: { article: { include: { category: { select: { slug: true, name: true, area: true } } } } },
    orderBy: { relevance: 'desc' },
  },
  steps: { orderBy: { order: 'asc' } },
  documents: { orderBy: { createdAt: 'desc' } },
  messages: { orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] },
};

const createSchema = z.object({
  title: z.string().trim().max(140).optional(),
  description: z.string().trim().min(30, 'Describe tu caso con al menos 30 caracteres.').max(8000),
  area: z.enum(AREAS).optional(),
  categoryId: z.string().trim().max(40).optional(),
  urgency: z.coerce.number().int().min(1).max(5).default(3),
  location: z.string().trim().max(120).optional().or(z.literal('')),
});

const listSchema = z.object({
  status: z.enum(STATUSES).optional(),
  area: z.enum(AREAS).optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

const updateSchema = z.object({
  status: z.enum(STATUSES).optional(),
  title: z.string().trim().min(3).max(140).optional(),
  urgency: z.coerce.number().int().min(1).max(5).optional(),
});

const stepSchema = z.object({
  status: z.enum(STEP_STATUSES),
  notes: z.string().trim().max(2000).optional(),
});

const messageSchema = z.object({
  content: z.string().trim().min(2, 'Escribe tu consulta.').max(2000),
});

const documentSchema = z.object({
  type: z.enum(DOCUMENT_TYPES).default('SOLICITUD'),
  title: z.string().trim().max(160).optional(),
});

function canAccess(user, legalCase) {
  return legalCase && legalCase.userId === user.id;
}

async function getOwnedCase(id, user) {
  const legalCase = await prisma.case.findUnique({ where: { id }, include: caseInclude });
  if (!legalCase) throw new ApiError(404, 'Caso no encontrado.', 'CASE_NOT_FOUND');
  if (!canAccess(user, legalCase)) throw new ApiError(403, 'No tienes acceso a este caso.', 'FORBIDDEN');
  return legalCase;
}

function makeReference() {
  const year = new Date().getFullYear();
  return `LEX-${year}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

function deriveTitle(description, area) {
  const clean = description.replace(/\s+/g, ' ').trim();
  const short = clean.length > 90 ? `${clean.slice(0, 87)}...` : clean;
  return short.charAt(0).toUpperCase() + short.slice(1) || `Caso ${area.toLowerCase()}`;
}

function buildStepData(caseId, steps) {
  const now = Date.now();
  return steps.map((step) => ({
    caseId,
    order: step.order,
    title: step.title,
    description: step.description,
    authority: step.authority,
    deadlineDays: step.deadlineDays,
    deadlineLabel: step.deadlineLabel,
    legalBasis: step.legalBasis,
    dueDate:
      Number.isFinite(step.deadlineDays) && step.deadlineDays >= 0
        ? new Date(now + step.deadlineDays * 86400000)
        : null,
  }));
}

async function persistAnalysis(caseId, analysis) {
  const articleRows = analysis.articles.map((row) => ({
    caseId,
    articleId: row.articleId,
    relevance: row.relevance,
    reasoning: row.reasoning,
  }));
  const nextSteps = buildStepData(caseId, analysis.steps);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.case.findUnique({
      where: { id: caseId },
      select: { status: true, resolvedAt: true, steps: true },
    });
    const stepRows = mergeStepProgress(existing?.steps || [], nextSteps);
    const status = deriveCaseStatus(existing?.status, stepRows);
    const resolvedAt =
      status === 'RESOLVED' ? existing?.resolvedAt || new Date() : null;

    await tx.caseArticle.deleteMany({ where: { caseId } });
    await tx.caseStep.deleteMany({ where: { caseId } });
    if (articleRows.length) {
      await tx.caseArticle.createMany({ data: articleRows, skipDuplicates: true });
    }
    if (stepRows.length) {
      await tx.caseStep.createMany({ data: stepRows });
    }
    return tx.case.update({
      where: { id: caseId },
      data: {
        categoryId: analysis.category?.id || null,
        area: analysis.detectedArea,
        status,
        resolvedAt,
        aiSummary: analysis.summary,
        entities: analysis.entities,
        legalRoute: analysis.route,
        confidence: analysis.confidence,
        aiAnalysis: {
          engine: analysis.engine,
          riskLevel: analysis.riskLevel,
          categorySlug: analysis.categorySlug,
          route: analysis.route,
          generatedAt: new Date().toISOString(),
        },
      },
      include: caseInclude,
    });
  });
}

router.post(
  '/',
  aiLimiter,
  validate({ body: createSchema }),
  asyncHandler(async (req, res) => {
    const { title, description, area, categoryId, urgency, location } = req.body;

    let category = null;
    if (categoryId) {
      category = await prisma.legalCategory.findUnique({ where: { id: categoryId } });
      if (!category) throw new ApiError(422, 'La categoría legal no existe.', 'INVALID_CATEGORY');
    }

    const detectedArea = category?.area || area || detectArea(description);

    const created = await prisma.case.create({
      data: {
        reference: makeReference(),
        userId: req.user.id,
        categoryId: category?.id || null,
        title: title || deriveTitle(description, detectedArea),
        description,
        area: detectedArea,
        urgency,
        location: location || null,
        status: 'ANALYZING',
      },
    });

    let analysis;
    try {
      analysis = await analyzeCase({
        description,
        area: detectedArea,
        urgency,
        location,
        categoryId: category?.id,
      });
      const fullCase = await persistAnalysis(created.id, analysis);
      return res.status(201).json({ ok: true, data: fullCase, engine: analysis.engine });
    } catch (error) {
      await prisma.case.update({ where: { id: created.id }, data: { status: 'PENDING' } }).catch(() => null);
      throw new ApiError(502, 'No se pudo completar el análisis del caso. Intenta nuevamente.', 'ANALYSIS_FAILED', {
        caseId: created.id,
      });
    }
  }),
);

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const cases = await prisma.case.findMany({
      where: { userId: req.user.id },
      select: { id: true, status: true, area: true, createdAt: true, reference: true, title: true, legalRoute: true },
      orderBy: { createdAt: 'desc' },
    });

    const now = new Date();
    const months = [];
    for (let index = 5; index >= 0; index -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
      months.push({
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: date.toLocaleDateString('es-PE', { month: 'short' }),
        cases: 0,
      });
    }

    const byStatus = {};
    const byArea = {};
    for (const legalCase of cases) {
      byStatus[legalCase.status] = (byStatus[legalCase.status] || 0) + 1;
      byArea[legalCase.area] = (byArea[legalCase.area] || 0) + 1;
      const key = `${legalCase.createdAt.getFullYear()}-${String(legalCase.createdAt.getMonth() + 1).padStart(2, '0')}`;
      const month = months.find((item) => item.key === key);
      if (month) month.cases += 1;
    }

    const [documents, upcomingSteps] = await Promise.all([
      prisma.document.count({ where: { userId: req.user.id } }),
      prisma.caseStep.findMany({
        where: {
          case: { userId: req.user.id },
          status: { in: ['PENDING', 'IN_PROGRESS'] },
          dueDate: { not: null },
        },
        include: { case: { select: { id: true, reference: true, title: true } } },
        orderBy: { dueDate: 'asc' },
        take: 4,
      }),
    ]);

    res.json({
      ok: true,
      data: {
        totals: {
          cases: cases.length,
          open: cases.filter((item) => ['PENDING', 'ANALYZING', 'ANALYZED', 'IN_PROGRESS'].includes(item.status)).length,
          resolved: cases.filter((item) => item.status === 'RESOLVED').length,
          documents,
        },
        byStatus,
        byArea,
        monthly: months,
        recent: cases.slice(0, 5),
        upcomingSteps,
      },
    });
  }),
);

router.get(
  '/',
  validate({ query: listSchema }),
  asyncHandler(async (req, res) => {
    const query = req.validatedQuery || req.query;
    const { status, area, q } = query;
    const { page, limit, skip } = parsePagination(query, { limit: 10 });

    const where = {
      userId: req.user.id,
      ...(status ? { status } : {}),
      ...(area ? { area } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
              { reference: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, cases] = await Promise.all([
      prisma.case.count({ where }),
      prisma.case.findMany({
        where,
        include: {
          category: { select: { id: true, slug: true, name: true, area: true, color: true } },
          _count: { select: { steps: true, documents: true, articles: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    res.json({ ok: true, data: cases, meta: { total, page, limit, pages: Math.ceil(total / limit) || 1 } });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const legalCase = await getOwnedCase(req.params.id, req.user);
    res.json({ ok: true, data: legalCase });
  }),
);

router.patch(
  '/:id',
  validate({ body: updateSchema }),
  asyncHandler(async (req, res) => {
    await getOwnedCase(req.params.id, req.user);
    const { status, title, urgency } = req.body;
    const updated = await prisma.case.update({
      where: { id: req.params.id },
      data: {
        ...(status ? { status, resolvedAt: status === 'RESOLVED' ? new Date() : null } : {}),
        ...(title ? { title } : {}),
        ...(urgency ? { urgency } : {}),
      },
      include: caseInclude,
    });
    res.json({ ok: true, data: updated });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await getOwnedCase(req.params.id, req.user);
    await prisma.case.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  }),
);

router.post(
  '/:id/analyze',
  aiLimiter,
  asyncHandler(async (req, res) => {
    const legalCase = await getOwnedCase(req.params.id, req.user);
    await prisma.case.update({ where: { id: legalCase.id }, data: { status: 'ANALYZING' } });

    try {
      const analysis = await analyzeCase({
        description: legalCase.description,
        area: legalCase.area,
        urgency: legalCase.urgency,
        location: legalCase.location,
        categoryId: legalCase.categoryId,
      });

      const updated = await persistAnalysis(legalCase.id, analysis);
      res.json({ ok: true, data: updated, engine: analysis.engine });
    } catch (error) {
      await prisma.case
        .update({ where: { id: legalCase.id }, data: { status: legalCase.status } })
        .catch(() => null);
      throw error;
    }
  }),
);

router.patch(
  '/:id/steps/:stepId',
  validate({ body: stepSchema }),
  asyncHandler(async (req, res) => {
    await getOwnedCase(req.params.id, req.user);
    const step = await prisma.caseStep.findFirst({ where: { id: req.params.stepId, caseId: req.params.id } });
    if (!step) throw new ApiError(404, 'Paso procesal no encontrado.', 'STEP_NOT_FOUND');

    const updated = await prisma.caseStep.update({
      where: { id: step.id },
      data: {
        status: req.body.status,
        notes: req.body.notes ?? step.notes,
        completedAt: req.body.status === 'COMPLETED' ? new Date() : null,
      },
    });

    const total = await prisma.caseStep.count({ where: { caseId: req.params.id } });
    const completed = await prisma.caseStep.count({
      where: { caseId: req.params.id, status: { in: ['COMPLETED', 'SKIPPED'] } },
    });
    if (total > 0 && completed === total) {
      await prisma.case.update({ where: { id: req.params.id }, data: { status: 'RESOLVED', resolvedAt: new Date() } });
    } else {
      await prisma.case.update({ where: { id: req.params.id }, data: { status: 'IN_PROGRESS' } });
    }

    res.json({ ok: true, data: updated });
  }),
);

router.post(
  '/:id/messages',
  aiLimiter,
  validate({ body: messageSchema }),
  asyncHandler(async (req, res) => {
    const legalCase = await getOwnedCase(req.params.id, req.user);
    const question = req.body.content;

    const userMessage = await prisma.caseMessage.create({
      data: { caseId: legalCase.id, role: 'user', content: question },
    });

    const history = legalCase.messages.slice(-8).map((message) => ({ role: message.role, content: message.content }));
    let replyText = null;

    if (isGeminiEnabled()) {
      const prompt = `Eres un orientador legal peruano. Responde de forma clara, breve y prudente, sin inventar normas. Devuelve SOLO JSON: {"reply":"texto"}.

CASO: ${legalCase.title} (${legalCase.area})
RESUMEN: ${truncate(legalCase.aiSummary || legalCase.description, 1200)}
VÍA: ${JSON.stringify(legalCase.legalRoute || {})}
ARTÍCULOS: ${JSON.stringify(legalCase.articles.slice(0, 6).map((row) => ({ code: row.article.code, number: row.article.articleNumber, title: row.article.title })))}
PASOS: ${JSON.stringify(legalCase.steps.map((step) => ({ title: step.title, status: step.status, dueDate: step.dueDate })))}
HISTORIAL: ${JSON.stringify(history)}
PREGUNTA: ${question}

Incluye una advertencia final de que la respuesta es orientativa.`;
      const result = await geminiJson(prompt, { temperature: 0.3, maxOutputTokens: 1200 }).catch(() => null);
      if (result && typeof result.reply === 'string' && result.reply.trim()) replyText = result.reply.trim();
    }

    if (!replyText) {
      replyText = chatWithRules({
        legalCase,
        question,
        articles: legalCase.articles,
        steps: legalCase.steps,
      });
    }

    const assistantMessage = await prisma.caseMessage.create({
      data: { caseId: legalCase.id, role: 'assistant', content: replyText },
    });

    res.status(201).json({ ok: true, data: { userMessage, assistantMessage } });
  }),
);

router.post(
  '/:id/documents',
  aiLimiter,
  validate({ body: documentSchema }),
  asyncHandler(async (req, res) => {
    const legalCase = await getOwnedCase(req.params.id, req.user);
    const { type, title } = req.body;

    const generated = await generateLegalDocument({ legalCase, type, user: req.user });

    const document = await prisma.document.create({
      data: {
        caseId: legalCase.id,
        userId: req.user.id,
        type,
        title: title || generated.title,
        content: generated.content,
      },
    });

    res.status(201).json({ ok: true, data: document });
  }),
);

export default router;
