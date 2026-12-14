# Walkthrough video script (3–5 minutes)

Record on the live URL: https://ajaia-app-bice.vercel.app. Use two browsers (or one normal and one
private window) so two users can be signed in at once. Upload as **unlisted** (Loom or YouTube) and put
the link alone in `VIDEO_URL.txt`.

## Before recording

- Production has the latest schema and seed (Alice, Bob, Carol, Arthur, Rama) and the latest deploy is Ready.
- Optional clean slate: production `db:reset`.
- Have `samples/notes.md` ready to import.

## Outline (≈ 4:30)

| Time | Show | Say |
|---|---|---|
| 0:00 | Login page | Ajaia Docs: a small Google-Docs-style editor. Mocked auth with seeded users so reviewers can test sharing without signing up |
| 0:20 | Sign in as Alice → dashboard | "My documents" vs "Shared with me", with Owner / Editor / Viewer badges |
| 0:40 | New document, rename, type | Bold / italic / underline shortcuts, H1–H3, bullet and numbered lists; autosave status; refresh keeps content and formatting |
| 1:30 | Import `samples/notes.md` | `.md` / `.txt` only, max 1 MB, stated next to the button; headings, lists, bold and italic preserved; try a `.pdf` to show the error |
| 2:10 | Share → add Arthur as editor, Rama as viewer | Search by name or email; unknown email, yourself, or a duplicate gives an inline error |
| 2:50 | Second browser: Arthur, then Rama on the same document | Arthur edits; Rama sees "View only" and a disabled toolbar; the header shows each person who has it open (green dot) and always the owner |
| 3:30 | Carol opens Alice's private document URL | 404, not 403, so existence is not leaked |
| 3:45 | Decisions and cuts | One Next.js app; TipTap JSON in SQLite / Turso; one `getAccess()` for every permission; stale-save 409 instead of real-time sync. Not built: real auth, CRDT, `.docx`, comments, version history |
| 4:15 | AI workflow | Claude Code with a gated plan in versioned Markdown; I rejected the HTML import path and tested by mutating code to see tests fail; 75 tests; `/code-review` found real bugs (size limit mismatch, offline-stuck buttons) |
| 4:40 | Wrap | What I would build next: Yjs real-time, pushing revoke to open editors, Playwright smoke test |

## Checklist

- [ ] 3–5 minutes
- [ ] Main flow works end to end on camera
- [ ] Says what was deprioritized
- [ ] Says key implementation decisions
- [ ] Says how AI supported the work
