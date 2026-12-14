import "server-only";
import { and, eq } from "drizzle-orm";
import type { Role } from "@/lib/contracts";
import { db } from "@/server/db/client";
import { documentShares, documents } from "@/server/db/schema";

/** The only place that decides who can do what. `null` means no access (callers answer 404). */
export async function getAccess(userId: string, documentId: string): Promise<Role | null> {
  const [document] = await db
    .select({ ownerId: documents.ownerId })
    .from(documents)
    .where(eq(documents.id, documentId))
    .limit(1);
  if (!document) return null;
  if (document.ownerId === userId) return "owner";

  const [share] = await db
    .select({ role: documentShares.role })
    .from(documentShares)
    .where(and(eq(documentShares.documentId, documentId), eq(documentShares.userId, userId)))
    .limit(1);
  return share?.role ?? null;
}

export const canEdit = (role: Role) => role === "owner" || role === "editor";
export const canDelete = (role: Role) => role === "owner";
export const canShare = (role: Role) => role === "owner";
