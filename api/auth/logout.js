import { expiredSessionCookie, json, methodNotAllowed } from '../_lib/http.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  res.setHeader('Set-Cookie', expiredSessionCookie());
  json(res, 200, { ok: true });
}
