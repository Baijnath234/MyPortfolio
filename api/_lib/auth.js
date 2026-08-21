import { createHash, randomBytes } from 'node:crypto';
import { jwtVerify, SignJWT } from 'jose';
import { getCookie } from './http.js';
import { prisma } from './db.js';

const COOKIE_NAME = 'portfolio_session';

function secret() {
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is not configured');
  return new TextEncoder().encode(process.env.AUTH_SECRET);
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(admin) {
  return new SignJWT({ sub: admin.id, email: admin.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret());
}

export async function requireAuth(req) {
  const token = getCookie(req, COOKIE_NAME);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return prisma.adminUser.findUnique({ where: { id: payload.sub } });
  } catch {
    return null;
  }
}

export function newResetToken() {
  const rawToken = randomBytes(32).toString('hex');
  return { rawToken, tokenHash: hashToken(rawToken) };
}

export function resetUrl(rawToken) {
  const baseUrl = process.env.APP_URL || 'http://localhost:5173';
  return `${baseUrl.replace(/\/$/, '')}/admin/reset-password?token=${rawToken}`;
}
