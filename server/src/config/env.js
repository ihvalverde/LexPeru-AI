import 'dotenv/config';

const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';

function requiredInProduction(name, fallback) {
  const value = process.env[name];
  if (value) return value;
  if (isProduction) {
    throw new Error(`[env] Falta la variable obligatoria ${name} en producción.`);
  }
  return fallback;
}

function secretInProduction(name, fallback) {
  const value = requiredInProduction(name, fallback);
  if (isProduction && value.length < 32) {
    throw new Error(`[env] ${name} debe tener al menos 32 caracteres en producción.`);
  }
  return value;
}

const refreshTokenDays = Number(process.env.REFRESH_TOKEN_DAYS || 7);
const aiTimeoutMs = Number(process.env.AI_TIMEOUT_MS || 45000);
const geminiFallbackModels = (process.env.GEMINI_FALLBACK_MODELS || 'gemini-3.6-flash,gemini-3.5-flash-lite')
  .split(',')
  .map((model) => model.trim())
  .filter(Boolean);

export const env = {
  nodeEnv: isProduction ? 'production' : process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT || 4000),
  databaseUrl: requiredInProduction('DATABASE_URL', ''),
  directUrl: process.env.DIRECT_URL || process.env.DATABASE_URL || '',
  jwtAccessSecret: secretInProduction('JWT_ACCESS_SECRET', 'lexperu-dev-access-secret-change-me'),
  jwtRefreshSecret: secretInProduction('JWT_REFRESH_SECRET', 'lexperu-dev-refresh-secret-change-me'),
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || '15m',
  refreshTokenDays: Number.isFinite(refreshTokenDays) && refreshTokenDays > 0 ? refreshTokenDays : 7,
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  geminiFallbackModels,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  aiTimeoutMs: Number.isFinite(aiTimeoutMs) && aiTimeoutMs > 0 ? aiTimeoutMs : 45000,
};

export const COOKIE_ACCESS = 'lex_access';
export const COOKIE_REFRESH = 'lex_refresh';
