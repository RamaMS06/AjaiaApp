import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { loginBodySchema } from "@/lib/contracts";
import { handle, parseBody } from "@/server/api";
import { endSession, getCurrentUser, requireUser, startSession } from "@/server/auth/session";
import { db } from "@/server/db/client";
import { users } from "@/server/db/schema";
import { NotFoundError } from "@/server/errors";
import { leaveAllDocuments } from "@/server/services/presence";

export function GET() {
  return handle(async () => NextResponse.json({ user: await requireUser() }));
}

export function POST(request: Request) {
  return handle(async () => {
    const { userId } = await parseBody(request, loginBodySchema);
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) throw new NotFoundError("Unknown user");

    await startSession(user.id);
    return NextResponse.json({ user });
  });
}

export function DELETE() {
  return handle(async () => {
    const user = await getCurrentUser();
    await endSession();
    // Best effort: presence cleanup must never stop someone from signing out (the TTL covers a miss).
    if (user) {
      await leaveAllDocuments(user.id).catch((error) =>
        console.error("Couldn't clear presence on sign-out", error),
      );
    }
    return NextResponse.json({ ok: true });
  });
}
