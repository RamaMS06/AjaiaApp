"use client";

import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { fetchApi } from "@/lib/fetchApi";

export function NewDocumentButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function createDocument() {
    setPending(true);
    const result = await fetchApi(
      "/api/documents",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      },
      "Couldn't create the document",
    );
    setPending(false);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    const { document } = await result.response.json();
    router.push(`/documents/${document.id}`);
  }

  return (
    <Button onClick={createDocument} disabled={pending}>
      {pending ? <Spinner /> : <PlusIcon data-icon="inline-start" />}
      {pending ? "Creating…" : "New document"}
    </Button>
  );
}
