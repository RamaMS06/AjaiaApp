import { beforeEach, describe, expect, it } from "vitest";
import { setupTestDb } from "./helpers/testDb";

type Shares = typeof import("@/server/services/shares");
type Access = typeof import("@/server/services/access");
let shares: Shares;
let getAccess: Access["getAccess"];
let reset: () => Promise<void>;

const ALICE = "u-alice"; // owns doc-1
const BOB = "u-bob";
const CAROL = "u-carol";
const DAVE = "u-dave";

// Fresh data per test: sharing tests mutate shares.
beforeEach(async () => {
  if (!shares) {
    const { db, schema } = await setupTestDb();
    shares = await import("@/server/services/shares");
    ({ getAccess } = await import("@/server/services/access"));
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
      await db.insert(schema.documents).values({ id: "doc-1", ownerId: ALICE, title: "Doc" });
    };
  }
  await reset();
});

describe("addShare", () => {
  it("lets the owner share by email, and the user then has that role (AC-11)", async () => {
    const share = await shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "editor" });
    expect(share).toMatchObject({ userId: BOB, role: "editor" });
    expect(await getAccess(BOB, "doc-1")).toBe("editor");
  });

  it("rejects an unknown email, sharing with yourself, and a duplicate (AC-12)", async () => {
    const unknown = shares.addShare(ALICE, "doc-1", { email: "nobody@test.dev", role: "viewer" });
    await expect(unknown).rejects.toThrow("No user found with that email");

    const self = shares.addShare(ALICE, "doc-1", { email: "alice@test.dev", role: "viewer" });
    await expect(self).rejects.toThrow("You already own this document");

    await shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "viewer" });
    const duplicate = shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "editor" });
    await expect(duplicate).rejects.toThrow("already has access");
    expect(await getAccess(BOB, "doc-1")).toBe("viewer"); // nothing changed
  });

  it("turns a concurrent duplicate add into a validation error, not a 500", async () => {
    const add = () => shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "viewer" });
    const results = await Promise.allSettled([add(), add()]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const failed = results.find((r) => r.status === "rejected");
    expect(failed).toMatchObject({ reason: { status: 400 } });
  });

  it("is owner-only: an editor gets 403, a stranger gets 404 (AC-16)", async () => {
    await shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "editor" });
    const attempt = { email: "carol@test.dev", role: "viewer" } as const;

    await expect(shares.addShare(BOB, "doc-1", attempt)).rejects.toMatchObject({ status: 403 });
    await expect(shares.addShare(DAVE, "doc-1", attempt)).rejects.toMatchObject({ status: 404 });
    expect(await getAccess(CAROL, "doc-1")).toBeNull();
  });
});

describe("listShares", () => {
  it("returns the owner and collaborators to the owner only", async () => {
    await shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "editor" });
    const list = await shares.listShares(ALICE, "doc-1");
    expect(list.owner.userId).toBe(ALICE);
    expect(list.shares.map((s) => [s.userId, s.role])).toEqual([[BOB, "editor"]]);

    await expect(shares.listShares(BOB, "doc-1")).rejects.toMatchObject({ status: 403 });
    await expect(shares.listShares(DAVE, "doc-1")).rejects.toMatchObject({ status: 404 });
  });
});

describe("changeShareRole", () => {
  it("changes the role of an existing collaborator", async () => {
    await shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "editor" });
    const updated = await shares.changeShareRole(ALICE, "doc-1", BOB, "viewer");
    expect(updated.role).toBe("viewer");
    expect(await getAccess(BOB, "doc-1")).toBe("viewer");
  });

  it("404s for someone who has no share, and 403s for non-owners", async () => {
    await expect(shares.changeShareRole(ALICE, "doc-1", CAROL, "viewer")).rejects.toMatchObject({
      status: 404,
    });
    await shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "editor" });
    await expect(shares.changeShareRole(BOB, "doc-1", BOB, "editor")).rejects.toMatchObject({
      status: 403,
    });
  });
});

describe("revokeShare", () => {
  it("removes access immediately (AC-15)", async () => {
    await shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "editor" });
    await shares.revokeShare(ALICE, "doc-1", BOB);
    expect(await getAccess(BOB, "doc-1")).toBeNull();
  });

  it("404s when there is nothing to revoke, and is owner-only", async () => {
    await expect(shares.revokeShare(ALICE, "doc-1", CAROL)).rejects.toMatchObject({ status: 404 });
    await shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "editor" });
    await expect(shares.revokeShare(BOB, "doc-1", BOB)).rejects.toMatchObject({ status: 403 });
    expect(await getAccess(BOB, "doc-1")).toBe("editor"); // an editor cannot remove themselves via the API
  });
});

describe("searchShareCandidates", () => {
  const names = (people: { name: string }[]) => people.map((person) => person.name);

  it("lists everyone who can still be added, never the owner or current collaborators", async () => {
    expect(names(await shares.searchShareCandidates(ALICE, "doc-1", ""))).toEqual([
      "bob",
      "carol",
      "dave",
    ]);
    await shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "viewer" });
    expect(names(await shares.searchShareCandidates(ALICE, "doc-1", ""))).toEqual([
      "carol",
      "dave",
    ]);
  });

  it("matches name or email, case-insensitively, as a substring", async () => {
    expect(names(await shares.searchShareCandidates(ALICE, "doc-1", "CAR"))).toEqual(["carol"]);
    expect(names(await shares.searchShareCandidates(ALICE, "doc-1", "ve@test"))).toEqual(["dave"]);
    expect(await shares.searchShareCandidates(ALICE, "doc-1", "nobody")).toEqual([]);
  });

  it("treats % and _ as plain characters, not wildcards", async () => {
    expect(await shares.searchShareCandidates(ALICE, "doc-1", "%")).toEqual([]);
    expect(await shares.searchShareCandidates(ALICE, "doc-1", "_")).toEqual([]);
  });

  it("is owner-only: an editor gets 403, a stranger gets 404 (no user list leaks)", async () => {
    await shares.addShare(ALICE, "doc-1", { email: "bob@test.dev", role: "editor" });
    await expect(shares.searchShareCandidates(BOB, "doc-1", "")).rejects.toMatchObject({
      status: 403,
    });
    await expect(shares.searchShareCandidates(DAVE, "doc-1", "")).rejects.toMatchObject({
      status: 404,
    });
  });
});
