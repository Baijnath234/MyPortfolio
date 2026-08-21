export function json(res, status, payload) {
  res.status(status).json(payload);
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let body = '';
  for await (const chunk of req) body += chunk;
  return body ? JSON.parse(body) : {};
}

export function getCookie(req, name) {
  const header = req.headers.cookie || '';
  const match = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

export function sessionCookie(token) {
  const secure = process.env.NODE_ENV === 'production' ? ' Secure;' : '';
  return `portfolio_session=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax;${secure}`;
}

export function expiredSessionCookie() {
  return 'portfolio_session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax;';
}

export function methodNotAllowed(res, methods = ['GET']) {
  res.setHeader('Allow', methods.join(', '));
  json(res, 405, { error: 'Method not allowed' });
}
