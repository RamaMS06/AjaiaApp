import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// drizzle-kit does not read .env itself; the file is optional (CI/Vercel set real env vars).
if (existsSync(".env")) process.loadEnvFile();

export default defineConfig({
  dialect: "turso",
  schema: "./src/server/db/schema.ts",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "file:./local.db",
    authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  },
});
