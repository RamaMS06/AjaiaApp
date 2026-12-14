import { beforeAll, describe, expect, it } from "vitest";
import type { Role } from "@/lib/contracts";

// getAccess is SQL, so it is tested against a real (in-memory) database built from the real
// schema. The env var must be set before the db client module is first imported.
type Modules = {
  db: typeof import("@/server/db/client").db;
  schema: typeof import("@/server/db/schema");
  access: typeof import("@/server/services/access");
};
let m: Modules;

const ALICE = "u-alice"; // owns doc-1 and doc-2
const BOB = "u-bob"; // editor on doc-1
const CAROL = "u-carol"; // viewer on doc-1
const DAVE = "u-dave"; // no shares at all

beforeAll(async () => {
  process.env.DATABASE_URL = ":memory:";
  const [{ db }, schema, access, { pushSQLiteSchema }] = await Promise.all([
    import("@/server/db/client"),
    import("@/server/db/schema"),
    import("@/server/services/access"),
    import("drizzle-kit/api"),
  ]);
  m = { db, schema, access };

  const { apply } = await pushSQLiteSchema(schema, db);
  await apply();

  await db.insert(schema.users).values(
    [ALICE, BOB, CAROL, DAVE].map((id) => ({
      id,
      email: `${id}@test.dev`,
      name: id,
      color: "#000000",
    })),
  );
  await db.insert(schema.documents).values([
    { id: "doc-1", ownerId: ALICE, title: "Shared doc" },
    { id: "doc-2", ownerId: ALICE, title: "Private doc" },
  ]);
  await db.insert(schema.documentShares).values([
    { documentId: "doc-1", userId: BOB, role: "editor" },
    { documentId: "doc-1", userId: CAROL, role: "viewer" },
  ]);
});

describe("getAccess", () => {
  it("returns owner for the document's owner", async () => {
    expect(await m.access.getAccess(ALICE, "doc-1")).toBe("owner");
  });

  it("returns editor and viewer for shared users", async () => {
    expect(await m.access.getAccess(BOB, "doc-1")).toBe("editor");
    expect(await m.access.getAccess(CAROL, "doc-1")).toBe("viewer");
  });

  it("returns null for a user with no share", async () => {
    expect(await m.access.getAccess(DAVE, "doc-1")).toBeNull();
  });

  it("returns null for a document that does not exist", async () => {
    expect(await m.access.getAccess(ALICE, "missing")).toBeNull();
  });

  it("does not leak a share on one document to another", async () => {
    expect(await m.access.getAccess(BOB, "doc-2")).toBeNull();
    expect(await m.access.getAccess(CAROL, "doc-2")).toBeNull();
  });

  it("lets ownership win over a share row for the same user", async () => {
    await m.db
      .insert(m.schema.documentShares)
      .values({ documentId: "doc-2", userId: ALICE, role: "viewer" });
    expect(await m.access.getAccess(ALICE, "doc-2")).toBe("owner");
  });

  it("reflects a role change and a revocation immediately", async () => {
    const { db, schema } = m;
    const { and, eq } = await import("drizzle-orm");
    const share = and(
      eq(schema.documentShares.documentId, "doc-1"),
      eq(schema.documentShares.userId, BOB),
    );

    await db.update(schema.documentShares).set({ role: "viewer" }).where(share);
    expect(await m.access.getAccess(BOB, "doc-1")).toBe("viewer");

    await db.delete(schema.documentShares).where(share);
    expect(await m.access.getAccess(BOB, "doc-1")).toBeNull();
  });
});

describe("capabilities", () => {
  const cases: [Role, { edit: boolean; delete: boolean; share: boolean }][] = [
    ["owner", { edit: true, delete: true, share: true }],
    ["editor", { edit: true, delete: false, share: false }],
    ["viewer", { edit: false, delete: false, share: false }],
  ];

  it.each(cases)("%s", (role, expected) => {
    expect(m.access.canEdit(role)).toBe(expected.edit);
    expect(m.access.canDelete(role)).toBe(expected.delete);
    expect(m.access.canShare(role)).toBe(expected.share);
  });
});
