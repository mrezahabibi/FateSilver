# FateSilver

FateSilver is a premium Persian (RTL) brand and lead-generation website for a
silver business. It is **not** an e-commerce platform — there is no cart,
checkout, or online payment anywhere in this codebase. The site exists to:

- Present the FateSilver brand as a trustworthy, professional silver authority
- Showcase silver products (bars, granules) as a catalog, not a store
- Turn visitors into leads via a contact/inquiry form
- Register members and keep them informed via in-app notifications, SMS, and email
- Give admins a real back office to manage all of the above

## Stack

| Layer      | Technology                                              |
|------------|----------------------------------------------------------|
| Frontend   | React + TypeScript + Vite + Tailwind CSS + Lucide React |
| Backend    | Node.js + Express (REST API)                            |
| Database   | PostgreSQL (Supabase-compatible)                         |
| Auth       | Server-side sessions, HttpOnly cookies, bcrypt, TOTP 2FA (admin) |
| SMS        | MeliPayamak (OTP + marketing campaigns)                  |
| Email      | Nodemailer/SMTP (transactional + marketing campaigns)    |

## Project layout

```
fatesilver/
├── frontend/           React + TS + Vite + Tailwind SPA
├── backend/             Express REST API
├── database/            Hand-written schema.sql / seed.sql (reference copy)
├── supabase/migrations/ Versioned SQL migrations (source of truth for schema)
├── .env.example
└── README.md
```

## Getting started

This code was authored offline and has **not** been installed or built in the
authoring environment (no network access there). Before running anything:

```bash
# Backend
cd backend
cp ../.env.example .env   # fill in real values
npm install
npm run dev                # http://localhost:4000

# Frontend
cd frontend
npm install
npm run dev                # http://localhost:5173

# Database
# Apply supabase/migrations/*.sql in order against your Postgres instance,
# or run database/schema.sql directly for a non-Supabase Postgres setup.
```

## Development phases

This project is being built in controlled phases (see project brief). This
snapshot corresponds to **Phase 1: project foundation** — folder structure,
tooling, environment configuration, database schema, and empty-but-wired
frontend/backend apps. UI sections, auth, admin dashboard, SMS/email
campaigns etc. are implemented in subsequent phases.

## Non-goals (by design)

No shopping cart, no checkout, no payment gateway, no order system, no
shipping, no e-commerce stock or pricing UI. Product "purchase" intent is
always routed to a lead/contact form, never a transaction.
