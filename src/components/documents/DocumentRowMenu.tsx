"use client";

import { MoreHorizontalIcon, Share2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ShareDialog } from "@/components/sharing/ShareDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { fetchApi } from "@/lib/fetchApi";

type DocumentRowMenuProps = {
  documentId: string;
  title: string;
};

/** Owner-only actions for one dashboard row: share, or delete (permanent, so it asks first). */
export function DocumentRowMenu({ documentId, title }: DocumentRowMenuProps) {
  const router = useRouter();
  const [sharing, setSharing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  async function deleteDocument() {
    setPending(true);
    const result = await fetchApi(
      `/api/documents/${documentId}`,
      { method: "DELETE" },
      "Couldn't delete the document",
    );
    setPending(false);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    setConfirming(false);
    toast.success(`Deleted "${title}"`);
    router.refresh();
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${title}`}
          className="mr-2 flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <MoreHorizontalIcon className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setSharing(true)}>
            <Share2Icon /> Share…
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={() => setConfirming(true)}>
            Delete…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ShareDialog documentId={documentId} title={title} open={sharing} onOpenChange={setSharing} />

      <Dialog open={confirming} onOpenChange={(open) => !pending && setConfirming(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete &quot;{title}&quot;?</DialogTitle>
            <DialogDescription>
              This permanently deletes the document for you and everyone it is shared with. This
              can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" disabled={pending} onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={pending} onClick={deleteDocument}>
              {pending && <Spinner />}
              {pending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
