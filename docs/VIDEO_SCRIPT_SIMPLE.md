*Ajaia Docs - Simple Walkthrough Script (about 4 minutes, one window)*

Live URL: https://ajaia-app-bice.vercel.app

*0. Opening (10-15 seconds)*
Do: show the login page.
Say: "Hi, I'm Rama. This is my submission for the Ajaia assignment: Ajaia Docs, a lightweight collaborative document editor. In the next few minutes I'll show the main flow, what I chose to cut, and how I used AI."

*1. Login*
Do: continue as Alice.
Say: "I'm signing in as Alice. Login is mocked with seeded users, so reviewers can test sharing without signing up."

*2. Create and format*
Do: New document, rename it, type, then bold, italic, underline, a heading and a list.
Say: "I create a document, rename it, and format it with bold, italic, underline, headings and lists."

*3. Autosave*
Do: wait for "Saved", then refresh the page.
Say: "It autosaves, and after a refresh everything is still there."

*4. Import*
Do: go back to the dashboard, click Import, choose notes.md.
Say: "I can import .md and .txt files up to 1 MB. Other file types are rejected."

*5. Sharing*
Do: open a document, Share, add Rama as viewer, sign out, sign in as Rama, open the document.
Say: "Alice shares the document with Rama as a viewer. Rama sees it under Shared with me, read-only, with a View only banner."

*6. No access*
Do: sign out, sign in as Carol, paste the document URL.
Say: "Carol has no access, so she gets not found."

*7. Closing (about 30 seconds)*
Say: "That's the main flow end to end: create, edit, autosave, import, sharing, viewer and no access. It's one Next.js app that saves documents as TipTap JSON in Turso, and one function decides every permission. I left out real authentication, live collaboration and .docx import on purpose. I built this with Claude Code, and checked it with 69 automated tests and testing in the browser. With more time I'd add real-time editing. Thank you."

*Accounts (no password):* alice@ajaia.dev, bob@ajaia.dev, carol@ajaia.dev, arthur@ajaia.dev, rama@ajaia.dev

*Tips:* keep it between 3 and 5 minutes. Upload as unlisted and put the link in VIDEO_URL.txt.
