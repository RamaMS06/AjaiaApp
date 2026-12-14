import "server-only";
import { and, asc, eq, gt } from "drizzle-orm";
import { PRESENCE_TTL_MS, type PresenceList } from "@/lib/contracts";
import { db } from "@/server/db/client";
import { documentPresence, users } from "@/server/db/schema";
import { NotFoundError } from "@/server/errors";
import { getAccess } from "./access";

/** Anyone who can open the document may announce themselves; no access looks like a missing document. */
async function requireAccess(userId: string, documentId: string): Promise<void> {
  if (!(await getAccess(userId, documentId))) throw new NotFoundError("Document not found");
}

export async function listActiveViewers(userId: string, documentId: string): Promise<PresenceList> {
  await requireAccess(userId, documentId);

  const viewers = await db
    .select({ userId: users.id, name: users.name, email: users.email, color: users.color })
    .from(documentPresence)
    .innerJoin(users, eq(users.id, documentPresence.userId))
    .where(
      and(
        eq(documentPresence.documentId, documentId),
        gt(documentPresence.lastSeenAt, new Date(Date.now() - PRESENCE_TTL_MS)),
      ),
    )
    .orderBy(asc(documentPresence.lastSeenAt), asc(users.name));
  return { viewers };
}

/** Records that the caller has the document open now, then returns who else does. */
export async function recordHeartbeat(userId: string, documentId: string): Promise<PresenceList> {
  await requireAccess(userId, documentId);

  const lastSeenAt = new Date();
  await db
    .insert(documentPresence)
    .values({ documentId, userId, lastSeenAt })
    .onConflictDoUpdate({
      target: [documentPresence.documentId, documentPresence.userId],
      set: { lastSeenAt },
    });
  return listActiveViewers(userId, documentId);
}

/** Sign-out: the person is no longer on any document. */
export async function leaveAllDocuments(userId: string): Promise<void> {
  await db.delete(documentPresence).where(eq(documentPresence.userId, userId));
}

/** Called when the editor closes so the avatar disappears at once instead of after the TTL. */
export async function leaveDocument(userId: string, documentId: string): Promise<void> {
  await requireAccess(userId, documentId);
  await db
    .delete(documentPresence)
    .where(and(eq(documentPresence.documentId, documentId), eq(documentPresence.userId, userId)));
}
