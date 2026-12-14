import { NextResponse } from "next/server";
import { handle } from "@/server/api";
import { requireUser } from "@/server/auth/session";
import { leaveDocument, recordHeartbeat } from "@/server/services/presence";

type RouteContext = { params: Promise<{ id: string }> };

// No body to parse: the document id and the session are the whole input.

export function POST(_request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id } = await params;
    const user = await requireUser();
    return NextResponse.json(await recordHeartbeat(user.id, id));
  });
}

export function DELETE(_request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id } = await params;
    const user = await requireUser();
    await leaveDocument(user.id, id);
    return NextResponse.json({ ok: true });
  });
}
