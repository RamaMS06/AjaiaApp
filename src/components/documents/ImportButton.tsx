"use client";

import { UploadIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { IMPORT_EXTENSIONS, IMPORT_MAX_BYTES } from "@/lib/contracts";
import { Spinner } from "@/components/ui/spinner";
import { fetchApi } from "@/lib/fetchApi";

export function ImportButton() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset so choosing the same file again still fires `change`.
    event.target.value = "";
    if (!file) return;
    // The server enforces the limit too; this only avoids uploading a huge file to learn that.
    if (file.size > IMPORT_MAX_BYTES) {
      toast.error("File is larger than 1 MB");
      return;
    }

    setPending(true);
    const body = new FormData();
    body.set("file", file);
    const result = await fetchApi(
      "/api/documents/import",
      { method: "POST", body },
      "Couldn't import the file",
    );
    if (!result.ok) {
      toast.error(result.message);
      setPending(false);
      return;
    }
    const { document } = await result.response.json();
    router.push(`/documents/${document.id}`);
  }

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" onClick={() => input.current?.click()} disabled={pending}>
        {pending ? <Spinner /> : <UploadIcon data-icon="inline-start" />}
        {pending ? "Importing…" : "Import"}
      </Button>
      <span className="text-xs text-muted-foreground">.md, .txt · max 1 MB</span>
      <input
        ref={input}
        type="file"
        accept={IMPORT_EXTENSIONS.join(",")}
        aria-label="Import a .md or .txt file"
        className="hidden"
        onChange={importFile}
      />
    </div>
  );
}
