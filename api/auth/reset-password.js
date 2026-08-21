import bcrypt from 'bcryptjs';
import { prisma } from '../_lib/db.js';
import { hashToken } from '../_lib/auth.js';
import { json, methodNotAllowed, readJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const { token, password } = await readJson(req);
  if (!token || typeof password !== 'string' || password.length < 8) return json(res, 400, { error: 'Use a reset link and a password with at least 8 characters.' });
  const resetToken = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) return json(res, 400, { error: 'This reset link is invalid or expired.' });
  await prisma.$transaction([
    prisma.adminUser.update({ where: { id: resetToken.adminId }, data: { passwordHash: await bcrypt.hash(password, 12) } }),
    prisma.passwordResetToken.update({ where: { id: resetToken.id }, data: { usedAt: new Date() } })
  ]);
  json(res, 200, { message: 'Password updated. You can now sign in.' });
}
