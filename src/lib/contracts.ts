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
