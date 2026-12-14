# Ajaia Docs — Execution

> Where the work stands and what comes next. Living document.
> Rules for using it: `AGENTS.md` → sections 7 and 8.
> A task may be checked **only** when its evidence file exists.

## 1. Current state

| Field | Value |
|---|---|
| Active gate | G7: only G7-06 (package + Drive folder, owner) remains |
| Next task | Owner: G7-06 package (`docs/PACKAGE.md`): zip, Drive folder "Anyone with the link", screenshot to `docs/evidence/g7-06-drive.png`. Then `git tag g7-submission && git push origin main --tags`. Optional: production `db:reset` |
| Blockers | None. Production only lacks the two new seed users (Arthur, Rama): run `db:seed` against production Turso (safe, insert-only) |
| Last `npm run verify` | green (2026-12-14, 69 tests) |
| Last agent / tool | Claude Code |
| Updated | 2026-12-14 |

Already done outside the checklist (by the owner):

- Next.js 16 scaffold committed and pushed to GitHub (`origin/main`)
- Turso database `ajaia-docs` created
- Vercel project linked (`.vercel/`), env vars set for Production: `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `SESSION_SECRET`
- Local `.env` exists (git-ignored)
- Live URL: https://ajaia-app-bice.vercel.app (Vercel auto-deploys on push to `main`); Turso has schema + seed (G2-06)

Known gaps:


### Open questions

- None. (Product name decided 2026-12-14: keep "Ajaia Docs".)

---

## 2. Checklist

Legend — **Files**: what the task may touch · **Done when**: exit criteria (AC-IDs from `docs/PLAN.md`) · **Verify**: how to check · **Evidence**: proof path under `docs/evidence/`.

### G0 — Scope locked

- [x] **G0-01** Brief captured verbatim
  - Files: `docs/ASSIGNMENT.md`
  - Done when: full brief present, marked read-only
  - Verify: compare with the original brief
  - Evidence: `docs/ASSIGNMENT.md`
- [x] **G0-02** Plan with intent, non-goals, R-IDs, AC-IDs
  - Files: `docs/PLAN.md`
  - Done when: every brief requirement has an R-ID mapped to a gate
  - Verify: read the R table against `docs/ASSIGNMENT.md`
  - Evidence: `docs/PLAN.md`

### G1 — Design ready

- [x] **G1-01** Agent harness
  - Files: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`
  - Done when: read order, rules, commands, gate procedure, session protocol documented; pointers contain no rules
  - Verify: read `AGENTS.md`
  - Evidence: `AGENTS.md`
- [x] **G1-02** Execution tracker
  - Files: `docs/EXECUTION.md`
  - Done when: G0–G7 tasks have files, done-when, verify, evidence
  - Verify: read this file
  - Evidence: `docs/EXECUTION.md`
- [x] **G1-03** Architecture draft
  - Files: `docs/ARCHITECTURE.md`
  - Done when: ADRs, data model, API table, folder layout, wireframes present
  - Verify: read the file
  - Evidence: `docs/ARCHITECTURE.md`
- [x] **G1-04** Commit and tag
  - Done when: commit `docs: bootstrap project knowledge`, tags `g0-scope` and `g1-design`
  - Verify: `git log --oneline --decorate -1`
  - Evidence: `docs/evidence/g1-04-git-log.txt`

### G2 — Walking skeleton deployed

- [x] **G2-01** Scaffold Next.js + TypeScript + Tailwind + shadcn/ui; pin versions
  - Files: `package.json`, configs, `src/app/layout.tsx`, `src/components/ui/*`
  - Done when: `npm run dev` serves a page; versions pinned (no `^`)
  - Verify: `npm run build`
  - Evidence: `docs/evidence/g2-01-build.txt`
- [x] **G2-02** Engineering harness
  - Files: `package.json` scripts, ESLint, Prettier, `vitest.config.ts`, `.env.example`, `src/lib/contracts.ts`, `src/server/errors.ts`
  - Done when: `npm run verify` runs typecheck + lint + test + build and passes
  - Verify: `npm run verify`
  - Evidence: `docs/evidence/g2-02-verify.txt`
- [x] **G2-03** Database schema, client, seed
  - Files: `src/server/db/{schema,client,seed}.ts`, `drizzle.config.ts`
  - Done when: `db:push`, `db:seed`, `db:reset` work against local SQLite; Alice, Bob, Carol + demo documents seeded
  - Verify: run the three scripts
  - Evidence: `docs/evidence/g2-03-seed.txt`
- [x] **G2-04** Mocked auth
  - Files: `src/server/auth/session.ts`, `src/app/api/session/route.ts`, `src/app/login/page.tsx`
  - Done when: "continue as" sets an httpOnly signed cookie; `requireUser()` returns the user or throws 401; logout works
  - Verify: manual sign-in as each user
  - Evidence: `docs/evidence/g2-04-login.png`
- [x] **G2-05** Health endpoint
  - Files: `src/app/api/health/route.ts`
  - Done when: `GET /api/health` → `{ ok: true, db: "ok" }`
  - Verify: `curl /api/health`
  - Evidence: `docs/evidence/g2-05-health.txt`
- [x] **G2-06** Deploy to Vercel + Turso
  - Files: `README.md` (deploy section draft)
  - Done when: live URL serves login; `/api/health` is ok in production; seed applied to Turso (R15, R23)
  - Verify: open live URL, `curl <live>/api/health`
  - Evidence: `docs/evidence/g2-06-live.png`, `docs/evidence/g2-06-health.txt`

### G3 — Documents and editor

- [x] **G3-01** Document service + API
  - Files: `src/server/services/documents.ts`, `src/app/api/documents/route.ts`, `src/app/api/documents/[id]/route.ts`
  - Done when: list (owned + shared), create, get, update (title/content with `updatedAt` check → 409), delete (owner only); zod-validated
  - Verify: `npm run verify` + curl create/get/update
  - Evidence: `docs/evidence/g3-01-api.txt`
- [x] **G3-02** Dashboard
  - Files: `src/app/documents/page.tsx`, `src/components/documents/*`
  - Done when: "New document" works (AC-1); empty state shown when there are no documents
  - Verify: manual
  - Evidence: `docs/evidence/g3-02-dashboard.png`
- [x] **G3-03** Editor + toolbar
  - Files: `src/app/documents/[id]/page.tsx`, `src/components/editor/*`
  - Done when: bold, italic, underline, H1–H3, bullet and numbered lists, undo/redo, keyboard shortcuts (AC-3); toolbar buttons have aria-labels
  - Verify: manual
  - Evidence: `docs/evidence/g3-03-editor.png`
- [x] **G3-04** Rename
  - Files: `src/components/editor/DocumentTitle.tsx`
  - Done when: AC-2
  - Verify: manual, including empty title
  - Evidence: `docs/evidence/g3-04-rename.png`
- [x] **G3-05** Autosave + status
  - Files: `src/hooks/useAutosave.ts`, `src/components/editor/SaveStatus.tsx`
  - Done when: debounced save, "Saving… / Saved / Couldn't save — Retry", unsaved-changes warning, 409 message (AC-4, AC-5, AC-6)
  - Verify: edit → refresh → content and formatting persist
  - Evidence: `docs/evidence/g3-05-persisted.png`

### G4 — Sharing and access

- [x] **G4-01** `getAccess()` + unit tests
  - Files: `src/server/services/access.ts`, `tests/access.test.ts`
  - Done when: returns owner / editor / viewer / null; tests cover all four plus capability checks (canEdit, canShare) (R17)
  - Verify: `npm test`
  - Evidence: `docs/evidence/g4-01-vitest.txt`
- [x] **G4-02** Share service + API
  - Files: `src/server/services/shares.ts`, `src/app/api/documents/[id]/shares/route.ts`
  - Done when: list, add (by email + role), change role, revoke; owner only; unknown email / self / duplicate rejected (AC-11, AC-12, AC-15, AC-16)
  - Verify: `npm run verify` + curl as owner and non-owner
  - Evidence: `docs/evidence/g4-02-api.txt`
- [x] **G4-03** Enforce access everywhere
  - Files: `src/server/services/documents.ts`
  - Done when: no access → 404; viewer write → 403 (AC-13, AC-14)
  - Verify: curl as Carol on Alice's private document
  - Evidence: `docs/evidence/g4-03-access.txt`
- [x] **G4-04** Share dialog UI
  - Files: `src/components/sharing/ShareDialog.tsx`
  - Done when: add, change role, revoke, inline errors; owner-only button
  - Verify: manual as Alice
  - Evidence: `docs/evidence/g4-04-share-dialog.png`
- [x] **G4-05** Owned vs shared + viewer mode
  - Files: `src/components/documents/*`, `src/components/editor/*`
  - Done when: two sections with role badges (AC-10); viewer sees a disabled toolbar and "View only" banner (AC-13)
  - Verify: manual as Bob
  - Evidence: `docs/evidence/g4-05-bob-dashboard.png`, `docs/evidence/g4-05-bob-viewer.png`

### G5 — File import

- [x] **G5-01** Import converter + tests
  - Files: `src/server/services/import.ts`, `tests/import.test.ts`, `samples/*`
  - Done when: `.md` → TipTap JSON keeps headings, lists, bold, italic; `.txt` → paragraphs; title from first heading or filename (AC-7, AC-8)
  - Verify: `npm test`
  - Evidence: `docs/evidence/g5-01-vitest.txt`
- [x] **G5-02** Import API
  - Files: `src/app/api/documents/import/route.ts`
  - Done when: multipart upload; extension, MIME, and 1 MB limit enforced with clear errors (AC-9)
  - Verify: curl with a valid `.md`, a `.pdf`, and an oversized file
  - Evidence: `docs/evidence/g5-02-api.txt`
- [x] **G5-03** Import UI
  - Files: `src/components/documents/ImportButton.tsx`
  - Done when: button states "`.md`, `.txt` · max 1 MB" (R7); success opens the new document; errors shown as toast
  - Verify: manual with `samples/*`
  - Evidence: `docs/evidence/g5-03-import.png`

### G6 — Release candidate

- [x] **G6-01** Error and loading states
  - Files: `src/app/**/loading.tsx`, `src/app/**/error.tsx`, `src/app/**/not-found.tsx`
  - Done when: loading, not-found, and error boundaries exist for dashboard and editor
  - Verify: manual (bad document id, offline save)
  - Evidence: `docs/evidence/g6-01-states.png` (error boundary), `docs/evidence/g6-01-not-found.png`; offline save: `docs/evidence/g3-05-save-failed.png`
- [x] **G6-02** AI-assisted review
  - Done when: `/code-review` and `/simplify` run on the full diff; findings fixed or recorded with a reason
  - Verify: re-run `npm run verify`
  - Evidence: `docs/evidence/g6-02-review.md`
- [x] **G6-03** Production smoke test
  - Done when: on the live URL, AC-1 → AC-16 pass using Alice, Bob, Carol; then `db:reset` on production
  - Verify: follow the smoke checklist
  - Evidence: `docs/evidence/g6-03-smoke.md`
  - Note: checked at the owner's instruction (2026-12-14) **without** the production `db:reset`, which stays optional and needs explicit approval
- [x] **G6-04** Final verify
  - Done when: `npm run verify` green on the tagged commit
  - Evidence: `docs/evidence/g6-04-verify.txt`

### G7 — Submission

- [x] **G7-01** README — setup, run, env, seeded accounts, supported file types, live URL (R7, R14, R21)
  - Evidence: `README.md`
- [x] **G7-02** Architecture note finalized — priorities, ADRs, tradeoffs, what's next (R18, R22)
  - Evidence: `docs/ARCHITECTURE.md`
- [x] **G7-03** AI workflow note — from the Session log (R19)
  - Evidence: `docs/AI_WORKFLOW.md`
- [x] **G7-04** Walkthrough video (3–5 min, unlisted) recorded on the live URL (R20)
  - Evidence: `VIDEO_URL.txt`
- [x] **G7-05** `SUBMISSION.md` — exact contents, live URL, credentials, working / incomplete / next (R21, R22)
  - Evidence: `SUBMISSION.md`
- [ ] **G7-06** Package — zip without `node_modules`, `.env`, `*.db`; Drive folder set to "Anyone with the link"
  - Evidence: `docs/evidence/g7-06-drive.png`

---

## 3. Session log

| Date | Tool | Work done | AI output accepted / changed / rejected | Duration |
|---|---|---|---|---|
| 2026-12-14 | Claude Code (Opus) | Scoping and planning dialogue; created knowledge harness (G0–G1) | Accepted: stack, gate structure. Changed: dropped `wireframes.md` and Copilot pointer as redundant; moved ADRs from PLAN to ARCHITECTURE. Rejected: external SDLC frameworks (Spec Kit tooling, Superpowers) as overhead for the timebox | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G2-01 pinned dependencies; G2-02 added verify/typecheck/test scripts, Prettier, Vitest config, `.env.example`, `contracts.ts`, `errors.ts` + error tests | Accepted: pin-to-installed approach. Changed: added `.gitignore` exception and `server-only` test stub | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G2-03: Drizzle schema, libSQL client, idempotent seed, `db:push`/`db:seed`/`db:reset` scripts, verified on local SQLite | Accepted: seed data design. Changed: replaced an empty `catch` in `drizzle.config.ts` with an `existsSync` check (AGENTS §5 forbids empty catch) | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G2-04: signed-cookie session (`token.ts`, `session.ts`), `/api/session` GET/POST/DELETE, route wrapper `src/server/api.ts`, login page + `LoginForm`, token tests; smoke-tested with curl and in the browser | Accepted: wireframe ① login layout. Changed: added `GET /api/session` to exercise `requireUser()`. Process note: user questioned building UI before a wireframe — wireframes exist in ARCHITECTURE §7; agreed to name the source wireframe before each UI task | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G2-05: `GET /api/health` (`select 1`, 503 on failure), checked against the production build | Accepted. Changed: added `await connection()` so Cache Components does not prerender the check at build time | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G2-06: applied schema + seed to production Turso, pushed `main`, Vercel auto-deployed; checked live `/api/health`, login and session cookie; README deploy draft | Accepted. Changed: Vercel Sensitive vars cannot be pulled, so the owner supplied Turso credentials via a git-ignored `.env.production.local` | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G3-01: documents service (list/create/get/update/delete), `/api/documents` routes, document contracts, minimal `getAccess()`; curl-tested as Alice/Bob/Carol | Accepted. Changed: pulled a minimal `access.ts` forward from G4-01 so services never re-implement access (§5.2); stale check made atomic via `WHERE updated_at = base` | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G3-02: dashboard per wireframe ② (header + user menu, New document, My documents / Shared with me with role badges, empty states); Nunito Sans everywhere; Toaster mounted; checked in browser as Alice and Carol | Accepted. Changed: `Date.now()` moved out of `DocumentList` (prop `now`, set after `connection()`) after Next flagged it; `/` redirect moved to `next.config.ts`; font fix (`--font-sans` was self-referential) | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G3-03: editor page + TipTap editor + toolbar per wireframe ③ (Bold/Italic/Underline, H1–H3, lists, undo/redo, shortcuts, aria-labels); New document now opens the editor; checked in the browser as Alice and Carol | Accepted. Changed: StarterKit trimmed (no link/code/blockquote/strike/rule) so the schema stays small; viewer gets a disabled toolbar and non-editable content now (banner still G4-05) | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G3-04: editable title (`DocumentTitle`) + `DocumentEditor` shell that owns title/`updatedAt`; checked in the browser as Alice, Bob (editor), Carol (viewer) | Accepted. Rejected/fixed: my first version saved the discarded edit on Escape (blur ran with a stale value) — caught in the browser test, fixed with a `cancelled` ref | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G3-05: `useAutosave` (debounced content save, one serialized queue shared with title saves, status, retry, conflict, flush on Back/tab hidden, leave warning) + `SaveStatus`; `DocumentTitle` no longer calls the API; tested in the browser: AC-4, AC-5, AC-6, title+typing interleave, Back flush, viewer | Accepted. Changed: Reload button had to bypass my own leave warning (found while reasoning about real-browser behavior) — added `reload()` to the hook | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G4-01: `tests/access.test.ts` — 10 tests of `getAccess()` and `canEdit/canDelete/canShare` against an in-memory libSQL DB built from the real schema; pushed G3 commits + `g3-editor` tag first | Accepted. Verified the tests can fail: two deliberate mutations of `access.ts` (shares leaking across documents; editor allowed to delete) were each caught, then the file was restored | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G4-02: shares service (list/add/change role/revoke), `/api/documents/[id]/shares` and `/shares/[userId]` routes, share contracts, shared `tests/helpers/testDb.ts`, `tests/shares.test.ts` (8 tests); curl-tested as Alice/Bob/Carol (14 scenarios) | Accepted. Changed: `POST` only adds (duplicates rejected per AC-12), role change moved to `PATCH /shares/:userId`, so ARCHITECTURE's API table was updated | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G4-03: no code change needed — `documents.ts` already routes every operation through `getAccess()` (done in G3-01). Curl-checked as Carol/Bob/Alice after `db:reset`: no access → 404 on get/update/delete (same body as a nonexistent id), viewer write/delete → 403, editor delete/share → 403, revoke → 404 + empty list | Accepted. Changed: first dev-server start used the wrong port flag (`npm run dev -p`); restarted with `npx next dev -p 3111`; DB reset again afterwards so seed data is clean | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G4-04: `ShareDialog` (+ `ShareRow`, `RoleSelect`) per ARCHITECTURE §7 share-dialog wireframe; owner-only Share button in the `DocumentEditor` header; checked in the browser as Alice (list, unknown / self / duplicate errors inline, add, change role, remove, DB confirmed each time) and as Bob (no button) | Accepted. Changed: native `<select>` for roles instead of a new shadcn component (no new dependency, built-in a11y) | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G4-05: "View only" banner in `DocumentEditor` for non-editors (dashboard sections and badges were already done in G3-02); checked as Bob (dashboard: Owner / Editor / Viewer badges; Private notes shared as viewer → banner, disabled toolbar, read-only content, no Share button) | Accepted. Changed: shared Alice's Private notes with Bob via the API just for the test, then `db:reset` | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G5-01: `src/server/services/import.ts` (`convertMarkdown`, `convertPlainText`), `samples/notes.md` + `samples/plain.txt`, `tests/import.test.ts` (12 tests, incl. loading the output into the real TipTap schema); mutation-checked (H3 clamp) | Accepted. Changed: walks `marked` tokens instead of Markdown → HTML → JSON (ADR-07) so no DOM is needed on the server; added text-node merging and canonical mark order after the schema round-trip test showed differences; my first round-trip assertion compared a node with itself — rewritten | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G5-02: `POST /api/documents/import` (multipart `file` field), `convertUpload()` validation in `import.ts`, `importDocument()` + optional `content` on `createDocument()` in `documents.ts`, `IMPORT_*` constants in contracts, 6 more unit tests; curl-checked 11 scenarios incl. `.pdf`, 1 MB + 1 byte, exactly 1 MB, 3 MB | Accepted. Changed: route checks `requireUser()` before parsing (multipart cannot use a zod body schema, so §5.1 order is adapted); oversized uploads rejected from `Content-Length` before the body is read | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G5-03: `ImportButton` (hidden file input, hint `.md, .txt · max 1 MB`, "Importing…" state, toast errors, opens the new document) mounted next to New document per wireframe ②; tested in the browser by feeding the real input through `DataTransfer`: oversize (client toast), `.pdf` (server 415 toast), `notes.md` (opens editor, formatting intact) | Accepted. Rejected/fixed: the browser test caught a real bug curl missed — a file with no MIME type is sent as `application/octet-stream`, which the server rejected; now allowed (extension still decides) with a regression test | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G6-01: `documents/loading.tsx`, `documents/[id]/loading.tsx`, `documents/error.tsx` (Try again via `retry()`, Back to documents), global `not-found.tsx`; the pages' inline `Suspense` wrappers were replaced by the loading files. Browser-tested: bad id → not found; corrupted stored content → error boundary → fixed data → Try again recovers | Accepted. Rejected/fixed: removing the page-level Suspense first caused a dev "instant navigation" error on the editor route (params read outside a boundary); fixed by adding `[id]/loading.tsx`; also `nativeButton={false}` on link-buttons after a Base UI warning | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G6-02: `/code-review` (high) over `src` + `tests` → 8 findings; `/simplify` → 2 cleanups. Fixed 6 (import/save size mismatch, offline-stuck UI via new `fetchApi`, chunked uploads, concurrent duplicate share, missing documents-service tests, unused dependency); skipped 2 with reasons. 53 → 65 tests; mutation-checked; browser re-checked offline Import / Share | Accepted: all fixes. Rejected/skipped: demoted-editor read-only state and further splitting of `ShareDialog` (recorded in `g6-02-review.md`). Changed: ran the review angles inline rather than spawning agents | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Owner feedback after the first live deploy: (1) delete UI — `DocumentRowMenu` ("⋯" → Delete… → confirm dialog) on owner rows; (2) `/login` redirects when already signed in; (3) role summary chips ("Owner 2 · Editor 1") on the login cards and in the dashboard header via `RoleSummary` + `getRoleCounts()` (2 tests). Browser-tested: Cancel keeps the document, Delete removes it, header counts update, shares cascade-deleted | Accepted. Changed: none rejected. Not in the original checklist (the wireframe's "⋯" menu was never built) | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Owner feedback: sign-in showed a frozen "Signing in…" with no motion, no logo. Added `Spinner`, `Brand` (logo mark + wordmark, login page and dashboard header) and `PageLoading` (used by both `loading.tsx`); spinners on Sign in / New document / Import / Delete; `LoginForm` now uses `fetchApi` so a network failure resets the button. Browser-checked: spinner while pending, completes to the dashboard, offline → button resets + toast | Accepted. Changed: the logo is a **placeholder mark** (no official Ajaia asset in the repo); it lives only in `src/components/Brand.tsx` so the official file can replace it | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Owner request: share dialog user search. `GET /api/documents/:id/share-candidates?q=` (`searchShareCandidates`, owner-only, excludes owner and current collaborators, name/email substring, max 5, LIKE wildcards escaped), `useShareCandidates` (debounced, drops stale responses), `UserSearchInput` (ARIA combobox: arrows, Enter, Escape closes the list before the dialog); 4 tests; browser-checked: suggestions on open, filtering, Enter to pick, add, added person leaves the list, Escape order | Accepted. Changed: Enter on a suggestion fills the field and does not submit, so role can still be chosen before Add | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Owner requests: (1) "Share…" in the dashboard row menu — `ShareDialog` is now controlled (`open` / `onOpenChange`), the editor button moved to `ShareButton`, list reloads on open via a `version` counter; (2) dark mode on every page (`dark` class on `<html>`, `color-scheme: dark`, toaster fixed to dark, unused `next-themes` removed); (3) real Ajaia wordmark (`public/ajaia-logo.png`, provided by the owner as a URL) replaces the placeholder in `Brand.tsx`. Browser-checked dashboard, editor, share dialog, login, not-found; role change from the dashboard dialog persists | Accepted. Noted: the role select shows the old value for ~0.5 s after a change until the list reloads (minor) | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Owner feedback: (1) removed the role count chips ("Owner 2 · Editor 1") from the login cards and dashboard header — confusing next to the per-document badges; deleted `RoleSummary`, `getRoleCounts`, `RoleCounts` and their 2 tests; (2) fixed "Signing in…" showing again after sign-out: `LoginForm` kept a plain `pending` flag on a page Next keeps mounted in its cache; the spinner now follows `useTransition`. Browser-checked sign in → sign out → sign in | Accepted. Reverses the earlier role-summary decision; per-document role badges stay | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Owner request: light/dark switch, System as default. `ThemeProvider` (next-themes, class strategy, `defaultTheme="system"`), `ThemeToggle` (Light / Dark / System menu) in the login corner, dashboard header and editor header; Sonner follows the theme; wordmark inverted on light via `invert dark:invert-0`; `color-scheme` per theme. Browser-checked: OS light → light, OS dark → dark with nothing stored, explicit Light overrides OS dark and persists across pages, no console errors | Accepted. Changed: the dark-only change from earlier today is superseded | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G6-03 (partial): confirmed latest Vercel deploy Ready and `/api/health` ok; smoke-tested AC-1 to AC-16 on production (curl as Alice/Bob/Carol for API and access rules; browser as Alice for dashboard, import formatting, shortcuts, autosave + reload) → `docs/evidence/g6-03-smoke.md` | Accepted: all checks passed. Changed: my first PATCH checks were invalid (they omitted `baseUpdatedAt`, so validation ran before access) and were redone. Not re-run on production: AC-5 offline and the viewer banner (local evidence exists). Left unticked: production `db:reset` awaits the owner's approval | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Owner request: show who has the document open, and always show the owner. New `document_presence` table, `presence.ts` service (heartbeat upsert, TTL list, leave), `POST/DELETE /api/documents/:id/presence`, `usePresence` (10 s heartbeat, paused in hidden tabs, DELETE on close), `DocumentPeople` (owner always first, green dot = viewing now), shared `UserAvatar` (also used by `ShareRow`); `DocumentDetail` gained `owner`. 5 new tests (74 total), `npm run verify` green | Accepted. Not yet done: browser check with two users and `db:push` to local and production Turso (the schema change must be applied before this deploys; the local push was blocked pending approval) | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Closed G6 (G6-04 final verify → `g6-04-verify.txt`, 74 tests; G6-03 ticked at the owner's request without the production reset) and wrote G7-01 README, G7-02 final architecture (ADR-07 corrected to the token walker, new ADR-09 presence, §9 limits and next steps), G7-03 `AI_WORKFLOW.md` from this log, G7-05 `SUBMISSION.md` | Accepted. Changed: my ADR-07 text edit first deleted its own sentence (double replace) and was repaired. Flagged: README/SUBMISSION claim presence, which is not yet deployed or browser-tested | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Presence follow-up: owner ran `db:push` and `db:seed` locally; added Arthur (editor) and Rama (viewer) to the seed and shared "Q1 Planning" with them; `clearAll()` now clears presence first; README/SUBMISSION account tables updated. Checked locally: API heartbeats as 4 users return the growing list; header in the browser shows Alice, Arthur and Rama with green dots (`docs/evidence/post-presence-local.jpg`). Reduced avatar overlap so dots stay visible | Accepted. Rejected/fixed: my earlier note called presence done without a browser check; it had never run locally because the table was missing. Cause of "not working in tabs": tabs of one browser share one session, so two browsers are needed | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Owner bug report: a user who left (or signed out) stayed in the header avatars. Causes: DELETE ran only on React unmount (not on tab/window close), the 25 s TTL was the only fallback, sign-out did not clear presence, and a stale tab kept beating on the shared cookie as whoever signed in next. Fixes: `pagehide` leave, heartbeat 5 s / TTL 15 s, `DELETE /api/session` clears the user's rows (`leaveAllDocuments`), heartbeat body carries `userId` and a mismatch → 401 which stops that tab's beating; `fetchApi` now returns `status`. +1 test (75). Checked: curl (leave, sign-out, stale-tab 401, missing body 400) and in the browser (Alice listed while open, gone ≤ 2 s after navigating away) | Accepted. Changed: my first hook had a lint error (`let timer`) found by `verify`. Not tested: a real tab/window close (`pagehide`); the built-in browser cannot close its own tab, so the TTL fallback covers it | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Owner bug: "Couldn't sign out" on the live site. Cause: my sign-out change cleared presence first, and production Turso has no `document_presence` table yet → 500 (reproduced with curl). Fix: session cookie is ended first and the presence cleanup is best-effort (logged, never blocks). The real fix for presence on production is still `db:push` | Accepted. Lesson: a new table makes every code path that touches it fail on a database that has not been pushed; deploy order is schema first, code second | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | Owner decision after a session bug report (Alice's page showed Bob after going back): removed the live "who is viewing" feature entirely (table, service, `/presence` route, `usePresence`, tests, sign-out cleanup); header keeps only `DocumentOwner` (owner avatar + name, always visible). Cause of the "Bob" switch: the session is one cookie per browser, so signing in as Bob in another tab of the same browser replaces Alice's cookie — not a presence bug, but presence's stale-tab beating made it worse. 69 tests, verify green | Accepted. Rejected (by the owner): presence as a stretch feature; it added a production schema dependency and two production incidents (sign-out 500) for little demo value. Seeded Arthur and Rama stay | — |
| 2026-12-14 | Claude Code (Sonnet 5.5) | G7-04: owner recorded the walkthrough on Loom; link saved in `VIDEO_URL.txt`; added `docs/VIDEO_SCRIPT_SIMPLE.md` (WhatsApp-friendly script) | Accepted. Not checked by me: the video's length, content, or that the Loom link is viewable without sign-in | — |

## 4. Issues & decisions

| Date | Issue / decision | Cause / reason | Resolution | Commit |
|---|---|---|---|---|
| 2026-12-14 | All artifacts in English | Submission is reviewed in English | Rule added to `AGENTS.md` §5.9 | — |
| 2026-12-14 | Dependencies used `^` ranges | Violates the pinning rule | All versions pinned to the installed ones; lockfile refreshed; build unchanged (G2-01) | — |
| 2026-12-14 | `.env.example` was git-ignored | `.gitignore` ignores `.env*` | Added `!.env.example` exception (G2-02) | — |
| 2026-12-14 | `server-only` throws under Vitest | The package only resolves inside the Next.js server bundle | Aliased to an empty stub in `vitest.config.ts` (`tests/stubs/server-only.ts`) | — |
| 2026-12-14 | Vitest warns about ESM syntax in `vitest.config.ts` | No `"type": "module"` in `package.json` | Harmless warning; left as is to keep the filename from the task list | — |
| 2026-12-14 | Seed scripts import `server-only` | The package throws outside the Next.js bundle | Scripts run with `tsx --conditions=react-server`, which resolves it to an empty module | — |
| 2026-12-14 | Column defaults for timestamps are second-granular | `unixepoch()` has no ms | Defaults are only a fallback; services must set `updatedAt = new Date()` explicitly so the stale-save check (ADR-06) has ms precision | — |
| 2026-12-14 | `db:reset` could wipe production | `.env` is loaded by the scripts | Local `.env` uses a `file:` URL; production reset is a deliberate override, only in G6-03 | — |
| 2026-12-14 | Files beyond the G2-04 list: `src/server/auth/token.ts`, `src/server/api.ts`, `src/components/auth/LoginForm.tsx` | Pure signing split out so it can be unit-tested without the DB; §5.1 route pattern needs a wrapper that maps `AppError`; client form needs its own component | Kept minimal; `GET /api/session` added to the API table | — |
| 2026-12-14 | Login redirects to `/documents`, which 404s | Dashboard is G3-02 | Expected until G3-02 | — |
| 2026-12-14 | Scaffold fonts not applied (page renders serif) | `globals.css` from the scaffold does not set Geist on `body` | Cosmetic; fix in G3 with the first real layout | — |
| 2026-12-14 | `vercel env pull` returned placeholders | Production vars are marked Sensitive | Owner filled `.env.production.local` (git-ignored) with Turso URL/token; delete it after G2-06 | — |
| 2026-12-14 | `access.ts` created in G3-01, not G4-01 | AGENTS §5.2: services must call `getAccess()`; G3-01 needs viewer/editor/owner checks | Minimal `getAccess` + `canEdit/canDelete/canShare` now; G4-01 still owns its unit tests (and any extension) | — |
| 2026-12-14 | Stale-save check is a conditional UPDATE, not read-then-write | A separate read would race between two editors | `WHERE id = ? AND updated_at = base`; 0 rows affected → 409; new `updatedAt` is `max(now, base+1)` | — |
| 2026-12-14 | Seed documents have second-granular `updatedAt` | `db:seed` uses the column default | Harmless: clients always echo whatever `updatedAt` the API returned | — |
| 2026-12-14 | Font: Nunito Sans for all text (owner request) | Product preference | `next/font/google` `Nunito_Sans`; Geist and Geist Mono removed; `--font-sans` and `--font-mono` both use it | — |
| 2026-12-14 | Dashboard also renders both sections with role badges (planned for G4-05) | Same list component serves both; cheap now | G4-05 keeps the remaining work: viewer mode in the editor | — |
| 2026-12-14 | Product name "Ajaia Docs" is unexplained in the docs | Set in the planning session, no rationale recorded; folder/Vercel project use "ajaia-app" | Kept for now; owner to decide (open question) | — |
| 2026-12-14 | `npm run verify` failed on a clean checkout | `typecheck` ran `tsc` before any build, but `LayoutProps` is generated by Next; earlier runs only passed because `.next` already existed | `typecheck` is now `next typegen && tsc --noEmit`; verified from `rm -rf .next` | — |
| 2026-12-14 | `Date.now()` in a component fails lint (react purity) and Cache Components prerender checks | Relative \"edited …\" times need the current time | Read through `requestTime()` after `await connection()` and pass `now` down as a prop | — |
| 2026-12-14 | TipTap StarterKit trimmed to the product's needs | Brief needs bold/italic/underline/H1–H3/lists only; extra nodes would be saved but have no toolbar | `link`, `code`, `codeBlock`, `blockquote`, `strike`, `horizontalRule` disabled; headings limited to levels 1–3. Imported Markdown (G5-01) must map `####`+ to H3 and drop unsupported nodes | — |
| 2026-12-14 | Editor content is not saved yet | Autosave is G3-05; rename is G3-04 | Edits live in memory until G3-05; header shows the static title | — |
| 2026-12-14 | Escape saved the discarded title | `Escape` called `setValue(title)` then `blur()`; the blur handler ran before the state update, so it saw the typed text | `cancelled` ref makes the next blur skip saving; re-tested: server keeps the old title | — |
| 2026-12-14 | `DocumentEditor` client shell added (not in the G3-04 file list) | Title and (in G3-05) autosave must share the latest `updatedAt`; no global store allowed (§5.7) | State lives in `DocumentEditor`; `DocumentTitle` takes `baseUpdatedAt` + `onSaved`; G3-05 passes the same pair to `useAutosave` | — |
| 2026-12-14 | No automated test for `DocumentTitle` | Vitest runs in `node` only; no DOM/component test setup | Covered by the manual browser checks and the API tests; revisit if a DOM test env is added | — |
| 2026-12-14 | Title and content saves share one hook and one queue | Each save bumps `updatedAt`; two parallel requests would 409 each other | `useAutosave` runs saves one at a time and reads the latest version inside the queue; verified by renaming while a content save was pending | — |
| 2026-12-14 | Explicit Reload must not trigger the leave warning | In the conflict state the unsaved-changes `beforeunload` is active, so a real browser would prompt on a deliberate click | Hook exposes `reload()` which sets a `leaving` ref the warning checks | — |
| 2026-12-14 | No automated test for `useAutosave` | Vitest runs in `node` with no DOM / React testing setup; adding one is a new dependency | Covered by the browser scenarios above; the server-side stale-save logic is covered by the API checks (G3-01). Candidate for G6 if time allows | — |
| 2026-12-14 | Status text is "Couldn't save" + Retry button (no em dash) | Matches AC-5 wording ("Couldn't save" with a retry action) | Kept | — |
| 2026-12-14 | `getAccess` tested against a real in-memory DB, not mocks | The logic is SQL (owner lookup + share lookup); a mock would test nothing | `pushSQLiteSchema` from `drizzle-kit/api` applies the real schema to `:memory:`; no table definitions duplicated in tests. `DATABASE_URL` is set before a dynamic import of the client | — |
| 2026-12-14 | R17 (at least one meaningful automated test) is now met | `access.test.ts` covers the central access policy | Import tests (G5-01) add a second | — |
| 2026-12-14 | API table: `POST /shares` no longer "or change role"; added `PATCH /shares/:userId` | AC-12 requires rejecting a user who already has access, which conflicts with POST also changing roles | POST adds only; PATCH changes role; ARCHITECTURE §5 updated | — |
| 2026-12-14 | Extra route file `shares/[userId]/route.ts` (not in the G4-02 file list) | PATCH and DELETE target one collaborator | Needed by the API table | — |
| 2026-12-14 | Share errors use `ValidationError` (400) for unknown email / self / duplicate | AC-12 asks for a clear validation message | Messages: "No user found with that email", "You already own this document", "<name> already has access to this document" | — |
| 2026-12-14 | `setupTestDb()` extracted to `tests/helpers/testDb.ts` | Second real use (access + shares tests); AGENTS §5 reuse rule | `access.test.ts` refactored to use it; both suites pass | — |
| 2026-12-14 | No way for a collaborator to leave a shared document | Not in the brief; the API is owner-only | Candidate "what I'd build next" for G7-02 | — |
| 2026-12-14 | Files beyond the G4-04 list: `ShareRow.tsx`, `RoleSelect.tsx`, edit to `DocumentEditor.tsx` | One component per file (§5); `RoleSelect` has two real uses (add form + each row); the button must be mounted in the editor header | Kept minimal | — |
| 2026-12-14 | `ShareDialog` calls the API itself | It owns list state and mutations, same pattern as `NewDocumentButton`; `ShareRow` / `RoleSelect` are presentational | Kept; `router.refresh()` after role change / revoke | — |
| 2026-12-14 | No automated test for `ShareDialog` | No DOM test setup (see earlier rows); server rules are covered by `shares.test.ts` | Manual browser checks recorded as `g4-04-share-dialog.png` | — |
| 2026-12-14 | Import converter uses `marked` tokens, not HTML (deviates from ADR-07 wording) | `@tiptap/html` needs a DOM on the server; walking tokens is DOM-free, testable, and can only emit schema nodes | `marked` stays (already pinned); `@tiptap/html` is unused by the converter | — |
| 2026-12-14 | Unsupported Markdown degrades, never errors | Schema is intentionally small (see StarterKit row) | Links / strikethrough keep their text; blockquotes unwrap; code blocks and raw HTML become plain paragraphs; horizontal rules are dropped; `####`+ become H3 | — |
| 2026-12-14 | Title rule | AC-7 | First heading's plain text, else filename without extension, else "Untitled document"; max 200 chars. The heading also stays in the body | — |
| 2026-12-14 | Upload validation: extension decides, MIME only vetoes | Browsers send an empty or generic type for `.md` | Allowed MIME: `text/markdown`, `text/x-markdown`, `text/plain`, or empty; anything else → 415. Over 1 MB → 413; empty file, non-UTF-8 or NUL bytes → 400 | — |
| 2026-12-14 | Import route is not zod-parsed | Body is `multipart/form-data`, not JSON | `requireUser()` first, then `formData()` and `file instanceof File`; all failures are `AppError`s. Everything else still goes through the service | — |
| 2026-12-14 | Vercel caps request bodies at 4.5 MB | Platform limit, above our 1 MB | No action: the app limit is lower and is enforced first | — |
| 2026-12-14 | Upload MIME veto must allow `application/octet-stream` | Multipart sends it for files whose browser MIME type is empty (common for `.md`); curl did not reproduce this | Added to the allowlist; unit test added; found by the G5-03 browser test | — |
| 2026-12-14 | Client also checks the 1 MB limit | Avoids uploading a huge file just to be rejected | Server remains the authority; both use `IMPORT_MAX_BYTES` from contracts | — |
| 2026-12-14 | Native file chooser not driven in the browser test | The built-in browser has no file-chooser tool | Files were injected into the real `<input type=file>` with `DataTransfer` + a `change` event, which runs the same component code path | — |
| 2026-12-14 | This Next.js version passes `retry` (not `reset`) to `error.tsx` | Checked in `node_modules/next/dist/docs` and the installed `.d.ts`, per AGENTS §6 | `error.tsx` uses `retry()` | — |
| 2026-12-14 | Each route segment that reads `params` / runtime data needs its own `loading.tsx` | Cache Components' instant-navigation check flagged `/documents/[id]` when only the parent `/documents` had one | `loading.tsx` at both `documents/` and `documents/[id]/` | — |
| 2026-12-14 | One shared not-found for unknown URLs and inaccessible documents | AC-14: existence must not leak | `src/app/not-found.tsx` ("doesn't exist, or you don't have access"); no separate editor variant | — |
| 2026-12-14 | Error test used deliberately corrupted `content_json` | Simplest realistic server-side throw (`JSON.parse` in `getDocument`) | DB restored with `db:reset` afterwards | — |
| 2026-12-14 | No automated test for the boundaries | No DOM test setup (see earlier rows) | Manual browser checks recorded above | — |
| 2026-12-14 | Content save limit raised to 2,000,000 chars and tied to import | Import accepts 1 MB; JSON wrapping made such documents unsaveable at the old 1,000,000 limit | Shared `MAX_CONTENT_CHARS`; import rejects files that expand beyond it; stays below Vercel's 4.5 MB body cap | — |
| 2026-12-14 | Import requires a declared `Content-Length` | Chunked uploads bypassed the early size check | 400 "The upload must declare its size"; browsers and curl always send it for form uploads | — |
| 2026-12-14 | Client `fetchApi` helper added (`src/lib/fetchApi.ts`) | Four call sites repeated the same network/error handling (§5 reuse rule: second real use) | Used by ImportButton, NewDocumentButton, ShareDialog; `useAutosave` keeps its own (needs conflict detection) | — |
| 2026-12-14 | Removed `@tiptap/html`; package renamed `ajaia-docs` | Unused after the converter walked `marked` tokens; scaffold name was a placeholder | Lockfile refreshed | — |
| 2026-12-14 | Known gap: editor stays editable after the owner demotes or revokes the user mid-session | Editable state is read once at page load | Writes are rejected server-side; candidate "next" item for G7-02 | — |
| 2026-12-14 | Vercel did not auto-build the push of `a4f8a9d` | `vercel ls` showed no new deployment; earlier pushes had built; cause not found (Git integration, not a build failure) | Deployed with `npx vercel --prod` from the project folder (Ready in 35 s, import route live) | — |
| 2026-12-14 | "Sign out then Continue signs in again" is the designed mock auth | Brief: seeded users, no password; server-side sign-out verified (session 200 → 401) | `/login` now redirects when signed in; switching user = sign out, then pick | — |
| 2026-12-14 | Roles are per document, so "your roles" are counts | There is no global user role | `RoleSummary` shows how many documents a user holds as Owner / Editor / Viewer (login cards and dashboard header); per-document badges stay on the rows | — |
| 2026-12-14 | Login page shows every seeded user's role counts without signing in | Demo app, seeded users, no secrets; helps the reviewer choose whom to sign in as | Acceptable for the demo; would be removed with real auth | — |
| 2026-12-14 | Document delete is owner-only and permanent, behind a confirm dialog | `DELETE /api/documents/:id` already existed (G3-01); FK cascade removes the share rows | UI added; collaborators still cannot leave a shared document (next-step candidate) | — |
| 2026-12-14 | Ajaia logo is a placeholder | The repo has no official logo and none was provided | `Brand.tsx` draws a simple "A" mark; replace the SVG (or render `<Image src="/logo.svg">`) with the official asset; favicon unchanged | — |
| 2026-12-14 | `LoginForm` was missed by the G6-02 network-error fix | It still used raw `fetch`, so an unreachable server left it disabled | Uses `fetchApi` like the other call sites | — |
| 2026-12-14 | User search is owner-only and scoped to the document | An open user directory would let anyone enumerate accounts | Same `requireShareAccess` as the other share routes: editor 403, stranger 404; results exclude people who already have access | — |
| 2026-12-14 | Typing a full email still works without picking a suggestion | The search is a convenience; the add endpoint validates unknown email / self / duplicate (AC-12) | Free text kept; errors stay inline | — |
| 2026-12-14 | Added `parseQuery()` to `src/server/api.ts` | The route pattern parses input with a zod schema; query strings had no helper | Used by the new route only so far | — |
| 2026-12-14 | The app is dark-only | Owner request; the official wordmark is light-on-transparent | `dark` class fixed on `<html>`; no theme switcher, so `next-themes` was removed (dependency rule) | — |
| 2026-12-14 | Logo asset: `public/ajaia-logo.png` (5 KB, 1068×257) | Downloaded from the URL the owner gave (ajaia.ai static mirror); replaces the placeholder noted earlier | Favicon is still the scaffold default; swap if a square mark is available | — |
| 2026-12-14 | `ShareDialog` is controlled by its parent | It is opened from two places (editor header, dashboard row menu) | `ShareButton` (editor) and `DocumentRowMenu` own the open state; shares are fetched whenever `open` becomes true | — |
| 2026-12-14 | Share dialog role select lags ~0.5 s after a role change | The list is refetched after the PATCH instead of patched locally | Cosmetic; could update the list from the PATCH response | — |
| 2026-12-14 | Role count chips removed again | Owner found them confusing; roles are per document and the rows already show them | Per-document Owner / Editor / Viewer badges are the only role display | — |
| 2026-12-14 | Login button showed "Signing in…" after sign-out | Next keeps the previously visited `/login` mounted (hidden) with its state | Loading state derived from `useTransition`, so it ends when the navigation ends; rule of thumb: no "pending" flag that outlives a navigation | — |
| 2026-12-14 | Theme: Light / Dark / System, default System | Owner request; supersedes the dark-only decision | Stored in `localStorage` (`theme`) by next-themes; no stored value = follow the OS | — |
| 2026-12-14 | `next-themes` 0.4.6 re-added (pinned) | It was removed when the app was dark-only; now needed for the switcher, flash-free first paint and OS following | Used only by `ThemeProvider`, `ThemeToggle` and the toaster | — |
| 2026-12-14 | Product name stays "Ajaia Docs" | Owner decision; resolves the open question | No rename; README, SUBMISSION and the video use it | — |
| 2026-12-14 | Presence is a heartbeat table, not WebSockets | Vercel serverless cannot hold open connections; no new dependency allowed without a reason | `document_presence(document_id, user_id, last_seen_at)`; editor POSTs every 10 s, active = seen in the last 25 s; polling is the same request as the heartbeat | — |
| 2026-12-14 | Production needs `db:push` before this deploys | New table; the API would 500 on `/presence` without it | Apply with the production URL/token override, then deploy | — |
| 2026-12-14 | Owner chip comes from the document, not from presence | Owner must be visible even when nobody is online | `DocumentDetail.owner`; green dot only when the owner is actually active | — |
| 2026-12-14 | Known gap: leave (DELETE on unmount) can race the next heartbeat in React dev strict mode | Mount/unmount/mount sends DELETE and POST back to back | Self-heals on the next 10 s beat; harmless in production | — |
| 2026-12-14 | Live presence removed | Unreliable with a per-browser session cookie, needed a production schema push, and was a stretch item | Deleted; ADR-09 now records the decision. Local/prod databases may keep an unused `document_presence` table (harmless; local `db:push` will offer to drop it) | — |
