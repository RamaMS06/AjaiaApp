# Packaging for submission (G7-06)

From the repository root, create the zip without dependencies, secrets, build output or local databases:

```bash
git archive --format=zip --output=../ajaia-docs-submission.zip HEAD
```

`git archive` only includes committed files, so `node_modules`, `.env*`, `.next`, `*.db` and `.vercel`
are left out automatically. Check the contents:

```bash
unzip -l ../ajaia-docs-submission.zip | grep -E "node_modules|\.env|\.db|\.vercel" || echo "clean"
```

Then put in one Google Drive folder, set to **Anyone with the link → Viewer**:

- `ajaia-docs-submission.zip` (source, `README.md`, `SUBMISSION.md`, `docs/ARCHITECTURE.md`, `docs/AI_WORKFLOW.md`)
- `VIDEO_URL.txt` containing the unlisted video link (also commit it before zipping)
- Optionally `README.md`, `SUBMISSION.md`, `docs/ARCHITECTURE.md`, `docs/AI_WORKFLOW.md` as loose files for quick reading

Save a screenshot of the shared folder's link settings as `docs/evidence/g7-06-drive.png`.
