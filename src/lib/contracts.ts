import { z } from "zod";

// Single source of truth for request/response shapes. Feature schemas
// (documents, shares, import) are added here by the gate that needs them.

export const roleSchema = z.enum(["owner", "editor", "viewer"]);
export type Role = z.infer<typeof roleSchema>;

/** Roles a document can be shared as. The owner role is never granted. */
export const shareRoleSchema = z.enum(["editor", "viewer"]);
export type ShareRole = z.infer<typeof shareRoleSchema>;

export const errorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});
export type ErrorResponse = z.infer<typeof errorResponseSchema>;

export const loginBodySchema = z.object({
  userId: z.string().min(1),
});
export type LoginBody = z.infer<typeof loginBodySchema>;

// ---- Documents ----

export const documentTitleSchema = z
  .string()
  .trim()
  .min(1, "Title can't be empty")
  .max(200, "Title must be 200 characters or fewer");

// Above the 1 MB import limit (JSON wrapping adds overhead) and below Vercel's 4.5 MB request cap.
export const MAX_CONTENT_CHARS = 2_000_000;

/** TipTap JSON root. Node-level validation is left to TipTap, which drops unknown nodes. */
export const documentContentSchema = z
  .looseObject({ type: z.literal("doc") })
  .refine((doc) => JSON.stringify(doc).length <= MAX_CONTENT_CHARS, "Document is too large");

export const createDocumentBodySchema = z.object({
  title: documentTitleSchema.optional(),
});
export type CreateDocumentBody = z.infer<typeof createDocumentBodySchema>;

/** `baseUpdatedAt` is the `updatedAt` the client last saw; a mismatch means a stale save (409). */
export const updateDocumentBodySchema = z
  .object({
    title: documentTitleSchema.optional(),
    content: documentContentSchema.optional(),
    baseUpdatedAt: z.number().int(),
  })
  .refine((body) => body.title !== undefined || body.content !== undefined, "Nothing to update");
export type UpdateDocumentBody = z.infer<typeof updateDocumentBodySchema>;

export const documentSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  role: roleSchema,
  ownerName: z.string(),
  updatedAt: z.number(),
});
export type DocumentSummary = z.infer<typeof documentSummarySchema>;

export const personSchema = z.object({
  userId: z.string(),
  name: z.string(),
  email: z.string(),
  color: z.string(),
});
export type Person = z.infer<typeof personSchema>;

export const documentDetailSchema = documentSummarySchema.extend({
  owner: personSchema,
  content: z.record(z.string(), z.unknown()),
});
export type DocumentDetail = z.infer<typeof documentDetailSchema>;

export const documentListSchema = z.object({
  owned: z.array(documentSummarySchema),
  shared: z.array(documentSummarySchema),
});
export type DocumentList = z.infer<typeof documentListSchema>;

// ---- Sharing ----

export const addShareBodySchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
  role: shareRoleSchema,
});
export type AddShareBody = z.infer<typeof addShareBodySchema>;

export const updateShareBodySchema = z.object({ role: shareRoleSchema });
export type UpdateShareBody = z.infer<typeof updateShareBodySchema>;

export type ShareCandidate = Person;

/** `q` matches name or email; empty returns the first few people who can still be added. */
export const shareCandidateQuerySchema = z.object({ q: z.string().trim().max(100).default("") });

export const shareCandidateListSchema = z.object({ users: z.array(personSchema) });
export type ShareCandidateList = z.infer<typeof shareCandidateListSchema>;

export const shareEntrySchema = personSchema.extend({ role: shareRoleSchema });
export type ShareEntry = z.infer<typeof shareEntrySchema>;

export const shareListSchema = z.object({
  owner: personSchema,
  shares: z.array(shareEntrySchema),
});
export type ShareList = z.infer<typeof shareListSchema>;

// ---- Presence ----

/** People who have the document open right now (heartbeat seen recently). */
export const presenceListSchema = z.object({ viewers: z.array(personSchema) });
export type PresenceList = z.infer<typeof presenceListSchema>;

/** Says which user the tab believes it is, so a stale tab cannot beat as whoever signed in next. */
export const presenceBodySchema = z.object({ userId: z.string().min(1) });

export const PRESENCE_HEARTBEAT_MS = 5_000;
/** A person counts as active for this long after their last heartbeat (two missed beats; the fallback when a tab dies without saying goodbye). */
export const PRESENCE_TTL_MS = 15_000;

// ---- Import ----

export const IMPORT_MAX_BYTES = 1024 * 1024;
export const IMPORT_EXTENSIONS = [".md", ".txt"] as const;
