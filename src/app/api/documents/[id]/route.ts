import { NextResponse } from "next/server";
import { updateDocumentBodySchema } from "@/lib/contracts";
import { handle, parseBody } from "@/server/api";
import { requireUser } from "@/server/auth/session";
import { deleteDocument, getDocument, updateDocument } from "@/server/services/documents";

type RouteContext = { params: Promise<{ id: string }> };

export function GET(_request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id } = await params;
    const user = await requireUser();
    return NextResponse.json({ document: await getDocument(user.id, id) });
  });
}

export function PATCH(request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id } = await params;
    const body = await parseBody(request, updateDocumentBodySchema);
    const user = await requireUser();
    return NextResponse.json({ document: await updateDocument(user.id, id, body) });
  });
}

export function DELETE(_request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id } = await params;
    const user = await requireUser();
    await deleteDocument(user.id, id);
    return NextResponse.json({ ok: true });
  });
}
