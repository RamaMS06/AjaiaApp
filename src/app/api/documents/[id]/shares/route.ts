import { NextResponse } from "next/server";
import { addShareBodySchema } from "@/lib/contracts";
import { handle, parseBody } from "@/server/api";
import { requireUser } from "@/server/auth/session";
import { addShare, listShares } from "@/server/services/shares";

type RouteContext = { params: Promise<{ id: string }> };

export function GET(_request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id } = await params;
    const user = await requireUser();
    return NextResponse.json(await listShares(user.id, id));
  });
}

export function POST(request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id } = await params;
    const body = await parseBody(request, addShareBodySchema);
    const user = await requireUser();
    return NextResponse.json({ share: await addShare(user.id, id, body) }, { status: 201 });
  });
}
