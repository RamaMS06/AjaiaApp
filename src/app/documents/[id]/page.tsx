import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Editor } from "@/components/editor/Editor";
import { canEdit } from "@/server/services/access";
import { getCurrentUser } from "@/server/auth/session";
import { NotFoundError } from "@/server/errors";
import { getDocument } from "@/server/services/documents";

async function loadDocument(userId: string, id: string) {
  try {
    return await getDocument(userId, id);
  } catch (error) {
    // No access and missing look the same (AC-14).
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

async function EditorView({ params }: PageProps<"/documents/[id]">) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const document = await loadDocument(user.id, id);

  return (
    <>
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <Link
          href="/documents"
          aria-label="Back to documents"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          Back
        </Link>
        <h1 className="truncate font-semibold">{document.title}</h1>
      </header>
      <Editor initialContent={document.content} editable={canEdit(document.role)} />
    </>
  );
}

export default function EditorPage(props: PageProps<"/documents/[id]">) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading…</p>}>
      <EditorView {...props} />
    </Suspense>
  );
}
