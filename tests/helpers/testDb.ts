/**
 * Builds an in-memory libSQL database from the real Drizzle schema.
 * Call it before importing anything that imports `@/server/db/client`: the client reads
 * `DATABASE_URL` when first loaded. Each test file gets its own module registry, so its own DB.
 */
export async function setupTestDb() {
  process.env.DATABASE_URL = ":memory:";
  const [{ db }, schema, { pushSQLiteSchema }] = await Promise.all([
    import("@/server/db/client"),
    import("@/server/db/schema"),
    import("drizzle-kit/api"),
  ]);
  const { apply } = await pushSQLiteSchema(schema, db);
  await apply();
  return { db, schema };
}
