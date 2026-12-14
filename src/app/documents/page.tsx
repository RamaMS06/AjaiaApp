import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DocumentList } from "@/components/documents/DocumentList";
import { ImportButton } from "@/components/documents/ImportButton";
import { NewDocumentButton } from "@/components/documents/NewDocumentButton";
import { UserMenu } from "@/components/documents/UserMenu";
import { getCurrentUser } from "@/server/auth/session";
import { listDocuments } from "@/server/services/documents";

// Read after `await connection()`, so it is a request-time value, not a prerendered one.
const requestTime = () => Date.now();

async function Dashboard() {
  await connection();
  const now = requestTime();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { owned, shared } = await listDocuments(user.id);

  return (
    <>
      <header className="flex items-center justify-between border-b px-6 py-3">
        <span className="font-semibold">Ajaia Docs</span>
        <UserMenu user={user} />
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
        <div className="flex flex-wrap items-center gap-4">
          <NewDocumentButton />
          <ImportButton />
        </div>
        <DocumentList
          heading="My documents"
          documents={owned}
          now={now}
          emptyMessage="No documents yet. Create your first one with “New document”."
        />
        <DocumentList
          heading="Shared with me"
          documents={shared}
          now={now}
          emptyMessage="Nothing has been shared with you yet."
        />
      </main>
    </>
  );
}

export default function DocumentsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading…</p>}>
      <Dashboard />
    </Suspense>
  );
}
