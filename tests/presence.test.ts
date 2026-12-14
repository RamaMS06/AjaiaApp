import { beforeEach, describe, expect, it } from "vitest";
import { setupTestDb } from "./helpers/testDb";

type Presence = typeof import("@/server/services/presence");
let presence: Presence;
let reset: () => Promise<void>;
let backdate: (userId: string, msAgo: number) => Promise<void>;

const ALICE = "u-alice"; // owns doc-1
const BOB = "u-bob"; // editor
const CAROL = "u-carol"; // no access

beforeEach(async () => {
  if (!presence) {
    const { db, schema } = await setupTestDb();
    const { eq } = await import("drizzle-orm");
    presence = await import("@/server/services/presence");
    backdate = async (userId, msAgo) => {
      await db
        .update(schema.documentPresence)
        .set({ lastSeenAt: new Date(Date.now() - msAgo) })
        .where(eq(schema.documentPresence.userId, userId));
    };
    reset = async () => {
      await db.delete(schema.documentPresence);
      await db.delete(schema.documentShares);
      await db.delete(schema.documents);
      await db.delete(schema.users);
      await db.insert(schema.users).values(
        [ALICE, BOB, CAROL].map((id) => ({
          id,
          email: `${id.slice(2)}@test.dev`,
          name: id.slice(2),
          color: "#000000",
        })),
      );
      await db.insert(schema.documents).values({ id: "doc-1", ownerId: ALICE, title: "Doc" });
      await db
        .insert(schema.documentShares)
        .values({ documentId: "doc-1", userId: BOB, role: "editor" });
    };
  }
  await reset();
});

describe("presence", () => {
  it("lists everyone who has beaten recently, including the caller", async () => {
    await presence.recordHeartbeat(ALICE, "doc-1");
    const { viewers } = await presence.recordHeartbeat(BOB, "doc-1");
    expect(viewers.map((v) => v.userId).sort()).toEqual([ALICE, BOB]);
  });

  it("repeated heartbeats do not duplicate a person", async () => {
    await presence.recordHeartbeat(BOB, "doc-1");
    const { viewers } = await presence.recordHeartbeat(BOB, "doc-1");
    expect(viewers).toHaveLength(1);
  });

  it("drops people whose last heartbeat is older than the TTL", async () => {
    await presence.recordHeartbeat(ALICE, "doc-1");
    await presence.recordHeartbeat(BOB, "doc-1");
    await backdate(BOB, 60_000);
    const { viewers } = await presence.listActiveViewers(ALICE, "doc-1");
    expect(viewers.map((v) => v.userId)).toEqual([ALICE]);
  });

  it("leaving removes the caller at once", async () => {
    await presence.recordHeartbeat(ALICE, "doc-1");
    await presence.recordHeartbeat(BOB, "doc-1");
    await presence.leaveDocument(BOB, "doc-1");
    const { viewers } = await presence.listActiveViewers(ALICE, "doc-1");
    expect(viewers.map((v) => v.userId)).toEqual([ALICE]);
  });

  it("signing out removes the person from every document", async () => {
    await presence.recordHeartbeat(ALICE, "doc-1");
    await presence.recordHeartbeat(BOB, "doc-1");
    await presence.leaveAllDocuments(BOB);
    const { viewers } = await presence.listActiveViewers(ALICE, "doc-1");
    expect(viewers.map((v) => v.userId)).toEqual([ALICE]);
  });

  it("answers not found without access, and records nothing", async () => {
    await expect(presence.recordHeartbeat(CAROL, "doc-1")).rejects.toThrow("Document not found");
    await expect(presence.listActiveViewers(CAROL, "doc-1")).rejects.toThrow("Document not found");
    const { viewers } = await presence.listActiveViewers(ALICE, "doc-1");
    expect(viewers).toEqual([]);
  });
});
