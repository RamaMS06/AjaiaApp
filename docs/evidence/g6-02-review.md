# G6-02 — AI-assisted review

Tools: `/code-review` (high effort, over `src` and `tests`) and `/simplify`, run by Claude Code (Sonnet 5.5)
on 2026-12-14, after G6-01. Verify after fixes: `npm run verify` green, 65 tests.

## /code-review findings

| # | Severity | Finding | Outcome |
|---|---|---|---|
| 1 | important | Documents imported near 1 MB could never be saved: save limit (1,000,000 chars) < import limit (1,048,576 bytes) + JSON overhead; a 1 MB `.md` of list items expands about 30x | **Fixed.** `MAX_CONTENT_CHARS` = 2,000,000 and exported; `convertUpload` rejects (413) a file whose converted JSON exceeds it. Test: exactly-1 MB import stays editable; expansion rejected |
| 2 | important | A network failure left the Share dialog, Import and New document buttons disabled forever (`fetch` rejects, `setPending(false)` skipped) | **Fixed.** `src/lib/fetchApi.ts` turns network and API errors into one message; four call sites use it. Checked in the browser (offline Import, offline Share) |
| 3 | important | Import size limit skipped for chunked uploads (no `Content-Length`), body buffered before any check | **Fixed.** Uploads with no declared size get 400. curl: chunked → 400, normal → 201 |
| 4 | important | No automated tests for the documents service (403/404/409, delete, list, import) | **Fixed.** `tests/documents.test.ts`, 11 tests |
| 5 | nit | Concurrent duplicate share → primary-key error → 500 | **Fixed.** Unique-constraint error mapped to the same 400 message; test added |
| 6 | nit | An editor demoted/revoked while the page is open keeps an editable page; autosave fails forever with Retry | **Skipped.** Needs a new read-only editor state. Data stays safe (the API rejects the write). Candidate for "what I'd build next" |
| 7 | nit | `ShareDialog` (and `useAutosave`) exceed the ~30 line guideline | **Skipped.** Fetch boilerplate moved to `fetchApi`; the rest is JSX. Splitting further is late churn. Candidate refactor |
| 8 | nit | Unused `@tiptap/html`; package name `ajaia-tmp` | **Fixed.** Dependency removed, package renamed `ajaia-docs`, lockfile refreshed |

Mutation checks (tests can fail): restoring the old 1,000,000 limit fails the 1 MB test; removing the
unique-constraint handling fails the concurrent-add test.

## /simplify findings

| Angle | Finding | Outcome |
|---|---|---|
| Reuse | "fetch, catch network error, read API error body" repeated in 4 places; `readError` / `UNREACHABLE` only in ShareDialog | **Fixed** — `fetchApi` (second real use per AGENTS §5) |
| Simplification | "already has access" message built twice in `shares.ts`; "isn't valid UTF-8 text" twice in `import.ts` | **Fixed** — one value each |
| Efficiency | Converted content is stringified once at import for the size check and once on insert (≤ 2 MB, once per import) | **Skipped** — negligible, clearer as is |
| Altitude | Fixes sit at the right layer (shared constant, shared client helper, route-level guard); no special cases on shared code | Nothing to change |

Agents were not spawned: the diff was small, so the four angles were reviewed inline.
