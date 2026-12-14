import { beforeEach, describe, expect, it } from "vitest";
import { MAX_CONTENT_CHARS } from "@/lib/contracts";
import { setupTestDb } from "./helpers/testDb";

type Documents = typeof import("@/server/services/documents");
let docs: Documents;
let reset: () => Promise<void>;

const ALICE = "u-alice"; // owns doc-1
const BOB = "u-bob"; // editor on doc-1
const CAROL = "u-carol"; // viewer on doc-1
const DAVE = "u-dave"; // no access

const content = (text: string) => ({
  type: "doc" as const,
  content: [{ type: "paragraph", content: [{ type: "text", text }] }],
});

beforeEach(async () => {
  if (!docs) {
    const { db, schema } = await setupTestDb();
    docs = await import("@/server/services/documents");
    reset = async () => {
      await db.delete(schema.documentShares);
      await db.delete(schema.documents);
      await db.delete(schema.users);
      await db.insert(schema.users).values(
        [ALICE, BOB, CAROL, DAVE].map((id) => ({
          id,
          email: `${id.slice(2)}@test.dev`,
          name: id.slice(2),
          color: "#000000",
        })),
      );
      await db
        .insert(schema.documents)
        .values({ id: "doc-1", ownerId: ALICE, title: "Doc", updatedAt: new Date(1000) });
      await db.insert(schema.documentShares).values([
        { documentId: "doc-1", userId: BOB, role: "editor" },
        { documentId: "doc-1", userId: CAROL, role: "viewer" },
      ]);
    };
  }
  await reset();
});

describe("getDocument", () => {
  it("returns the document with the caller's role", async () => {
    expect(await docs.getDocument(ALICE, "doc-1")).toMatchObject({ role: "owner", title: "Doc" });
    expect(await docs.getDocument(CAROL, "doc-1")).toMatchObject({ role: "viewer" });
  });

  it("answers 404 for a stranger and for a missing id alike (AC-14)", async () => {
    await expect(docs.getDocument(DAVE, "doc-1")).rejects.toMatchObject({ status: 404 });
    await expect(docs.getDocument(ALICE, "nope")).rejects.toMatchObject({ status: 404 });
  });
});

describe("updateDocument", () => {
  it("lets owner and editor save, and a viewer gets 403 (AC-13, AC-16)", async () => {
    await expect(
      docs.updateDocument(ALICE, "doc-1", { title: "A", baseUpdatedAt: 1000 }),
    ).resolves.toMatchObject({ title: "A" });
    const second = await docs.getDocument(ALICE, "doc-1");
    await expect(
      docs.updateDocument(BOB, "doc-1", { title: "B", baseUpdatedAt: second.updatedAt }),
    ).resolves.toMatchObject({ title: "B" });
    await expect(
      docs.updateDocument(CAROL, "doc-1", { title: "C", baseUpdatedAt: second.updatedAt }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it("answers 404 for a stranger (AC-14)", async () => {
    await expect(
      docs.updateDocument(DAVE, "doc-1", { title: "X", baseUpdatedAt: 1000 }),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("rejects a stale save with 409 and leaves the stored data alone", async () => {
    const saved = await docs.updateDocument(ALICE, "doc-1", {
      content: content("first"),
      baseUpdatedAt: 1000,
    });
    await expect(
      docs.updateDocument(BOB, "doc-1", { content: content("stale"), baseUpdatedAt: 1000 }),
    ).rejects.toMatchObject({ status: 409 });
    expect((await docs.getDocument(ALICE, "doc-1")).content).toEqual(content("first"));
    expect(saved.updatedAt).toBeGreaterThan(1000);
  });

  it("always moves updatedAt forward, even within the same millisecond", async () => {
    let base = 1000;
    for (let i = 0; i < 3; i += 1) {
      const saved = await docs.updateDocument(ALICE, "doc-1", {
        title: `T${i}`,
        baseUpdatedAt: base,
      });
      expect(saved.updatedAt).toBeGreaterThan(base);
      base = saved.updatedAt;
    }
  });
});

describe("deleteDocument", () => {
  it("is owner-only: editor 403, stranger 404, owner succeeds (AC-16)", async () => {
    await expect(docs.deleteDocument(BOB, "doc-1")).rejects.toMatchObject({ status: 403 });
    await expect(docs.deleteDocument(DAVE, "doc-1")).rejects.toMatchObject({ status: 404 });
    await docs.deleteDocument(ALICE, "doc-1");
    await expect(docs.getDocument(ALICE, "doc-1")).rejects.toMatchObject({ status: 404 });
  });
});

describe("listDocuments", () => {
  it("separates owned from shared and shows nothing to a stranger (AC-10)", async () => {
    const alice = await docs.listDocuments(ALICE);
    expect(alice.owned.map((d) => d.id)).toEqual(["doc-1"]);
    expect(alice.shared).toEqual([]);

    const carol = await docs.listDocuments(CAROL);
    expect(carol.owned).toEqual([]);
    expect(carol.shared.map((d) => [d.id, d.role])).toEqual([["doc-1", "viewer"]]);

    expect(await docs.listDocuments(DAVE)).toEqual({ owned: [], shared: [] });
  });
});

describe("getRoleCounts", () => {
  it("counts documents per role, with zeros for roles the user does not hold", async () => {
    expect(await docs.getRoleCounts(ALICE)).toEqual({ owner: 1, editor: 0, viewer: 0 });
    expect(await docs.getRoleCounts(BOB)).toEqual({ owner: 0, editor: 1, viewer: 0 });
    expect(await docs.getRoleCounts(CAROL)).toEqual({ owner: 0, editor: 0, viewer: 1 });
    expect(await docs.getRoleCounts(DAVE)).toEqual({ owner: 0, editor: 0, viewer: 0 });
  });

  it("follows changes: a new document makes its creator an owner", async () => {
    await docs.createDocument(DAVE, "Mine");
    expect(await docs.getRoleCounts(DAVE)).toEqual({ owner: 1, editor: 0, viewer: 0 });
  });
});

describe("importDocument", () => {
  const upload = (body: string, name: string) => new File([body], name);

  it("creates an owned document that can then be saved", async () => {
    const imported = await docs.importDocument(BOB, upload("# Plan\n\nBody", "plan.md"));
    expect(imported).toMatchObject({ title: "Plan", role: "owner" });
    const saved = await docs.updateDocument(BOB, imported.id, {
      title: "Plan 2",
      baseUpdatedAt: imported.updatedAt,
    });
    expect(saved.title).toBe("Plan 2");
  });

  it("accepts a document of exactly 1 MB and it stays editable", async () => {
    const imported = await docs.importDocument(BOB, upload("a".repeat(1024 * 1024), "big.txt"));
    expect(JSON.stringify(imported.content).length).toBeLessThanOrEqual(MAX_CONTENT_CHARS);
    await expect(
      docs.updateDocument(BOB, imported.id, {
        content: { ...imported.content, type: "doc" as const },
        baseUpdatedAt: imported.updatedAt,
      }),
    ).resolves.toBeDefined();
  });

  it("rejects a file that expands beyond what the editor can save", async () => {
    const manyItems = "- a\n".repeat(200_000);
    await expect(docs.importDocument(BOB, upload(manyItems, "list.md"))).rejects.toMatchObject({
      status: 413,
    });
    expect((await docs.listDocuments(BOB)).owned).toEqual([]);
  });
});
