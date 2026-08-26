import { createServer } from 'node:http';
import { spawn } from 'node:child_process';

const routes = {
  // 'GET /api/portfolio': './api/portfolio.js',
  'GET /api/auth/me': './api/auth/me.js',
  'GET /api/auth/status': './api/auth/status.js',
  'POST /api/auth/login': './api/auth/login.js',
  'POST /api/auth/logout': './api/auth/logout.js',
  'POST /api/auth/register': './api/auth/register.js',
  'POST /api/auth/forgot-password': './api/auth/forgot-password.js',
  'POST /api/auth/reset-password': './api/auth/reset-password.js',
  'GET /api/admin/portfolio': './api/admin/portfolio.js',
  'PUT /api/admin/portfolio': './api/admin/portfolio.js'
};
const apiPort = Number(process.env.API_PORT || 3001);

function createResponse(res) {
  return {
    setHeader: (name, value) => res.setHeader(name, value),
    status: (code) => { res.statusCode = code; return createResponse(res); },
    json: (payload) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(payload)); }
  };
}

const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const handlerPath = routes[`${req.method} ${pathname}`];
  if (!handlerPath) {
    res.statusCode = 404;
    return res.end('API route not found');
  }
  if (!process.env.DATABASE_URL || !process.env.AUTH_SECRET) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Backend is not configured. Add DATABASE_URL and AUTH_SECRET to .env.local.' }));
  }
  try {
    const { default: handler } = await import(handlerPath);
    await handler(req, createResponse(res));
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.statusCode = 500;
    const message = error?.message?.includes('DATABASE_URL')
      ? 'DATABASE_URL is missing. Configure .env.local, then restart npm.cmd run dev:full.'
      : 'Local API server failed.';
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: message }));
  }
});

const viteCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
let vite;
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${apiPort} is already in use. Stop the existing local API and run npm.cmd run dev:full again.`);
    process.exit(1);
  }
  throw error;
});
server.listen(apiPort, '127.0.0.1', () => {
  console.log(`API server running at http://localhost:${apiPort}`);
  vite = spawn(viteCommand, ['run', 'dev', '--', '--host', '0.0.0.0'], { stdio: 'inherit', shell: process.platform === 'win32' });
});
const shutdown = () => { vite?.kill(); server.close(); };
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);