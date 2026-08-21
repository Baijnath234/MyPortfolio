import { prisma } from '../_lib/db.js';
import { hashToken, newResetToken, normalizeEmail, resetUrl } from '../_lib/auth.js';
import { json, methodNotAllowed, readJson } from '../_lib/http.js';

async function sendResetEmail(email, url) {
  if (!process.env.RESEND_API_KEY) return false;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.RESEND_FROM || 'Portfolio Admin <onboarding@resend.dev>', to: [email], subject: 'Reset your portfolio admin password', html: `<p>Use this link to reset your password. It expires in one hour.</p><p><a href="${url}">Reset password</a></p>` })
  });
  return response.ok;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const { email } = await readJson(req);
  const normalizedEmail = normalizeEmail(email);
  const genericResponse = { message: 'If that email is registered, recovery instructions have been sent.' };
  const admin = await prisma.adminUser.findUnique({ where: { email: normalizedEmail } });
  if (!admin) return json(res, 200, genericResponse);
  const { rawToken, tokenHash } = newResetToken();
  await prisma.passwordResetToken.deleteMany({ where: { adminId: admin.id } });
  await prisma.passwordResetToken.create({ data: { adminId: admin.id, tokenHash, expiresAt: new Date(Date.now() + 60 * 60 * 1000) } });
  const url = resetUrl(rawToken);
  const emailSent = await sendResetEmail(admin.email, url);
  if (!emailSent && process.env.NODE_ENV !== 'production') return json(res, 200, { ...genericResponse, developmentResetUrl: url });
  json(res, 200, genericResponse);
}
