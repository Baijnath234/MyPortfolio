# Portfolio backend setup

The admin panel uses Vercel serverless API routes, Prisma, and PostgreSQL.

## Local setup

1. Copy `.env.example` to `.env.local` for the local API and to `.env` for Prisma CLI commands:

```powershell
Copy-Item .env.example .env.local
Copy-Item .env.example .env
```

2. Set `DATABASE_URL` to your PostgreSQL connection string.
3. Set a long random `AUTH_SECRET`.
4. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` if you want to create the first admin through the seed command.
5. Run:

```powershell
npm.cmd run db:push
npm.cmd run db:seed
npm.cmd run dev
```

You can also skip `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `db:seed`, open `/admin`, and use **Create your admin account**. That signup option is available only while the database has zero admin users; after the first registration, the page becomes login-only.

`npm.cmd run dev` serves the UI only. To run the Vercel API routes and UI together, use:

```powershell
npm.cmd run dev:full
```

The protected admin page is then at `http://localhost:3000/admin` (or the port shown by Vercel).

When using the standalone Vite URL `http://localhost:5173`, `/api` requests are proxied to the local API at `http://localhost:3001`. Keep `npm.cmd run dev:full` running for login, signup, Prisma, and PostgreSQL operations.

## Vercel deployment

Add these environment variables in the Vercel project settings for Preview and Production:

- `DATABASE_URL`
- `AUTH_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `APP_URL` set to the deployed site URL
- `RESEND_API_KEY`
- `RESEND_FROM`

Run `npm.cmd run db:push` against the production database, then run `npm.cmd run db:seed` once with the production environment variables. Never commit `.env` or passwords.

## Password recovery

The admin login has a **Forgot password?** flow. In production, configure `RESEND_API_KEY` and `RESEND_FROM` so a one-hour, one-use reset link is emailed. Without Resend, local development returns the reset URL in the response for testing; production deliberately does not expose reset tokens.

## API routes

<!-- - `GET /api/portfolio` - public portfolio data -->
- `POST /api/auth/login` - creates an HTTP-only session cookie
- `GET /api/auth/status` - reports whether first-admin setup is required
- `POST /api/auth/register` - creates the first admin only
- `POST /api/auth/logout` - clears the session cookie
- `GET /api/auth/me` - checks the current session
- `POST /api/auth/forgot-password` - creates a one-hour reset token
- `POST /api/auth/reset-password` - consumes a reset token
- `GET /api/admin/portfolio` - protected content read
- `PUT /api/admin/portfolio` - protected content replacement
