import { NextResponse } from "next/server";
import { presenceBodySchema } from "@/lib/contracts";
import { handle, parseBody } from "@/server/api";
import { requireUser } from "@/server/auth/session";
import { UnauthorizedError } from "@/server/errors";
import { leaveDocument, recordHeartbeat } from "@/server/services/presence";

type RouteContext = { params: Promise<{ id: string }> };

export function POST(request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id } = await params;
    const body = await parseBody(request, presenceBodySchema);
    const user = await requireUser();
    // The cookie is shared by every tab of a browser: refuse a tab that thinks it is someone else.
    if (body.userId !== user.id) throw new UnauthorizedError("You are signed in as someone else");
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
