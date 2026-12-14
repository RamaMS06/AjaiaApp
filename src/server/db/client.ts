import "server-only";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set (see .env.example)");

// authToken is only needed for Turso; it is ignored for local `file:` URLs.
const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });

export const db = drizzle(client, { schema });
