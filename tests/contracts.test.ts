import { describe, expect, it } from "vitest";
import { createDocumentBodySchema, updateDocumentBodySchema } from "@/lib/contracts";

const doc = { type: "doc", content: [{ type: "paragraph" }] };

describe("document contracts", () => {
  it("trims titles and rejects empty ones", () => {
    expect(createDocumentBodySchema.parse({ title: "  Plan  " }).title).toBe("Plan");
    expect(createDocumentBodySchema.safeParse({ title: "   " }).success).toBe(false);
  });

  it("rejects titles over 200 characters", () => {
    expect(createDocumentBodySchema.safeParse({ title: "a".repeat(201) }).success).toBe(false);
  });

  it("requires baseUpdatedAt and at least one field to change", () => {
    expect(updateDocumentBodySchema.safeParse({ title: "x" }).success).toBe(false);
    expect(updateDocumentBodySchema.safeParse({ baseUpdatedAt: 1 }).success).toBe(false);
    expect(updateDocumentBodySchema.safeParse({ baseUpdatedAt: 1, content: doc }).success).toBe(
      true,
    );
  });

  it("rejects content that is not a TipTap doc", () => {
    const body = { baseUpdatedAt: 1, content: { type: "paragraph" } };
    expect(updateDocumentBodySchema.safeParse(body).success).toBe(false);
  });
});
