# Ajaia Docs

A lightweight, Google-Docs-inspired document editor: rich-text documents, `.md` / `.txt`
import, and sharing with `viewer` / `editor` roles. One Next.js app (UI + API routes),
SQLite locally and Turso in production via Drizzle.

**Live:** https://ajaia-app-bice.vercel.app — no install, no password.

## Try it (2 minutes)

Sign in with one of the seeded accounts (pick one on the login page; there is no password):

| User | Email | Good for |
|---|---|---|
| Alice | `alice@ajaia.dev` | Owner of the demo documents |
| Bob | `bob@ajaia.dev` | Editor on Alice's "Product brief" |
| Carol | `carol@ajaia.dev` | Viewer on "Q1 Planning" |
| Arthur | `arthur@ajaia.dev` | Editor on "Q1 Planning" |
| Rama | `rama@ajaia.dev` | Viewer on "Q1 Planning" |

Suggested path: as Alice, create a document, format it, click **Share** and add Carol as
`viewer`; sign out, continue as Carol, and open it (toolbar disabled, "View only" banner).
To see presence, open "Q1 Planning" as two different users at once: use two browsers (or one normal and one private window), because tabs of one browser share the same session.

## What it does

- **Documents:** create, rename, edit, delete (owner only). Autosave with a "Saving… / Saved /
  Couldn't save" status.
- **Rich text:** bold, italic, underline, headings H1–H3, bulleted and numbered lists, undo/redo,
  keyboard shortcuts. Content is stored as TipTap JSON, so formatting survives reload.
- **Import:** upload a `.md` or `.txt` file (**max 1 MB**) to create a new editable document.
  Other file types are rejected with a clear message. Markdown headings, lists, bold and italic
  are kept; links, code, tables and images degrade to plain text.
- **Sharing:** the owner shares by email (with name search) as `viewer` or `editor`, changes a
  role, or revokes access. The dashboard separates **My documents** from **Shared with me** with
  Owner / Editor / Viewer badges.
- **Presence:** the document header always shows the owner's avatar, plus everyone who has the
  document open right now (green dot).
- **Safety:** a stale save is rejected ("This document changed — reload to continue"); a document
  you cannot access answers 404, never 403.
- Light / dark / system theme.

## Run locally

Requires Node.js 20+.

```bash
npm install
cp .env.example .env          # local SQLite file, no other setup
npm run db:push               # create the tables
npm run db:seed               # Alice, Bob, Carol, Arthur, Rama + demo documents
npm run dev                   # http://localhost:3000
```

### Environment

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | `file:./local.db` locally, a `libsql://…` URL for Turso |
| `DATABASE_AUTH_TOKEN` | Turso only |
| `SESSION_SECRET` | Signs the session cookie; any long random string |

### Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm test` | Unit tests (Vitest) |
| `npm run verify` | Typecheck + lint + test + build |
| `npm run db:push` | Apply the schema to the configured database |
| `npm run db:seed` | Insert seeded users and demo documents |
| `npm run db:reset` | Wipe all data and re-seed (never run against production by accident) |

Sample files to try the importer are in `samples/`.

## Deploy (Vercel + Turso, both free)

1. Create a Turso database; note its `libsql://` URL and an auth token.
2. In the Vercel project set `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `SESSION_SECRET` for Production.
3. From your machine, with the production values exported, run `npm run db:push && npm run db:seed`.
   Run `db:push` again after any schema change, **before** deploying the code that needs it.
4. Push to `main` (or `npx vercel --prod`).
5. Check `GET /api/health` → `{ "ok": true, "db": "ok" }`.

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — priorities, decisions, data model, API, limits
- [`docs/AI_WORKFLOW.md`](docs/AI_WORKFLOW.md) — how AI was used and checked
- [`docs/PLAN.md`](docs/PLAN.md) — requirements and acceptance criteria
- [`docs/EXECUTION.md`](docs/EXECUTION.md) — task list, session log, decisions
