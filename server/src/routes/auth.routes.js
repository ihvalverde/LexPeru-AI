import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { env, COOKIE_REFRESH } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import {
  clearAuthCookies,
  createRefreshToken,
  hashToken,
  refreshExpiryDate,
  setAuthCookies,
  signAccessToken,
} from '../utils/tokens.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { ok: false, code: 'RATE_LIMITED', message: 'Demasiados intentos. Espera unos minutos.' },
});

const passwordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres.')
  .max(72, 'La contraseña es demasiado larga.')
  .regex(/[A-Za-z]/, 'La contraseña debe incluir al menos una letra.')
  .regex(/[0-9]/, 'La contraseña debe incluir al menos un número.');

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9\s()-]{5,19}$/, 'Teléfono inválido. Usa un número de 6 a 20 dígitos.');

const registerSchema = z.object({
  fullName: z.string().trim().min(3, 'Ingresa tu nombre completo.').max(120),
  email: z.string().trim().toLowerCase().email('Email inválido.'),
  password: passwordSchema,
  dni: z.string().trim().regex(/^\d{8}$/, 'El DNI debe tener 8 dígitos.').optional().or(z.literal('')),
  phone: phoneSchema.optional().or(z.literal('')),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email inválido.'),
  password: z.string().min(1, 'Ingresa tu contraseña.'),
});

const updateSchema = z.object({
  fullName: z.string().trim().min(3).max(120).optional(),
  phone: phoneSchema.nullable().optional(),
  dni: z.string().trim().regex(/^\d{8}$/, 'El DNI debe tener 8 dígitos.').nullable().optional(),
});

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    dni: user.dni,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  };
}

async function issueSession(user, req, res) {
  const accessToken = signAccessToken(user);
  const refreshToken = createRefreshToken();
  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(refreshToken),
      userId: user.id,
      expiresAt: refreshExpiryDate(),
      userAgent: req.get('user-agent')?.slice(0, 200) || null,
      ip: req.ip || null,
    },
  });
  setAuthCookies(res, accessToken, refreshToken);
}

router.post(
  '/register',
  limiter,
  validate({ body: registerSchema }),
  asyncHandler(async (req, res) => {
    const { fullName, email, password, dni, phone } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ApiError(409, 'Ya existe una cuenta con ese email.', 'EMAIL_IN_USE');

    if (dni) {
      const dniExists = await prisma.user.findUnique({ where: { dni } });
      if (dniExists) throw new ApiError(409, 'Ese DNI ya está registrado.', 'DNI_IN_USE');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        dni: dni || null,
        phone: phone || null,
        lastLoginAt: new Date(),
      },
    });

    await issueSession(user, req, res);
    res.status(201).json({ ok: true, user: publicUser(user) });
  }),
);

router.post(
  '/login',
  limiter,
  validate({ body: loginSchema }),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) throw new ApiError(401, 'Credenciales invalidas.', 'INVALID_CREDENTIALS');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new ApiError(401, 'Credenciales invalidas.', 'INVALID_CREDENTIALS');

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await issueSession(user, req, res);
    res.json({ ok: true, user: publicUser(user) });
  }),
);

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.[COOKIE_REFRESH];
    if (!token) throw new ApiError(401, 'No hay sesión para renovar.', 'NO_REFRESH_TOKEN');

    const stored = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      clearAuthCookies(res);
      throw new ApiError(401, 'Sesión expirada. Vuelve a iniciar sesión.', 'REFRESH_EXPIRED');
    }

    const user = await prisma.user.findUnique({ where: { id: stored.userId } });
    if (!user || !user.isActive) {
      clearAuthCookies(res);
      throw new ApiError(401, 'Usuario no disponible.', 'USER_DISABLED');
    }

    const revoked = await prisma.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (revoked.count !== 1) {
      clearAuthCookies(res);
      throw new ApiError(401, 'Sesión expirada. Vuelve a iniciar sesión.', 'REFRESH_REUSED');
    }

    await issueSession(user, req, res);

    res.json({ ok: true, user: publicUser(user) });
  }),
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.[COOKIE_REFRESH];
    if (token) {
      await prisma.refreshToken
        .updateMany({ where: { tokenHash: hashToken(token), revokedAt: null }, data: { revokedAt: new Date() } })
        .catch(() => null);
    }
    clearAuthCookies(res);
    res.json({ ok: true });
  }),
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ ok: true, user: publicUser(req.user) });
  }),
);

router.patch(
  '/me',
  requireAuth,
  validate({ body: updateSchema }),
  asyncHandler(async (req, res) => {
    const { fullName, phone, dni } = req.body;
    if (dni) {
      const dniOwner = await prisma.user.findUnique({ where: { dni } });
      if (dniOwner && dniOwner.id !== req.user.id) {
        throw new ApiError(409, 'Ese DNI ya está registrado.', 'DNI_IN_USE');
      }
    }
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(fullName !== undefined ? { fullName } : {}),
        ...(phone !== undefined ? { phone: phone || null } : {}),
        ...(dni !== undefined ? { dni: dni || null } : {}),
      },
    });
    res.json({ ok: true, user: publicUser(user) });
  }),
);

router.post(
  '/cleanup-sessions',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await prisma.refreshToken.deleteMany({
      where: {
        userId: req.user.id,
        OR: [{ expiresAt: { lt: new Date() } }, { revokedAt: { not: null } }],
      },
    });
    res.json({ ok: true, removed: result.count, sessionDays: env.refreshTokenDays });
  }),
);

export default router;
