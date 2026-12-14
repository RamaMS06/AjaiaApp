# Ajaia Docs

A lightweight document editor: rich-text documents, `.md`/`.txt` import, and sharing
with `viewer` / `editor` roles. Next.js + TipTap + Drizzle (SQLite locally, Turso in production).

**Live:** https://ajaia-app-bice.vercel.app — sign in as Alice, Bob, or Carol (no password).

> Draft. The full setup, supported file types, and seeded accounts are completed in G7-01.

## Local run (short version)

```bash
npm install
cp .env.example .env
npm run db:push && npm run db:seed
npm run dev
```

## Deploy (Vercel + Turso)

1. Create a free Turso database; note its `libsql://` URL and an auth token.
2. In the Vercel project, set `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `SESSION_SECRET` for Production.
3. Apply the schema and seed once, from your machine, with the production values exported:
   `npm run db:push && npm run db:seed`.
4. Push to `main`; Vercel builds and deploys automatically.
5. Check `GET /api/health` → `{ "ok": true, "db": "ok" }`.

`npm run db:reset` wipes the target database before re-seeding — never run it against
production except for the final demo reset.
