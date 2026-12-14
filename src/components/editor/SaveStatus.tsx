import { CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SaveStatus as Status } from "@/hooks/useAutosave";

type SaveStatusProps = {
  status: Status;
  /** Server message for the `conflict` state. */
  message: string | null;
  onRetry: () => void;
  onReload: () => void;
};

export function SaveStatus({ status, message, onRetry, onReload }: SaveStatusProps) {
  return (
    <p
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 text-sm text-muted-foreground"
    >
      {status === "saved" && (
        <>
          <CheckIcon className="size-4" /> Saved
        </>
      )}
      {status === "saving" && "Saving…"}
      {status === "unsaved" && "Unsaved changes"}
      {status === "error" && (
        <>
          <span className="text-destructive">Couldn&apos;t save</span>
          <Button variant="link" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </>
      )}
      {status === "conflict" && (
        <>
          <span className="text-destructive">
            {message ?? "This document changed — reload to continue"}
          </span>
          <Button variant="link" size="sm" onClick={onReload}>
            Reload
          </Button>
        </>
      )}
    </p>
  );
}
