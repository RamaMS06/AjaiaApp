import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Kept free of Next.js and DB imports so it can be unit-tested in isolation.

function sign(userId: string): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set (see .env.example)");
  return createHmac("sha256", secret).update(userId).digest("base64url");
}

/** Cookie value: `<userId>.<signature>`. */
export function signSession(userId: string): string {
  return `${userId}.${sign(userId)}`;
}

/** Returns the user id if the signature is valid, otherwise null. */
export function verifySession(value: string | undefined): string | null {
  if (!value) return null;
  const separator = value.lastIndexOf(".");
  if (separator <= 0) return null;

  const userId = value.slice(0, separator);
  const given = Buffer.from(value.slice(separator + 1));
  const expected = Buffer.from(sign(userId));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return userId;
}
