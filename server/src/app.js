import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { prisma } from './lib/prisma.js';
import authRoutes from './routes/auth.routes.js';
import casesRoutes from './routes/cases.routes.js';
import legalRoutes from './routes/legal.routes.js';
import documentsRoutes from './routes/documents.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';

function normalizeServerlessPath(req, _res, next) {
  const route = req.query?.route;
  if (typeof route === 'string' && route.startsWith('/api/')) {
    const query = new URLSearchParams(req.url.split('?')[1] || '');
    query.delete('route');
    const suffix = query.toString();
    req.url = suffix ? `${route}?${suffix}` : route;
  } else if (req.url.startsWith('/api/index.js')) {
    req.url = `/api${req.url.slice('/api/index.js'.length)}`;
  } else if (req.url === '/api/index') {
    req.url = '/api';
  }
  next();
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  const allowed = new Set([env.clientUrl]);
  if (!env.isProduction) {
    allowed.add('http://localhost:5173');
    allowed.add('http://127.0.0.1:5173');
    allowed.add('http://localhost:4173');
    allowed.add('http://127.0.0.1:4173');
  }
  return allowed.has(origin);
}

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
  app.use(
    cors({
      credentials: true,
      origin(origin, callback) {
        if (isAllowedOrigin(origin)) return callback(null, true);
        return callback(null, false);
      },
    }),
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser());
  if (env.nodeEnv !== 'production') app.use(morgan('dev'));

  app.use(normalizeServerlessPath);

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  app.get(['/health', '/api/health'], async (_req, res) => {
    let database = 'down';
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = 'up';
    } catch {
      database = 'down';
    }
    const ok = database === 'up';
    res.setHeader('Cache-Control', 'no-store');
    res.status(ok ? 200 : 503).json({
      ok,
      service: 'lexperu-ai',
      env: env.nodeEnv,
      ai: env.geminiApiKey ? 'gemini' : 'mock',
      database,
      time: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/cases', casesRoutes);
  app.use('/api/legal', legalRoutes);
  app.use('/api/documents', documentsRoutes);

  // Fallback para proxies que eliminan el prefijo /api (p. ej. algunos rewrites).
  app.use('/auth', authRoutes);
  app.use('/cases', casesRoutes);
  app.use('/legal', legalRoutes);
  app.use('/documents', documentsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
