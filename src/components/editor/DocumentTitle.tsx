"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import type { TitleResult } from "@/hooks/useAutosave";

type DocumentTitleProps = {
  title: string;
  editable: boolean;
  onSave: (title: string) => Promise<TitleResult>;
};

const MAX_LENGTH = 200;

export function DocumentTitle({ title, editable, onSave }: DocumentTitleProps) {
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
    const result = await onSave(next);
    setSaving(false);
    if (result.ok) return setValue(result.title);
    toast.error(result.message);
    setValue(title);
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
