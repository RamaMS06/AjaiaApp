import { NextResponse } from "next/server";
import { createDocumentBodySchema } from "@/lib/contracts";
import { handle, parseBody } from "@/server/api";
import { requireUser } from "@/server/auth/session";
import { createDocument, listDocuments } from "@/server/services/documents";

export function GET() {
  return handle(async () => {
    const user = await requireUser();
    return NextResponse.json(await listDocuments(user.id));
  });
}

export function POST(request: Request) {
  return handle(async () => {
    const { title } = await parseBody(request, createDocumentBodySchema);
    const user = await requireUser();
    const document = await createDocument(user.id, title);
    return NextResponse.json({ document }, { status: 201 });
  });
}
