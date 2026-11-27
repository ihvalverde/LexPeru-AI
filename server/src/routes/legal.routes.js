import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { ApiError, asyncHandler, parsePagination } from '../utils/http.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const listSchema = z.object({
  q: z.string().trim().max(120).optional(),
  code: z.enum(['CIVIL', 'PENAL', 'CONSTITUCION', 'LABORAL', 'OTROS']).optional(),
  area: z.enum(['CIVIL', 'PENAL', 'LABORAL', 'FAMILIA', 'CONSTITUCIONAL', 'ADMINISTRATIVO']).optional(),
  category: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.legalCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { articles: true } } },
    });
    res.json({ ok: true, data: categories });
  }),
);

router.get(
  '/articles',
  validate({ query: listSchema }),
  asyncHandler(async (req, res) => {
    const query = req.validatedQuery || req.query;
    const { q, code, area, category } = query;
    const { page, limit, skip } = parsePagination(query, { limit: 20 });

    const where = {
      isActive: true,
      ...(code ? { code } : {}),
      ...(category || area
        ? { category: { ...(category ? { slug: category } : {}), ...(area ? { area } : {}) } }
        : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { summary: { contains: q, mode: 'insensitive' } },
              { content: { contains: q, mode: 'insensitive' } },
              { articleNumber: { contains: q, mode: 'insensitive' } },
              { keywords: { has: q.toLowerCase() } },
            ],
          }
        : {}),
    };

    const [total, articles] = await Promise.all([
      prisma.legalArticle.count({ where }),
      prisma.legalArticle.findMany({
        where,
        include: { category: { select: { id: true, slug: true, name: true, area: true, color: true } } },
        orderBy: [{ code: 'asc' }, { articleNumber: 'asc' }],
        skip,
        take: limit,
      }),
    ]);

    res.json({
      ok: true,
      data: articles,
      meta: { total, page, limit, pages: Math.ceil(total / limit) || 1 },
    });
  }),
);

router.get(
  '/articles/:id',
  asyncHandler(async (req, res) => {
    const article = await prisma.legalArticle.findUnique({
      where: { id: req.params.id },
      include: { category: true },
    });
    if (!article) throw new ApiError(404, 'Artículo no encontrado.', 'ARTICLE_NOT_FOUND');
    res.json({ ok: true, data: article });
  }),
);

router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const [total, byCode, totalCategories] = await Promise.all([
      prisma.legalArticle.count({ where: { isActive: true } }),
      prisma.legalArticle.groupBy({ by: ['code'], where: { isActive: true }, _count: { _all: true } }),
      prisma.legalCategory.count({ where: { isActive: true } }),
    ]);
    res.json({
      ok: true,
      data: {
        totalArticles: total,
        totalCategories,
        byCode: byCode.map((row) => ({ code: row.code, count: row._count._all })),
      },
    });
  }),
);

export default router;
