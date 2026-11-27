import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { prisma } from './lib/prisma.js';

const app = createApp();
const server = app.listen(env.port, () => {
  logger.info(`LexPeru AI API escuchando en http://localhost:${env.port}`, {
    env: env.nodeEnv,
    ai: env.geminiApiKey ? 'gemini' : 'mock',
  });
});

async function shutdown(signal) {
  logger.info(`Recibida senal ${signal}. Cerrando servidor...`);
  server.close(async () => {
    await prisma.$disconnect().catch(() => null);
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
