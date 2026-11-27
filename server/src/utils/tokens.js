import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env, COOKIE_ACCESS, COOKIE_REFRESH } from '../config/env.js';

const ISSUER = 'lexperu-ai';

function durationToMs(value, fallback) {
  const match = /^(\d+)([smhd])$/.exec(String(value || ''));
  if (!match) return fallback;
  const amount = Number(match[1]);
  const unit = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[match[2]];
  return amount * unit;
}

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    env.jwtAccessSecret,
    { expiresIn: env.accessTokenTtl, issuer: ISSUER },
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtAccessSecret, { issuer: ISSUER });
}

export function createRefreshToken() {
  return crypto.randomBytes(48).toString('base64url');
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function refreshExpiryDate() {
  return new Date(Date.now() + env.refreshTokenDays * 86400000);
}

export function setAuthCookies(res, accessToken, refreshToken) {
  const base = { httpOnly: true, secure: env.isProduction, sameSite: 'lax', path: '/' };
  res.cookie(COOKIE_ACCESS, accessToken, {
    ...base,
    maxAge: durationToMs(env.accessTokenTtl, 15 * 60 * 1000),
  });
  res.cookie(COOKIE_REFRESH, refreshToken, {
    ...base,
    maxAge: env.refreshTokenDays * 86400000,
  });
}

export function clearAuthCookies(res) {
  res.clearCookie(COOKIE_ACCESS, { path: '/', httpOnly: true, sameSite: 'lax', secure: env.isProduction });
  res.clearCookie(COOKIE_REFRESH, { path: '/', httpOnly: true, sameSite: 'lax', secure: env.isProduction });
}
