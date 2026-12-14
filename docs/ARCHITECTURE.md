# Ajaia Docs — Architecture Note

> Status: **final (G7)**. Requirements and acceptance criteria are
> in `docs/PLAN.md`; this file explains **how** the app is built and **why**.

## 1. What I prioritized and why

1. **A complete, testable core flow over feature count.** Create → format → refresh →
   import → share → switch user. Every step works on the live URL.
2. **Access logic that is easy to trust.** One pure function decides access; every
   service goes through it, and it has the most thorough tests.
3. **Zero-friction review.** Seeded users with no passwords, free hosting, demo data
   that can be reset.
4. **Resumable, AI-friendly process.** Brief, plan, progress, and rules live in versioned
   Markdown, so any tool or person can continue the work.

## 2. System overview

```
 Browser ── Next.js pages (React, TipTap, shadcn/ui)
    │        useAutosave → PATCH /api/documents/:id
    │  JSON, shapes from src/lib/contracts.ts (zod)
    ▼
 Route handlers   parse zod → requireUser() → service → JSON / AppError
    ▼
 Services         documents · shares · import · access (getAccess)
    ▼
 Drizzle ORM ──► SQLite file (local)  |  Turso / libSQL (production)

 Hosting: Vercel (free tier)
```

## 3. Decisions (ADRs)

### ADR-01 — One Next.js app, not a monorepo or split FE/BE
- **Context:** 4–6 hour timebox, one deployable, small API surface.
- **Decision:** Next.js App Router for UI and API routes in a single repo. FE/BE separation by folder: `src/components` (client) vs `src/server` (server-only).
- **Consequences:** one deploy, shared types without duplication, no CORS. Splitting would only pay off with a second client (e.g. mobile).

### ADR-02 — TipTap editor, content stored as JSON
- **Context:** need bold, italic, underline, headings, lists; formatting must survive save/reload.
- **Decision:** TipTap (ProseMirror). Persist the editor's JSON document, not HTML.
- **Consequences:** lossless round-trip; the schema drops unknown nodes, which also sanitizes imported content. Rendering always goes through TipTap (no raw HTML).

### ADR-03 — SQLite locally, Turso in production, via Drizzle
- **Context:** zero-setup local run; Vercel's filesystem is not persistent; reviewers must not pay.
- **Decision:** a SQLite file locally and Turso (hosted libSQL, free tier) in production, same Drizzle schema.
- **Consequences:** `npm install && npm run db:push && npm run db:seed` is enough locally. Requires a free Turso account for deployment.

### ADR-04 — Mocked auth with seeded users
- **Context:** the brief allows simulated users; sharing must be testable quickly.
- **Decision:** "Continue as Alice / Bob / Carol" sets an httpOnly, signed session cookie. No passwords.
- **Consequences:** fast reviewer flow; clearly not production auth. The `requireUser()` boundary is where real auth would plug in.

### ADR-05 — Centralized access policy, 404 for no access
- **Context:** sharing must "demonstrate clear intent and working logic".
- **Decision:** `getAccess(userId, documentId) → "owner" | "editor" | "viewer" | null`. Capabilities derive from the role (view, edit, rename, share, delete). No access → 404; visible but insufficient role → 403.
- **Consequences:** one place to test and audit; document existence is not leaked.

### ADR-06 — Last write wins with stale-save detection
- **Context:** two editors may edit the same document; real-time collaboration is out of scope.
- **Decision:** saves include the `updatedAt` they were based on; the server rejects stale saves with 409 and the UI asks the user to reload.
- **Consequences:** no silent overwrites; no CRDT complexity.

### ADR-07 — Import `.md` / `.txt` as new documents
- **Context:** upload must be product-relevant; `.docx` parsing adds risk.
- **Decision:** server-side conversion. Markdown tokens (`marked`) are walked directly into TipTap JSON (no HTML step, so no DOM is needed on the server); plain text becomes paragraphs. Max 1 MB, extension and MIME validated. The original file is not stored.
- **Consequences:** no blob storage needed; formatting preserved for common Markdown. `.docx` is a possible extension.

### ADR-08 — No global client state
- **Context:** the server is the source of truth; the UI is small.
- **Decision:** Server Components for lists, TipTap for editor state, a `useAutosave` hook, local `useState` for dialogs, `router.refresh()` after mutations.
- **Consequences:** less code and fewer sync bugs; no Redux/Zustand.

### ADR-09 — Presence via heartbeat table, not WebSockets
- **Context:** the brief lists "real-time collaboration indicators" as an optional stretch; Vercel serverless cannot hold open connections.
- **Decision:** `document_presence(document_id, user_id, last_seen_at)`. The open editor POSTs a heartbeat every 5 s (paused in hidden tabs) and DELETEs on unmount and on `pagehide`; sign-out clears the user's rows; a person is "active" if seen in the last 15 s (the fallback when a tab dies silently). The heartbeat carries the tab's user id so a stale tab on a shared cookie cannot beat as someone else. The same response returns the active list, so there is no separate polling.
- **Consequences:** no new dependency, works on the free tier, ~5 s latency. Not real-time cursors or live content sync.

## 4. Data model

```
users
  id          text PK
  email       text unique
  name        text
  color       text            -- avatar color

documents
  id            text PK
  owner_id      text FK → users.id
  title         text  (1–200 chars)
  content_json  text  (TipTap JSON)
  created_at    integer (timestamp)
  updated_at    integer (timestamp)

document_shares
  document_id  text FK → documents.id (cascade delete)
  user_id      text FK → users.id
  role         text  ('viewer' | 'editor')
  created_at   integer (timestamp)
  PRIMARY KEY (document_id, user_id)

document_presence
  document_id   text FK → documents.id (cascade delete)
  user_id       text FK → users.id
  last_seen_at  integer (timestamp, ms)
  PRIMARY KEY (document_id, user_id)
```

## 5. API

Request and response schemas are defined in `src/lib/contracts.ts` (source of truth).
Errors always use `{ "error": { "code": string, "message": string } }`.

| Method | Path | Who | Purpose |
|---|---|---|---|
| GET | `/api/health` | anyone | DB connectivity check |
| GET | `/api/session` | signed in | Current user (401 otherwise) |
| POST | `/api/session` | anyone | Continue as a seeded user |
| DELETE | `/api/session` | signed in | Sign out |
| GET | `/api/documents` | signed in | `{ owned, shared }` |
| POST | `/api/documents` | signed in | Create a document |
| POST | `/api/documents/import` | signed in | Upload `.md`/`.txt` → new document |
| GET | `/api/documents/:id` | any role | Read a document |
| PATCH | `/api/documents/:id` | owner, editor | Update title and/or content (with `baseUpdatedAt`) |
| DELETE | `/api/documents/:id` | owner | Delete a document |
| GET | `/api/documents/:id/shares` | owner | List collaborators |
| POST | `/api/documents/:id/shares` | owner | Share by email + role (rejects unknown email, self, duplicate) |
| PATCH | `/api/documents/:id/shares/:userId` | owner | Change a collaborator's role |
| DELETE | `/api/documents/:id/shares/:userId` | owner | Revoke access |
| POST | `/api/documents/:id/presence` | any role | Heartbeat; returns who has the document open |
| DELETE | `/api/documents/:id/presence` | any role | Leave (editor closed) |
| GET | `/api/documents/:id/share-candidates?q=` | owner | People who can still be added (name or email match, max 5); powers the share dialog's search |

Status codes: 400 validation · 401 not signed in · 403 insufficient role · 404 not found or no access · 409 stale save · 413 file too large · 415 unsupported file type.

## 6. Folder layout

```
src/
  app/                 pages + api/ route handlers
  components/
    ui/                shadcn/ui primitives
    editor/            Editor, Toolbar, DocumentTitle, SaveStatus, DocumentPeople
    documents/         DocumentList, ImportButton, DocumentRowMenu
    sharing/           ShareDialog, ShareRow, UserSearchInput
  server/              server-only: never imported by client code
    db/                schema, client, seed
    services/          documents, shares, import, access, presence
    auth/              session (requireUser)
    errors.ts          AppError hierarchy
  lib/                 contracts.ts (zod), utils
  hooks/               useAutosave, usePresence, useShareCandidates
tests/                 access, shares, import, documents, presence, token, errors
samples/               example .md / .txt files
docs/                  ASSIGNMENT, PLAN, EXECUTION, ARCHITECTURE, AI_WORKFLOW, evidence/
```

## 7. Wireframes (low-fi)

```
① SIGN IN
┌──────────────────────────────────────┐
│            Ajaia Docs                │
│     Continue as:                     │
│     ● Alice  alice@ajaia.dev         │
│     ○ Bob    bob@ajaia.dev           │
│     ○ Carol  carol@ajaia.dev         │
│          [ Continue → ]              │
│  Demo app · no password required     │
└──────────────────────────────────────┘

② DASHBOARD
┌──────────────────────────────────────────────────────────────┐
│ Ajaia Docs                                 (A) Alice ▾       │
├──────────────────────────────────────────────────────────────┤
│ [ + New document ]   [ Import  .md, .txt · max 1 MB ]        │
│                                                              │
│ MY DOCUMENTS                                                 │
│  Q1 Planning        [Owner]              edited 2m ago   ⋯   │
│  Meeting notes      [Owner]              edited 1h ago   ⋯   │
│                                                              │
│ SHARED WITH ME                                               │
│  Product brief      [Editor]  by Bob     edited 3h ago       │
│  Roadmap            [Viewer]  by Carol   edited 1d ago       │
└──────────────────────────────────────────────────────────────┘

③ EDITOR
┌──────────────────────────────────────────────────────────────┐
│ ← Back   Q1 Planning ✎             ✓ Saved      [ Share ]    │
├──────────────────────────────────────────────────────────────┤
│ [B] [I] [U] │ [H1] [H2] [H3] │ [• List] [1. List] │ [↶] [↷]  │
├──────────────────────────────────────────────────────────────┤
│   Goals for this quarter:                                    │
│   • Ship the editor MVP                                      │
│   • Improve onboarding                                       │
└──────────────────────────────────────────────────────────────┘
  Viewer: toolbar disabled + banner "View only"

   SHARE DIALOG
   ┌─────────────────────────────────────────┐
   │ Share "Q1 Planning"                     │
   │ [ bob@ajaia.dev       ] [Editor ▾][Add] │
   │ (A) Alice   Owner                       │
   │ (B) Bob     Editor  ▾          [Remove] │
   │ (C) Carol   Viewer  ▾          [Remove] │
   └─────────────────────────────────────────┘
```

## 8. Security and validation (baseline)

- All input validated with zod at the route boundary.
- Session cookie: httpOnly, `SameSite=Lax`, `Secure` in production, signed with `SESSION_SECRET`.
- Access checked in services via `getAccess()`; 404 for documents a user cannot see.
- Uploads: extension + MIME allowlist, 1 MB limit, content converted (never stored raw or rendered as HTML).

## 9. Known limitations and next steps

**Works end to end (live):** create, rename, rich-text edit, autosave, reload; `.md`/`.txt` import; share / change role / revoke with owned-vs-shared dashboard; viewer mode; 404-not-403 for no access; stale-save conflict; delete; theme switch; owner and active-viewer avatars in the editor header.

**Deliberately not built:** real authentication, real-time content sync (CRDT), comments, version history, export, `.docx` import, images and tables, search, folders.

**Known limitations**
- Mocked auth: anyone can continue as any seeded user, and the login page lists them. Acceptable for a demo; `requireUser()` is the seam for real auth.
- Last write wins with a conflict message, not a merge: two people typing at once will hit a "reload to continue" prompt.
- The editor stays editable after an owner demotes or revokes the user mid-session; the server rejects the writes (403/404), but the UI does not react until reload.
- Presence is polled (~5 s) and shows who is here, not where they are typing.
- The original uploaded file is not stored; unsupported Markdown (links, code, tables) degrades to text.
- No automated DOM/component tests (Vitest runs in `node`); UI behaviour was checked manually in a browser and recorded in `docs/evidence/`.
- A collaborator cannot leave a shared document on their own.

**With 2–4 more hours**
1. Real-time editing with Yjs + a collaboration provider, replacing last-write-wins.
2. Revoke / demotion pushed to open editors (reuse the presence poll).
3. Playwright smoke test of the main flow in CI.
4. `.docx` import and Markdown export.
5. "Leave document" for collaborators; version history.
