# FateSilver

FateSilver is a Persian, right-to-left silver brand and lead-generation website. It presents products and market information, publishes news, and lets visitors contact the business. It is a catalog and content platform; it does not process orders or payments.

## Project highlights

- Responsive Persian RTL public site built with React, TypeScript, Vite, and Tailwind CSS.
- Silver product catalog, product details, market information, and categorized news.
- Contact and member flows backed by a Node.js and Express REST API.
- Admin workspace for products, categories, news, pages, members, inquiries, media, and reports.
- Admin sign-in with server-managed sessions, password hashing, rate limits, and TOTP two-factor enrollment and verification. TOTP seeds are encrypted at rest.
- PostgreSQL persistence with Supabase-compatible migrations.
- Optional SMS, email, market-data, RSS, and monitoring integrations configured only on the server.

## Stack

| Area | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express, PostgreSQL (`pg`) |
| Authentication | HttpOnly session cookies, bcrypt, TOTP 2FA |
| Integrations | SMS.ir / MeliPayamak, SMTP, market data providers |
| Database | PostgreSQL, with Supabase-compatible SQL migrations |

## Repository layout

```text
frontend/              React public site and admin interface
backend/               Express API, services, and admin routes
supabase/migrations/    Versioned database migrations
database/               Reference PostgreSQL schema and seed data
.env.example            Safe backend environment template
SECURITY.md             Secret handling and vulnerability reporting
```

## Local setup

Requirements: Node.js 18 or newer, npm, and a PostgreSQL database.

1. Install dependencies from the repository root:

   ```bash
   cd backend && npm ci
   cd ../frontend && npm ci
   ```

2. Create local environment files:

   ```bash
   # From the repository root
   cp .env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. Set `DATABASE_URL`, `SESSION_SECRET`, and `ADMIN_2FA_ENCRYPTION_KEY` in `backend/.env`. Generate independent random values for the two security keys. `ADMIN_2FA_ENCRYPTION_KEY` must be 64 hexadecimal characters (32 bytes); Node.js can generate each value with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Keep the encryption key stable and back it up securely; changing or losing it requires admins to enroll TOTP again. Keep all provider credentials in this backend file or in your deployment's secret manager.

4. Apply the SQL migrations in `supabase/migrations/` to a new PostgreSQL database in filename order. For an existing database, compare the migration state before applying changes. `database/schema.sql` is a reference schema; do not apply it on top of the migrations.

5. Start the API and frontend in separate terminals:

   ```bash
   cd backend && npm run dev
   cd frontend && npm run dev
   ```

The API listens on `http://localhost:4000`; Vite prints the frontend URL when it starts. Set `CORS_ALLOWED_ORIGINS` to the frontend origin you use locally.

There is no shared demo admin password in the repository. Provision an admin account through a trusted operator workflow, then enroll its 2FA device. Do not use production credentials in a public demo environment.

## Useful commands

Backend commands:

```bash
cd backend
npm run lint
npm test
```

Frontend commands:

```bash
cd frontend
npm run lint
npm run build
```

## Security and deployment

- `.env`, provider credentials, database URLs, customer exports, uploaded files, and database backups are excluded from Git.
- `frontend/.env` is for public build-time settings only. Vite variables are visible to website visitors, so never put API keys or passwords in `VITE_*` variables.
- Keep SMS, SMTP, database, and market-provider keys on the backend. Use unique secrets per environment and rotate credentials if they were ever committed or shared.
- Review `SECURITY.md` before deploying the admin API to a public server.

## Portfolio note

This repository demonstrates a full-stack content and product catalog application, including an RTL interface, an admin workspace, PostgreSQL migrations, and configurable integrations. It is not a payment or e-commerce system.
