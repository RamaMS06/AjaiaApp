# G6-03 Production smoke test

Target: https://ajaia-app-bice.vercel.app (latest Vercel deployment Ready, `/api/health` → `{"ok":true,"db":"ok"}`)
Date: 2026-12-14. API checks run with curl as Alice / Bob / Carol (signed cookies from `POST /api/session`); UI checks in the built-in browser as Alice.

| AC | Result | How checked |
|---|---|---|
| AC-1 create | PASS | `POST /api/documents` → "Untitled document", owner; appears in Alice's `owned` list |
| AC-2 empty title | PASS | PATCH with blank title → 400 "Title can't be empty" (UI restore covered in G3-04 evidence) |
| AC-3 formatting | PASS | Browser: Cmd+B / I / U applied; toolbar has B, I, U, H1–H3, lists, undo/redo |
| AC-4 persistence | PASS | Browser: edited, status "Saved", reloaded → content and formatting unchanged (`g6-03-persisted.jpg`) |
| AC-5 save failure | NOT RE-RUN | Verified earlier locally: `g3-05-save-failed.png` |
| AC-6 stale save | PASS | PATCH with an old `baseUpdatedAt` → 409 "This document changed — reload to continue" |
| AC-7 import `.md` | PASS | `samples/notes.md` → title "Project kickoff"; H1/H2/H3, nested bullets, numbered list, bold, italic intact in the editor |
| AC-8 import `.txt` | PASS | `samples/plain.txt` → new document "plain" with paragraphs |
| AC-9 bad import | PASS | `.pdf` → 415; 1 MB + 1 byte → 413; dashboard shows ".md, .txt · max 1 MB" |
| AC-10 dashboard | PASS | Browser: "My documents" and "Shared with me" sections, Owner / Editor badges |
| AC-11 share | PASS | Alice shares with Bob as viewer → 201; Bob can read the document (role viewer) |
| AC-12 share validation | PASS | Unknown email, self, duplicate → 400 with clear messages, nothing changed |
| AC-13 viewer | PASS (API) | Bob as viewer: PATCH → 403 "view-only". Banner / disabled toolbar not re-checked on production; verified in `g4-05-bob-viewer.png` |
| AC-14 no access | PASS | Carol on Alice's document: GET and PATCH → 404 "Document not found" |
| AC-15 revoke | PASS | After revoke, Bob's GET → 404 |
| AC-16 editor limits | PASS | Bob as editor: PATCH title → 200; DELETE → 403; shares list → 403 |
| Unauthenticated | PASS | `GET /api/documents` without a cookie → 401 |

## Not done yet

- Production `db:reset`. It deletes every document on the live database (including the owner's hand-made test documents), so it needs the owner's explicit go-ahead.
- My test documents ("By test", "Project kickoff", "plain") are still on production until that reset.
