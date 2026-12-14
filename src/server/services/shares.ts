import "server-only";
import { and, asc, eq, notInArray, or, sql } from "drizzle-orm";
import type { ShareCandidate, ShareEntry, ShareList, ShareRole } from "@/lib/contracts";
import { db } from "@/server/db/client";
import { documentShares, documents, users } from "@/server/db/schema";
import { ForbiddenError, NotFoundError, ValidationError } from "@/server/errors";
import { canShare, getAccess } from "./access";

/** Only the owner manages sharing. No access at all is a 404; a visible but lesser role is a 403. */
async function requireShareAccess(userId: string, documentId: string): Promise<void> {
  const role = await getAccess(userId, documentId);
  if (!role) throw new NotFoundError("Document not found");
  if (!canShare(role)) throw new ForbiddenError("Only the owner can manage sharing");
}

const personColumns = {
  userId: users.id,
  name: users.name,
  email: users.email,
  color: users.color,
};

async function findShare(documentId: string, targetUserId: string): Promise<ShareEntry | null> {
  const [row] = await db
    .select({ ...personColumns, role: documentShares.role })
    .from(documentShares)
    .innerJoin(users, eq(users.id, documentShares.userId))
    .where(and(eq(documentShares.documentId, documentId), eq(documentShares.userId, targetUserId)))
    .limit(1);
  return row ?? null;
}

export async function listShares(userId: string, documentId: string): Promise<ShareList> {
  await requireShareAccess(userId, documentId);

  const [owner] = await db
    .select(personColumns)
    .from(documents)
    .innerJoin(users, eq(users.id, documents.ownerId))
    .where(eq(documents.id, documentId))
    .limit(1);
  if (!owner) throw new NotFoundError("Document not found");

  const shares = await db
    .select({ ...personColumns, role: documentShares.role })
    .from(documentShares)
    .innerJoin(users, eq(users.id, documentShares.userId))
    .where(eq(documentShares.documentId, documentId))
    .orderBy(asc(documentShares.createdAt), asc(users.name));
  return { owner, shares };
}

export async function addShare(
  userId: string,
  documentId: string,
  input: { email: string; role: ShareRole },
): Promise<ShareEntry> {
  await requireShareAccess(userId, documentId);

  const [target] = await db.select().from(users).where(eq(users.email, input.email)).limit(1);
  if (!target) throw new ValidationError("No user found with that email");
  if (target.id === userId) throw new ValidationError("You already own this document");
  const alreadyShared = new ValidationError(`${target.name} already has access to this document`);
  if (await getAccess(target.id, documentId)) throw alreadyShared;

  try {
    await db.insert(documentShares).values({ documentId, userId: target.id, role: input.role });
  } catch (error) {
    // A concurrent request added the same person between the check above and this insert.
    if (!/UNIQUE|PRIMARY KEY/i.test(String(error) + String((error as Error).cause))) throw error;
    throw alreadyShared;
  }
  return {
    userId: target.id,
    name: target.name,
    email: target.email,
    color: target.color,
    role: input.role,
  };
}

export async function changeShareRole(
  userId: string,
  documentId: string,
  targetUserId: string,
  role: ShareRole,
): Promise<ShareEntry> {
  await requireShareAccess(userId, documentId);
  if (!(await findShare(documentId, targetUserId))) {
    throw new NotFoundError("That user doesn't have access to this document");
  }

  await db
    .update(documentShares)
    .set({ role })
    .where(and(eq(documentShares.documentId, documentId), eq(documentShares.userId, targetUserId)));
  const updated = await findShare(documentId, targetUserId);
  if (!updated) throw new NotFoundError("That user doesn't have access to this document");
  return updated;
}

export async function revokeShare(
  userId: string,
  documentId: string,
  targetUserId: string,
): Promise<void> {
  await requireShareAccess(userId, documentId);
  if (!(await findShare(documentId, targetUserId))) {
    throw new NotFoundError("That user doesn't have access to this document");
  }

  await db
    .delete(documentShares)
    .where(and(eq(documentShares.documentId, documentId), eq(documentShares.userId, targetUserId)));
}

const MAX_CANDIDATES = 5;

/** `%` and `_` in the search text must match themselves, not act as wildcards. */
const likePattern = (q: string) => `%${q.toLowerCase().replace(/[\\%_]/g, "\\$&")}%`;

/** People who can still be added to the document, filtered by name or email. Owner only. */
export async function searchShareCandidates(
  userId: string,
  documentId: string,
  q: string,
): Promise<ShareCandidate[]> {
  await requireShareAccess(userId, documentId);

  const collaborators = await db
    .select({ id: documentShares.userId })
    .from(documentShares)
    .where(eq(documentShares.documentId, documentId));
  const excluded = [userId, ...collaborators.map((row) => row.id)];

  const pattern = likePattern(q);
  return db
    .select(personColumns)
    .from(users)
    .where(
      and(
        notInArray(users.id, excluded),
        or(
          sql`lower(${users.name}) like ${pattern} escape '\\'`,
          sql`lower(${users.email}) like ${pattern} escape '\\'`,
        ),
      ),
    )
    .orderBy(asc(users.name))
    .limit(MAX_CANDIDATES);
}
