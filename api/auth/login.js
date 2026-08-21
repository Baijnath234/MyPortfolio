import bcrypt from 'bcryptjs';
import { prisma } from '../_lib/db.js';
import { createSession, normalizeEmail } from '../_lib/auth.js';
import { json, methodNotAllowed, readJson, sessionCookie } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  try {
    const { email, password } = await readJson(req);
    const admin = await prisma.adminUser.findUnique({ where: { email: normalizeEmail(email) } });
    if (!admin || !password || !(await bcrypt.compare(password, admin.passwordHash))) return json(res, 401, { error: 'Invalid email or password.' });
    res.setHeader('Set-Cookie', sessionCookie(await createSession(admin)));
    json(res, 200, { admin: { email: admin.email } });
  } catch (error) {
    console.error('Login failed', error);
    json(res, 500, { error: 'Login is not available yet.' });
  }
}
