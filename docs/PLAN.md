# Ajaia Docs — Plan

> **What** we are building and **why**. Decisions with rationale (ADRs) live in
> `docs/ARCHITECTURE.md`. Progress lives in `docs/EXECUTION.md`.
> The brief in `docs/ASSIGNMENT.md` always wins over this file.

## 1. Intent

Ship a lightweight, Google-Docs-inspired document editor for internal teams that
works end to end on a live URL: create and format a document, import a file,
share it with a teammate, and see that access respected after refresh.

Depth over breadth: a small number of flows that are solid, tested, and clearly
explained, built within a 4–6 hour timebox.

### Goals
- One coherent product slice: **documents → editing → import → sharing**.
- Access logic that is centralized, tested, and easy to reason about.
- A reviewer can test the sharing flow in under two minutes using seeded users.
- Every project decision and its progress lives in versioned files, so any AI
  tool or person can resume the work.

### Non-goals (deliberate scope cuts)
| Cut | Why |
|---|---|
| Real-time collaboration (CRDT / Yjs) | Large effort; last-write-wins + conflict detection shows awareness at a fraction of the cost |
| Real authentication (passwords, OAuth) | Brief allows seeded users; mocked auth keeps the reviewer flow fast |
| Comments, suggestions, version history | Stretch items; would dilute core depth |
| PDF export, images, tables in the editor | Not required; each adds editor and storage complexity |
| Folders, search, trash | Not required for the core flow |
| AI features inside the product | Not requested; would need paid API keys |
| Custom domain | Costs money and is not evaluated |

## 2. Product decisions (summary)

| Topic | Decision |
|---|---|
| Product name | Ajaia Docs |
| Users | Seeded accounts: Alice, Bob, Carol — "continue as" picker, no password |
| Upload | `.md` and `.txt` (max 1 MB) → new editable document. `.docx` optional if time allows |
| Sharing | Owner shares by email with role `viewer` or `editor`; owner can revoke |
| Concurrent edits | Last write wins, but a stale save is rejected with 409 and a "reload" message |
| Deployment | Vercel (free subdomain) + Turso (free libSQL) |

Full rationale: `docs/ARCHITECTURE.md` → Decisions.

## 3. Requirements (from the brief)

IDs are referenced from `docs/EXECUTION.md`. Labels are short; the full wording is in `docs/ASSIGNMENT.md`.

| ID | Requirement | Gate |
|---|---|---|
| R1 | Create a new document | G3 |
| R2 | Rename a document | G3 |
| R3 | Edit document content in the browser | G3 |
| R4 | Save and reopen documents | G3 |
| R5 | Rich text: bold, italic, underline, headings, bulleted/numbered lists | G3 |
| R6 | Upload a file into the product workflow | G5 |
| R7 | Supported file types stated in the UI **and** README | G5, G7 |
| R8 | A document owner | G4 |
| R9 | A way to grant another user access | G4 |
| R10 | Visible distinction between owned and shared documents | G4 |
| R11 | Documents remain available after refresh | G2, G3 |
| R12 | Formatting preserved | G3, G5 |
| R13 | Shared access behavior can be demonstrated | G4, G6 |
| R14 | Clear setup and run instructions | G7 |
| R15 | Working deployment reviewers can access | G2, G6 |
| R16 | Basic validation and error handling | G3–G6 |
| R17 | At least one meaningful automated test | G4, G5 |
| R18 | Short architecture note (what was prioritized and why) | G1, G7 |
| R19 | AI workflow note (tools, speed-ups, changed/rejected output, verification) | G7 |
| R20 | 3–5 minute walkthrough video, URL in a text file | G7 |
| R21 | `SUBMISSION.md`, Drive folder, seeded credentials listed | G7 |
| R22 | State what works, what is incomplete, what's next (2–4 h) | G7 |
| R23 | Reviewers never pay for a dependency or service | G2 |
| R24 | Total effort within 4–6 hours | all |

## 4. Acceptance criteria

Written as Given / When / Then. Each one is verified in the gate listed above.

### Documents and editing
- **AC-1 (R1)** Given I am signed in, when I click "New document", then an "Untitled document" opens in the editor and appears under "My documents".
- **AC-2 (R2)** Given I own or can edit a document, when I change its title and blur or press Enter, then the new title is saved. An empty title is rejected and the previous title is restored.
- **AC-3 (R3, R5)** Given I can edit a document, when I use the toolbar or shortcuts (Cmd/Ctrl+B, I, U), then I can apply bold, italic, underline, H1–H3, bulleted and numbered lists.
- **AC-4 (R4, R11, R12)** Given I edited a document, when I wait for "Saved" and refresh the page, then the content and its formatting are unchanged.
- **AC-5 (R16)** Given a save fails, when the error occurs, then the status shows "Couldn't save" with a retry action, and leaving the page warns about unsaved changes.
- **AC-6 (R16)** Given another editor saved after I loaded the document, when I save, then I get a "This document changed — reload to continue" message instead of silently overwriting.

### Upload
- **AC-7 (R6, R12)** Given a valid `.md` file, when I import it, then a new document is created with headings, lists, bold and italic preserved, and the title taken from the first heading or the filename.
- **AC-8 (R6)** Given a valid `.txt` file, when I import it, then a new document is created with one paragraph per text block.
- **AC-9 (R7, R16)** Given a file with another extension or larger than 1 MB, when I try to import it, then it is rejected with a clear message, and the import button states "`.md`, `.txt` · max 1 MB".

### Sharing and access
- **AC-10 (R8, R10)** Given I am signed in, when I open the dashboard, then I see "My documents" and "Shared with me" as separate sections, each document with an Owner / Editor / Viewer badge.
- **AC-11 (R9)** Given I own a document, when I share it with a seeded user's email and pick a role, then that user sees it under "Shared with me".
- **AC-12 (R9, R16)** Given I share with an unknown email, myself, or a user who already has access, then I get a clear validation message and nothing changes.
- **AC-13 (R13)** Given I have viewer access, when I open the document, then the toolbar is disabled, a "View only" banner is shown, and write requests are rejected by the API.
- **AC-14 (R13)** Given I have no access to a document, when I open its URL or call its API, then I get "not found" (404), not "forbidden", so the document's existence is not revealed.
- **AC-15 (R9)** Given I own a document, when I revoke a user's access, then that user no longer sees or opens it.
- **AC-16 (R8)** Given I am an editor (not owner), then I can edit and rename, but I cannot share, revoke, or delete.

### Delivery
- **AC-17 (R15, R23)** Given only a browser, when a reviewer opens the live URL, then they can complete AC-1 → AC-15 without installing or paying for anything.
- **AC-18 (R14)** Given a fresh clone, when a developer follows the README, then the app runs locally with seeded data in a few commands.

## 5. Timebox

| Phase | Budget |
|---|---|
| G0–G1 Scope, knowledge files, design | 45 min |
| G2 Walking skeleton deployed | 30 min |
| G3–G5 Feature slices | 2–2.5 h |
| G6 Hardening and release candidate | 30 min |
| G7 Docs, video, submission | 1 h |

Actual time per gate is logged in `docs/EXECUTION.md` → Session log.
Stretch work (role permissions are already in scope; next candidate: Markdown export) starts only after G6 passes.
