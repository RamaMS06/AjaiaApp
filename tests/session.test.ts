import { beforeEach, describe, expect, it } from "vitest";
import { signSession, verifySession } from "@/server/auth/token";

describe("session token", () => {
  beforeEach(() => {
    process.env.SESSION_SECRET = "test-secret";
  });

  it("round-trips a signed user id", () => {
    expect(verifySession(signSession("user-alice"))).toBe("user-alice");
  });

  it("rejects a tampered user id", () => {
    const signature = signSession("user-alice").split(".")[1];
    expect(verifySession(`user-bob.${signature}`)).toBeNull();
  });

  it("rejects a token signed with another secret", () => {
    const token = signSession("user-alice");
    process.env.SESSION_SECRET = "other-secret";
    expect(verifySession(token)).toBeNull();
  });

  it("rejects missing or malformed values", () => {
    expect(verifySession(undefined)).toBeNull();
    expect(verifySession("")).toBeNull();
    expect(verifySession("no-signature")).toBeNull();
    expect(verifySession("user-alice.")).toBeNull();
  });
});
