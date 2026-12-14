import { sql } from "drizzle-orm";
import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Empty TipTap document; keeps `content_json` always parseable.
const EMPTY_DOC = JSON.stringify({ type: "doc", content: [{ type: "paragraph" }] });

// Millisecond precision: `updated_at` doubles as the stale-save token (ADR-06).
const timestamp = (name: string) => integer(name, { mode: "timestamp_ms" });

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  color: text("color").notNull(),
});

export const documents = sqliteTable("documents", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => users.id),
  title: text("title").notNull(),
  contentJson: text("content_json").notNull().default(EMPTY_DOC),
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: timestamp("updated_at")
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const documentShares = sqliteTable(
  "document_shares",
  {
    documentId: text("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    role: text("role", { enum: ["viewer", "editor"] }).notNull(),
    createdAt: timestamp("created_at")
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [primaryKey({ columns: [table.documentId, table.userId] })],
);

/** One row per person per document; `last_seen_at` is refreshed by the editor's heartbeat. */
export const documentPresence = sqliteTable(
  "document_presence",
  {
    documentId: text("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    lastSeenAt: timestamp("last_seen_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.documentId, table.userId] })],
);

export type User = typeof users.$inferSelect;
export type DocumentRow = typeof documents.$inferSelect;
export type DocumentShare = typeof documentShares.$inferSelect;
