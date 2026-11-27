import { prisma } from '../lib/prisma.js';
import { COOKIE_ACCESS } from '../config/env.js';
import { verifyAccessToken } from '../utils/tokens.js';
import { ApiError } from '../utils/http.js';

function extractToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) return header.slice(7);
  return req.cookies?.[COOKIE_ACCESS] || null;
}

export async function requireAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) throw new ApiError(401, 'No autenticado.', 'UNAUTHENTICATED');

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new ApiError(401, 'La sesión expiró.', 'TOKEN_EXPIRED');
      }
      throw new ApiError(401, 'Token inválido.', 'TOKEN_INVALID');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        dni: true,
        phone: true,
        avatarUrl: true,
        isActive: true,
        createdAt: true,
      },
    });
    if (!user || !user.isActive) throw new ApiError(401, 'Usuario no disponible.', 'USER_DISABLED');

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
