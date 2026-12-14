"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { DocumentDetail } from "@/lib/contracts";
import { DocumentTitle } from "./DocumentTitle";
import { Editor } from "./Editor";

type DocumentEditorProps = {
  document: DocumentDetail;
  editable: boolean;
};

/** Owns the document's latest `title` and `updatedAt`, which every save must echo back. */
export function DocumentEditor({ document, editable }: DocumentEditorProps) {
  const router = useRouter();
  const [current, setCurrent] = useState({ title: document.title, updatedAt: document.updatedAt });

  function handleSaved(saved: DocumentDetail) {
    setCurrent({ title: saved.title, updatedAt: saved.updatedAt });
    // The dashboard is a Server Component; refresh so its list shows the new title.
    router.refresh();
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
        <DocumentTitle
          documentId={document.id}
          title={current.title}
          baseUpdatedAt={current.updatedAt}
          editable={editable}
          onSaved={handleSaved}
        />
      </header>
      <Editor initialContent={document.content} editable={editable} />
    </>
  );
}
