import { notFound, redirect } from "next/navigation";
import { DocumentEditor } from "@/components/editor/DocumentEditor";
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
    <DocumentEditor
      document={document}
      editable={canEdit(document.role)}
      currentUserId={user.id}
    />
  );
}

export default function EditorPage(props: PageProps<"/documents/[id]">) {
  // The route's loading.tsx is the Suspense boundary for this runtime data.
  return <EditorView {...props} />;
}
