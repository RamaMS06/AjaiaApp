import { NextResponse } from "next/server";
import { shareCandidateQuerySchema } from "@/lib/contracts";
import { handle, parseQuery } from "@/server/api";
import { requireUser } from "@/server/auth/session";
import { searchShareCandidates } from "@/server/services/shares";

type RouteContext = { params: Promise<{ id: string }> };

export function GET(request: Request, { params }: RouteContext) {
  return handle(async () => {
    const { id } = await params;
    const { q } = parseQuery(request, shareCandidateQuerySchema);
    const user = await requireUser();
    return NextResponse.json({ users: await searchShareCandidates(user.id, id, q) });
  });
}
