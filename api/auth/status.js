import { prisma } from '../_lib/db.js';
import { json, methodNotAllowed } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);
  const adminCount = await prisma.adminUser.count();
  json(res, 200, { setupRequired: adminCount === 0 });
}