import { NextResponse } from "next/server";
import { updateShareBodySchema } from "@/lib/contracts";
import { handle, parseBody } from "@/server/api";
import { requireUser } from "@/server/auth/session";
import { changeShareRole, revokeShare } from "@/server/services/shares";

type RouteContext = { params: Promise<{ id: string; userId: string }> };

export function PATCH(request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id, userId: targetUserId } = await params;
    const { role } = await parseBody(request, updateShareBodySchema);
    const user = await requireUser();
    return NextResponse.json({ share: await changeShareRole(user.id, id, targetUserId, role) });
  });
}

export function DELETE(_request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id, userId: targetUserId } = await params;
    const user = await requireUser();
    await revokeShare(user.id, id, targetUserId);
    return NextResponse.json({ ok: true });
  });
}
