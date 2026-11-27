import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ApiError, asyncHandler, parsePagination } from '../utils/http.js';
import { buildDocumentPdf } from '../services/pdf.js';

const router = Router();
router.use(requireAuth);

const listSchema = z.object({
  type: z.enum(['DEMANDA', 'CARTA_NOTARIAL', 'CARTA_RECLAMO', 'SOLICITUD', 'DENUNCIA', 'RECURSO', 'CONTRATO', 'OTRO']).optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

async function getOwnedDocument(id, user) {
  const document = await prisma.document.findUnique({
    where: { id },
    include: {
      case: { select: { id: true, reference: true, title: true, area: true, status: true } },
      user: { select: { fullName: true, dni: true, email: true, phone: true } },
    },
  });
  if (!document) throw new ApiError(404, 'Documento no encontrado.', 'DOCUMENT_NOT_FOUND');
  if (document.userId !== user.id) {
    throw new ApiError(403, 'No tienes acceso a este documento.', 'FORBIDDEN');
  }
  return document;
}

router.get(
  '/',
  validate({ query: listSchema }),
  asyncHandler(async (req, res) => {
    const query = req.validatedQuery || req.query;
    const { type, q } = query;
    const { page, limit, skip } = parsePagination(query, { limit: 12 });

    const where = {
      userId: req.user.id,
      ...(type ? { type } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { content: { contains: q, mode: 'insensitive' } },
              { case: { reference: { contains: q, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [total, documents] = await Promise.all([
      prisma.document.count({ where }),
      prisma.document.findMany({
        where,
        include: { case: { select: { id: true, reference: true, title: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    res.json({ ok: true, data: documents, meta: { total, page, limit, pages: Math.ceil(total / limit) || 1 } });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const document = await getOwnedDocument(req.params.id, req.user);
    res.json({ ok: true, data: document });
  }),
);

router.get(
  '/:id/pdf',
  asyncHandler(async (req, res) => {
    const document = await getOwnedDocument(req.params.id, req.user);
    const legalCase = document.case
      ? await prisma.case.findUnique({ where: { id: document.case.id }, select: { reference: true, title: true } })
      : null;

    const buffer = await buildDocumentPdf({ document, legalCase, user: document.user });

    const safeName = document.title
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 70) || 'documento';

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}.pdf"`);
    res.setHeader('Content-Length', buffer.length);
    res.send(buffer);
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await getOwnedDocument(req.params.id, req.user);
    await prisma.document.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  }),
);

export default router;
