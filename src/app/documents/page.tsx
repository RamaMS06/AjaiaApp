import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Brand } from "@/components/Brand";
import { DocumentList } from "@/components/documents/DocumentList";
import { ImportButton } from "@/components/documents/ImportButton";
import { NewDocumentButton } from "@/components/documents/NewDocumentButton";
import { RoleSummary } from "@/components/documents/RoleSummary";
import { UserMenu } from "@/components/documents/UserMenu";
import { getCurrentUser } from "@/server/auth/session";
import { getRoleCounts, listDocuments } from "@/server/services/documents";

// Read after `await connection()`, so it is a request-time value, not a prerendered one.
const requestTime = () => Date.now();

async function Dashboard() {
  await connection();
  const now = requestTime();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [{ owned, shared }, roles] = await Promise.all([
    listDocuments(user.id),
    getRoleCounts(user.id),
  ]);

  return (
    <>
      <header className="flex items-center justify-between border-b px-6 py-3">
        <Brand />
        <div className="flex items-center gap-3">
          <RoleSummary counts={roles} />
          <UserMenu user={user} />
        </div>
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
  // The route's loading.tsx is the Suspense boundary for this runtime data.
  return <Dashboard />;
}
