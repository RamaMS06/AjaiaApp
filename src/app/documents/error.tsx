"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

type DocumentsErrorProps = {
  error: unknown;
  retry: () => void;
};

// Covers the dashboard and the editor. Server errors arrive with a generic message
// and a digest that matches the server log, so the real cause is never shown here.
export default function DocumentsError({ error, retry }: DocumentsErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-4 p-10 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">
        We couldn&apos;t load this page. Your work is saved up to your last &quot;Saved&quot;
        status.
      </p>
      <div className="flex gap-2">
        <Button onClick={() => retry()}>Try again</Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/documents" />}>
          Back to documents
        </Button>
      </div>
    </main>
  );
}
