"use client";

import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function NewDocumentButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function createDocument() {
    setPending(true);
    const response = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setPending(false);
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      toast.error(body?.error?.message ?? "Couldn't create the document");
      return;
    }
    // The editor page (G3-03) will navigate to the new document instead of refreshing.
    toast.success("Document created");
    router.refresh();
  }

  return (
    <Button onClick={createDocument} disabled={pending}>
      <PlusIcon data-icon="inline-start" />
      {pending ? "Creating…" : "New document"}
    </Button>
  );
}
