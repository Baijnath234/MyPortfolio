import { requireAuth } from '../_lib/auth.js';
import { json, methodNotAllowed } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);
  const admin = await requireAuth(req);
  if (!admin) return json(res, 401, { error: 'Not authenticated.' });
  json(res, 200, { admin: { email: admin.email } });
}
