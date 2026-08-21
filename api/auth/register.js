import bcrypt from 'bcryptjs';
import { prisma } from '../_lib/db.js';
import { createSession, normalizeEmail } from '../_lib/auth.js';
import { json, methodNotAllowed, readJson, sessionCookie } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const { email, password, confirmPassword } = await readJson(req);
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || typeof password !== 'string' || password.length < 8) return json(res, 400, { error: 'Use a valid email and a password with at least 8 characters.' });
  if (password !== confirmPassword) return json(res, 400, { error: 'Passwords do not match.' });
  if (await prisma.adminUser.count() > 0) return json(res, 403, { error: 'The first admin account has already been created. Please sign in.' });
  const admin = await prisma.adminUser.create({ data: { email: normalizedEmail, passwordHash: await bcrypt.hash(password, 12) } });
  res.setHeader('Set-Cookie', sessionCookie(await createSession(admin)));
  json(res, 201, { admin: { email: admin.email } });
}