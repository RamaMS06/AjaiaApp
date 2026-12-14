import "server-only";
import { and, count, desc, eq } from "drizzle-orm";
import type {
  DocumentDetail,
  DocumentList,
  DocumentSummary,
  Role,
  RoleCounts,
  UpdateDocumentBody,
} from "@/lib/contracts";
import { db } from "@/server/db/client";
import { documentShares, documents, users } from "@/server/db/schema";
import { ConflictError, ForbiddenError, NotFoundError } from "@/server/errors";
import { canDelete, canEdit, getAccess } from "./access";
import { convertUpload } from "./import";

const DEFAULT_TITLE = "Untitled document";

const summaryColumns = {
  id: documents.id,
  title: documents.title,
  updatedAt: documents.updatedAt,
  ownerName: users.name,
};

function toSummary(
  row: { id: string; title: string; updatedAt: Date; ownerName: string },
  role: Role,
): DocumentSummary {
  return { ...row, updatedAt: row.updatedAt.getTime(), role };
}

export async function listDocuments(userId: string): Promise<DocumentList> {
  const owned = await db
    .select(summaryColumns)
    .from(documents)
    .innerJoin(users, eq(users.id, documents.ownerId))
    .where(eq(documents.ownerId, userId))
    .orderBy(desc(documents.updatedAt));

  const shared = await db
    .select({ ...summaryColumns, role: documentShares.role })
    .from(documentShares)
    .innerJoin(documents, eq(documents.id, documentShares.documentId))
    .innerJoin(users, eq(users.id, documents.ownerId))
    .where(eq(documentShares.userId, userId))
    .orderBy(desc(documents.updatedAt));

  return {
    owned: owned.map((row) => toSummary(row, "owner")),
    shared: shared.map(({ role, ...row }) => toSummary(row, role)),
  };
}

export async function getRoleCounts(userId: string): Promise<RoleCounts> {
  const [owned] = await db
    .select({ total: count() })
    .from(documents)
    .where(eq(documents.ownerId, userId));
  const shared = await db
    .select({ role: documentShares.role, total: count() })
    .from(documentShares)
    .where(eq(documentShares.userId, userId))
    .groupBy(documentShares.role);

  const counts: RoleCounts = { owner: owned?.total ?? 0, editor: 0, viewer: 0 };
  for (const { role, total } of shared) counts[role] = total;
  return counts;
}

export async function createDocument(
  userId: string,
  title?: string,
  content?: Record<string, unknown>,
): Promise<DocumentDetail> {
  const id = crypto.randomUUID();
  await db.insert(documents).values({
    id,
    ownerId: userId,
    title: title ?? DEFAULT_TITLE,
    ...(content && { contentJson: JSON.stringify(content) }),
    updatedAt: new Date(),
  });
  return getDocument(userId, id);
}

export async function importDocument(userId: string, file: File): Promise<DocumentDetail> {
  const { title, content } = await convertUpload(file);
  return createDocument(userId, title, content);
}

export async function getDocument(userId: string, documentId: string): Promise<DocumentDetail> {
  const role = await getAccess(userId, documentId);
  if (!role) throw new NotFoundError("Document not found");

  const [row] = await db
    .select({ ...summaryColumns, contentJson: documents.contentJson })
    .from(documents)
    .innerJoin(users, eq(users.id, documents.ownerId))
    .where(eq(documents.id, documentId))
    .limit(1);
  if (!row) throw new NotFoundError("Document not found");

  const { contentJson, ...summary } = row;
  return { ...toSummary(summary, role), content: JSON.parse(contentJson) };
}

export async function updateDocument(
  userId: string,
  documentId: string,
  input: UpdateDocumentBody,
): Promise<DocumentDetail> {
  const role = await getAccess(userId, documentId);
  if (!role) throw new NotFoundError("Document not found");
  if (!canEdit(role)) throw new ForbiddenError("You have view-only access to this document");

  // Strictly newer than the base, even if two saves land in the same millisecond.
  const updatedAt = new Date(Math.max(Date.now(), input.baseUpdatedAt + 1));
  const result = await db
    .update(documents)
    .set({
      updatedAt,
      ...(input.title !== undefined && { title: input.title }),
      ...(input.content !== undefined && { contentJson: JSON.stringify(input.content) }),
    })
    // The WHERE on updated_at makes the stale check atomic: no read-then-write race.
    .where(
      and(eq(documents.id, documentId), eq(documents.updatedAt, new Date(input.baseUpdatedAt))),
    );
  if (result.rowsAffected === 0) throw new ConflictError();

  return getDocument(userId, documentId);
}

export async function deleteDocument(userId: string, documentId: string): Promise<void> {
  const role = await getAccess(userId, documentId);
  if (!role) throw new NotFoundError("Document not found");
  if (!canDelete(role)) throw new ForbiddenError("Only the owner can delete this document");

  await db.delete(documents).where(eq(documents.id, documentId));
}
