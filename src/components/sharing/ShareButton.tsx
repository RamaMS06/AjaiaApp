"use client";

import { Share2Icon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShareDialog } from "./ShareDialog";

type ShareButtonProps = {
  documentId: string;
  title: string;
};

export function ShareButton({ documentId, title }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Share2Icon data-icon="inline-start" />
        Share
      </Button>
      <ShareDialog documentId={documentId} title={title} open={open} onOpenChange={setOpen} />
    </>
  );
}
