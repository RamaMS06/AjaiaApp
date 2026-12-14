# AGENTS.md — Ajaia Docs

Single source of rules for every AI coding agent and human contributor
(Claude, Codex, Cursor, Gemini, Copilot, …). Tool-specific files
(`CLAUDE.md`, `GEMINI.md`) only point here — never put rules in them.

## 1. Read first (every session, in this order)

1. `docs/ASSIGNMENT.md` — the original brief. Read-only. **It wins every conflict.**
2. `docs/PLAN.md` — intent, non-goals, requirements (R-IDs), acceptance criteria (AC-IDs).
3. `docs/EXECUTION.md` → **Current state** — the active gate and the next task. Resume from there.
4. `docs/ARCHITECTURE.md` — decisions (ADRs), data model, API, folder layout.

Do not rely on chat history or tool memory for project state. If it is not in these files, it is not decided.

## 2. Project in one paragraph

Ajaia Docs is a lightweight document editor: seeded users create rich-text documents,
import `.md`/`.txt` files as new documents, and share documents with other users as
`viewer` or `editor`. One Next.js app (UI + API routes), SQLite locally and Turso in
production via Drizzle, deployed on Vercel.

## 3. Stack

Next.js (App Router) · TypeScript (strict) · TipTap · Tailwind CSS + shadcn/ui ·
Drizzle ORM + libSQL (`@libsql/client`) · zod · Vitest.

Exact versions are pinned in `package.json`. That file — not memory — is the reference.

## 4. Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run verify` | typecheck + lint + test + build — **must pass before any task is checked** |
| `npm test` | Unit tests (Vitest) |
| `npm run db:push` | Apply the Drizzle schema to the configured database |
| `npm run db:seed` | Insert seeded users and demo documents |
| `npm run db:reset` | Drop all data and re-seed (demo recovery) |

## 5. Code rules

1. **Route pattern, no exceptions:** parse input with a zod schema from `src/lib/contracts.ts` → `requireUser()` → call a service → return JSON.
2. **Access control lives only in `getAccess()`** (`src/server/services/access.ts`). Services call it; routes and components never re-implement access checks.
3. **No access → 404**, never 403, so document existence is not leaked. Insufficient role on a visible document → 403.
4. **Errors:** throw `AppError` subclasses (`src/server/errors.ts`); the route wrapper maps them to `{ error: { code, message } }` with the right status.
5. **Layering:** `src/server/**` is server-only (`import "server-only"`) and must never be imported from client components. Shared types come from `src/lib/contracts.ts`.
6. **Document content** is stored as TipTap JSON and rendered only through TipTap. Never use `dangerouslySetInnerHTML`.
7. **State:** no global store. Server Components for lists, TipTap for editor state, `useAutosave` for saving, `useState` for dialogs, `router.refresh()` after mutations.
8. **Dependencies:** do not add a package without writing the reason in `docs/EXECUTION.md` → Issues & decisions.
9. **Language:** all code, comments, docs, commits, and UI copy are in English.
10. Keep it simple: no DI containers, repository interfaces, or abstractions without a second use.

### Code conventions

- **Functions:** one function, one job, roughly 30 lines at most. Name them with a verb (`createDocument`, `revokeShare`). Early returns over deep nesting.
- **Reuse:** extract a shared function or component only when a second real use exists. Do not build for imagined reuse.
- **Components:** one component per file, explicitly typed props, named exports. Presentational components receive data via props and do not call the API themselves.
- **UI primitives:** use `src/components/ui` (shadcn). Variants go through `cva`; never copy-paste a component to restyle it.
- **Types:** TypeScript strict, no `any`. Derive types from zod (`z.infer`) instead of rewriting them.
- **Errors:** throw `AppError`; never leave an empty `catch`. Surface user-facing errors as toasts or inline messages.
- **Comments:** explain *why*, not *what*. No commented-out code.
- **Reference implementation:** once the first route and the first component exist, new ones follow them. Record their paths here: _route: `src/app/api/documents/route.ts` · component: `src/components/documents/DocumentList.tsx`_.
- Lint, typecheck, and `npm run verify` enforce what they can; do not rely on remembering these rules.

## 6. Anti-hallucination rules

- Check library APIs against the **installed** version (`package.json`, `node_modules/**/*.d.ts`, or the official docs for that version) — not from memory. TipTap, Next.js, and Drizzle change APIs between majors.
- Read a file before editing it. Never invent file paths, function names, or env vars — search first.
- Never claim a task is done without a green `npm run verify` and the evidence file in place.
- When something is ambiguous, write it under **Open questions** in `docs/EXECUTION.md` instead of guessing.
- If the plan conflicts with `docs/ASSIGNMENT.md`, follow the assignment and log the conflict.

## 7. Gate procedure

Gates G0–G7 are defined in `docs/EXECUTION.md`. For every task:

1. **Build** — touch only the files listed on the task.
2. **Verify** — `npm run verify` (from G2 onward).
3. **Smoke** — run the task's manual check (≤ 5 min).
4. **Evidence** — save output or screenshot to the task's `docs/evidence/…` path.
5. **Record** — check the box (only if the evidence file exists) and update Current state.
6. **Commit** — Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`).

When every task in a gate is checked: tag it (`git tag g3-editor`, …).
If something breaks later, compare against the last green tag: `git diff <tag>`.

## 8. Session protocol

- **Start:** read section 1, then announce which task you are taking from Current state.
- **End:** update **Current state**, add one row to **Session log** (tool used, what was done, AI output accepted/changed/rejected, duration), commit.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
