# Ajaia Docs — AI Workflow Note

How AI was used on this project, what I changed or rejected, and how I checked the result.
The task-by-task record is the session log in `docs/EXECUTION.md` (§3); this note summarizes it.

## 1. Tools

- **Claude Code** (Opus for planning, Sonnet 5.5 for implementation), in the terminal / desktop app,
  for almost all code, tests, and documents.
- **Claude Code's built-in browser** to drive the running app (click, type, offline mode, screenshots)
  and to test the live deployment.
- **Claude Code review commands** (`/code-review`, `/simplify`) for the G6 review pass.
- No AI features inside the product (see non-goals in `docs/PLAN.md`): reviewers need no paid key.

## 2. How the work was organized

AI is only as reliable as the context it is given, so the project is run from versioned Markdown:

- `docs/ASSIGNMENT.md` (the brief, read-only, wins every conflict), `docs/PLAN.md` (requirements
  R1–R24 and acceptance criteria AC-1–AC-18), `docs/ARCHITECTURE.md` (decisions), and
  `docs/EXECUTION.md` (gates G0–G7, current state, session log, decisions).
- `AGENTS.md` is the single rulebook; `CLAUDE.md` / `GEMINI.md` only point to it. It fixes the route
  pattern, access rules, layering, and "never invent APIs: check the installed version".
- Each task has *files it may touch*, *done when*, and an *evidence file*. A box is checked only when
  the evidence exists and `npm run verify` (typecheck + lint + tests + build) is green.

## 3. Where AI materially sped me up

- Scaffolding and wiring: Drizzle schema + seed, signed-cookie session, the route wrapper, TipTap
  toolbar, share dialog with ARIA combobox search.
- Writing the Markdown → TipTap converter and its tests, including the schema round-trip test.
- Writing the access and service tests against a real in-memory libSQL database.
- A systematic review pass at the end (G6-02) that found real defects I had not looked for.
- Producing the documents from the session log instead of from memory.

## 4. What I changed or rejected

| AI output | What I did |
|---|---|
| External process frameworks (Spec Kit, Superpowers) suggested for structure | Rejected as overhead for a 4–6 h timebox; kept a small gate checklist |
| Markdown → HTML → JSON import (as first planned in ADR-07) | Changed to walking `marked` tokens: needs no DOM on the server and can only emit schema nodes |
| First round-trip test compared a node with itself | Rewrote it so it can actually fail |
| Title edit saved the discarded text on Escape | Caught in the browser, fixed with a `cancelled` ref |
| `GET`/`POST` share endpoint that also changed roles | Split: `POST` adds, `PATCH` changes role, so duplicates can be rejected (AC-12) |
| A UI built before its wireframe | Called out; every UI task now names its wireframe first |
| Role-count chips on the login cards and dashboard (built on request) | Removed after I found them confusing next to per-document badges |
| Dark-only theme (built on request) | Superseded by a Light / Dark / System switcher |
| Review findings 6 and 7 (read-only state after demotion; splitting `ShareDialog`) | Skipped with a recorded reason; listed as next steps |
| My own first production smoke PATCH checks omitted `baseUpdatedAt`, so they tested validation, not access | Noticed in the output and redone |

## 5. How I verified correctness, UX, and reliability

- **Automated:** 74 Vitest tests (access policy, shares, documents service, import, session token,
  errors, presence). I checked that tests can fail by *mutating* the code under test (e.g. leaking
  shares across documents, letting editors delete, restoring an old size limit) and confirming a failure.
- **Gate:** `npm run verify` on a clean checkout before any task was checked; it once failed
  from a clean `.next` and I fixed `typecheck` to run `next typegen` first.
- **In a real browser:** each UI task was exercised as Alice, Bob and Carol (formatting, autosave and
  reload, rename, share / role change / revoke, viewer mode, offline save, error boundaries).
  The browser caught bugs curl missed (e.g. uploads with no MIME type arrive as `application/octet-stream`).
- **API with curl:** every access rule (404 vs 403, stale 409, 413/415) was checked against both the
  local server and the production deployment.
- **Production smoke test:** AC-1 → AC-16 on the live URL (`docs/evidence/g6-03-smoke.md`).
- **Library APIs:** checked against the installed versions (`package.json`, `node_modules` types and
  Next.js docs), never from memory; this version of Next.js passes `retry`, not `reset`, to `error.tsx`.
- **Evidence:** screenshots and output files under `docs/evidence/`, one per task.

## 6. Judgment calls I kept for myself

Scope cuts (no real auth, no CRDT, no `.docx`), the access-policy design (one `getAccess()`, 404 for
no access), which review findings to skip, and when to stop building. AI proposed; I decided.
