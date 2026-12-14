"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { DocumentDetail } from "@/lib/contracts";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ShareButton } from "@/components/sharing/ShareButton";
import { usePresence } from "@/hooks/usePresence";
import { useAutosave, type TitleResult } from "@/hooks/useAutosave";
import { DocumentPeople } from "./DocumentPeople";
import { DocumentTitle } from "./DocumentTitle";
import { Editor } from "./Editor";
import { SaveStatus } from "./SaveStatus";

type DocumentEditorProps = {
  document: DocumentDetail;
  editable: boolean;
  currentUserId: string;
};

export function DocumentEditor({ document, editable, currentUserId }: DocumentEditorProps) {
  const router = useRouter();
  const activeViewers = usePresence(document.id, currentUserId);
  const autosave = useAutosave({
    documentId: document.id,
    initial: { title: document.title, updatedAt: document.updatedAt },
  });

  async function renameDocument(next: string): Promise<TitleResult> {
    const result = await autosave.saveTitle(next);
    // The dashboard is a Server Component; refresh so its list shows the new title.
    if (result.ok) router.refresh();
    return result;
  }

  return (
    <>
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <Link
          href="/documents"
          aria-label="Back to documents"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          Back
        </Link>
        <DocumentTitle title={autosave.title} editable={editable} onSave={renameDocument} />
        {editable && (
          <SaveStatus
            status={autosave.status}
            message={autosave.message}
            onRetry={autosave.retry}
            onReload={autosave.reload}
          />
        )}
        <div className="ml-auto flex items-center gap-3">
          <DocumentPeople
            owner={document.owner}
            activeViewers={activeViewers}
            currentUserId={currentUserId}
          />
          {document.role === "owner" && (
            <ShareButton documentId={document.id} title={autosave.title} />
          )}
          <ThemeToggle />
        </div>
      </header>
      {!editable && (
        <p role="status" className="border-b bg-muted px-4 py-2 text-sm text-muted-foreground">
          View only — you can read this document but not change it.
        </p>
      )}
      <Editor
        initialContent={document.content}
        editable={editable}
        onContentChange={autosave.changeContent}
      />
    </>
  );
}
