import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { ApiError } from '../utils/http.js';
import { logger } from '../utils/logger.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`, 'NOT_FOUND'));
}

export function errorHandler(error, req, res, _next) {
  if (error instanceof ZodError) {
    return res.status(422).json({
      ok: false,
      code: 'VALIDATION_ERROR',
      message: 'Datos invalidos.',
      details: error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    });
  }

  if (error instanceof ApiError) {
    return res.status(error.status).json({
      ok: false,
      code: error.code,
      message: error.message,
      details: error.details,
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return res.status(409).json({ ok: false, code: 'DUPLICATE', message: 'Ya existe un registro con esos datos.' });
    }
    if (error.code === 'P2025') {
      return res.status(404).json({ ok: false, code: 'NOT_FOUND', message: 'El recurso no existe.' });
    }
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, code: 'BAD_JSON', message: 'El cuerpo de la solicitud no es JSON valido.' });
  }

  logger.error('Error no controlado', { message: error.message, stack: error.stack, path: req.originalUrl });

  const message =
    env.isProduction ? 'Ocurrio un error interno. Intenta nuevamente.' : error.message;

  return res.status(500).json({ ok: false, code: 'INTERNAL_ERROR', message });
}
