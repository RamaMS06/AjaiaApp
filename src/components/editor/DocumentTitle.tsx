"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import type { DocumentDetail } from "@/lib/contracts";

type DocumentTitleProps = {
  documentId: string;
  title: string;
  /** The `updatedAt` this client last saw; the server rejects the save if it is stale. */
  baseUpdatedAt: number;
  editable: boolean;
  onSaved: (document: DocumentDetail) => void;
};

const MAX_LENGTH = 200;

export function DocumentTitle({
  documentId,
  title,
  baseUpdatedAt,
  editable,
  onSaved,
}: DocumentTitleProps) {
  const [value, setValue] = useState(title);
  const [saving, setSaving] = useState(false);
  // Escape blurs the input, and blur saves; this flag stops that blur from saving the discarded edit.
  const cancelled = useRef(false);

  if (!editable) return <h1 className="truncate font-semibold">{title}</h1>;

  async function save() {
    if (cancelled.current) {
      cancelled.current = false;
      return;
    }
    const next = value.trim();
    if (saving || next === title) return setValue(title);
    if (!next) {
      toast.error("Title can't be empty");
      return setValue(title);
    }

    setSaving(true);
    const response = await fetch(`/api/documents/${documentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: next, baseUpdatedAt }),
    });
    setSaving(false);

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      toast.error(body?.error?.message ?? "Couldn't rename the document");
      return setValue(title);
    }
    const { document }: { document: DocumentDetail } = await response.json();
    setValue(document.title);
    onSaved(document);
  }

  return (
    <input
      aria-label="Document title"
      value={value}
      maxLength={MAX_LENGTH}
      disabled={saving}
      onChange={(event) => setValue(event.target.value)}
      onBlur={save}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") {
          cancelled.current = true;
          setValue(title);
          event.currentTarget.blur();
        }
      }}
      className="min-w-0 flex-1 truncate rounded-md border border-transparent bg-transparent px-2 py-1 font-semibold hover:border-border focus:border-ring focus:outline-none"
    />
  );
}
