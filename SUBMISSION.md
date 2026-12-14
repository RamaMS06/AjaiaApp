# Submission — Ajaia Docs

## Links

- **Live product:** https://ajaia-app-bice.vercel.app
- **Walkthrough video:** see `VIDEO_URL.txt`
- **Source:** this folder (also on GitHub, `main`)

## Test accounts (no password — pick one on the login page)

| User | Email | Notes |
|---|---|---|
| Alice | `alice@ajaia.dev` | Owns the demo documents |
| Bob | `bob@ajaia.dev` | Editor on Alice's "Product brief" |
| Carol | `carol@ajaia.dev` | Viewer on "Q1 Planning"; no access to "Private notes" |
| Arthur | `arthur@ajaia.dev` | Editor on "Q1 Planning" |
| Rama | `rama@ajaia.dev` | Viewer on "Q1 Planning" |

Quick sharing check (≈ 2 min): as Alice open a document → **Share** → add Carol as viewer → sign out →
continue as Carol → the document is under "Shared with me", read-only with a "View only" banner.

## What is included

| Item | Where |
|---|---|
| Source code | `src/`, `tests/`, `samples/`, config files |
| Setup and run instructions | `README.md` |
| Architecture note | `docs/ARCHITECTURE.md` |
| AI workflow note | `docs/AI_WORKFLOW.md` |
| Walkthrough video URL | `VIDEO_URL.txt` |
| Requirements, plan, task log | `docs/PLAN.md`, `docs/EXECUTION.md`, `docs/ASSIGNMENT.md` |
| Screenshots / test evidence | `docs/evidence/` |
| This list | `SUBMISSION.md` |

Not included: `node_modules`, `.env`, local database files.

## What is working

- Create, rename, rich-text edit (bold, italic, underline, H1–H3, bullet and numbered lists), autosave,
  persistence across refresh.
- File upload: `.md` / `.txt` (max 1 MB) become new editable documents; the limits are stated in the UI and README.
- Sharing: owner shares by email as viewer or editor, changes the role, revokes; owned vs shared
  sections with badges; viewer is read-only; no access gives 404.
- Stale-save protection (409 with a reload message), validation and error states, delete (owner only).
- 69 automated tests; `npm run verify` is green; production smoke test AC-1 → AC-16 passed
  (`docs/evidence/g6-03-smoke.md`).

## What is incomplete

- Auth is mocked (seeded users, no passwords) by design.
- Concurrent edits are last-write-wins with a conflict message, not a live merge.
- An open editor does not react when the owner demotes or revokes the user until reload (the server still rejects the write).
- `.docx` is not supported; unsupported Markdown (links, code, tables) degrades to plain text.
- No collaboration indicators (who is viewing) and no live sync: a "who is viewing" heartbeat was built and removed because shared-cookie tabs made it unreliable.
- Sessions are one cookie per browser: signing in as another user in a second tab switches the first tab too.
- UI is checked manually in a browser, with no automated component or end-to-end tests.

## What I would build next (2–4 more hours)

1. Real-time editing with Yjs, replacing last-write-wins.
2. Push revoke / demotion to open editors.
3. Playwright smoke test of the main flow in CI.
4. `.docx` import and Markdown export.
5. Version history and "leave document" for collaborators.
