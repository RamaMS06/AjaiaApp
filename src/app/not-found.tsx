import Link from "next/link";
import { Button } from "@/components/ui/button";

// Used for unknown URLs and for documents the user cannot see: the two look identical
// on purpose, so a document's existence is not revealed (AC-14).
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-4 p-10 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="text-sm text-muted-foreground">
        This page doesn&apos;t exist, or you don&apos;t have access to it.
      </p>
      <Button nativeButton={false} render={<Link href="/documents" />}>
        Back to documents
      </Button>
    </main>
  );
}
