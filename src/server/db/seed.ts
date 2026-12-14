import "server-only";
import { db } from "./client";
import { documentPresence, documentShares, documents, users } from "./schema";

type Node = Record<string, unknown>;

const text = (value: string, marks?: string[]): Node => ({
  type: "text",
  text: value,
  ...(marks ? { marks: marks.map((type) => ({ type })) } : {}),
});
const paragraph = (...content: Node[]): Node => ({ type: "paragraph", content });
const heading = (level: number, value: string): Node => ({
  type: "heading",
  attrs: { level },
  content: [text(value)],
});
const bullets = (...items: string[]): Node => ({
  type: "bulletList",
  content: items.map((item) => ({ type: "listItem", content: [paragraph(text(item))] })),
});
const doc = (...content: Node[]) => JSON.stringify({ type: "doc", content });

const SEED_USERS = [
  { id: "user-alice", email: "alice@ajaia.dev", name: "Alice", color: "#7c3aed" },
  { id: "user-bob", email: "bob@ajaia.dev", name: "Bob", color: "#0891b2" },
  { id: "user-carol", email: "carol@ajaia.dev", name: "Carol", color: "#ea580c" },
  { id: "user-arthur", email: "arthur@ajaia.dev", name: "Arthur", color: "#16a34a" },
  { id: "user-rama", email: "rama@ajaia.dev", name: "Rama", color: "#db2777" },
];

const SEED_DOCUMENTS = [
  {
    id: "doc-q1-planning",
    ownerId: "user-alice",
    title: "Q1 Planning",
    contentJson: doc(
      heading(1, "Q1 Planning"),
      paragraph(text("Goals for this quarter:", ["bold"])),
      bullets("Ship the editor MVP", "Improve onboarding"),
    ),
  },
  {
    id: "doc-private-notes",
    ownerId: "user-alice",
    title: "Private notes",
    contentJson: doc(paragraph(text("Only Alice can see this document.", ["italic"]))),
  },
  {
    id: "doc-product-brief",
    ownerId: "user-bob",
    title: "Product brief",
    contentJson: doc(
      heading(2, "Product brief"),
      paragraph(text("Shared with Alice as an editor.")),
    ),
  },
];

const SEED_SHARES = [
  { documentId: "doc-q1-planning", userId: "user-bob", role: "editor" },
  { documentId: "doc-q1-planning", userId: "user-carol", role: "viewer" },
  { documentId: "doc-q1-planning", userId: "user-arthur", role: "editor" },
  { documentId: "doc-q1-planning", userId: "user-rama", role: "viewer" },
  { documentId: "doc-product-brief", userId: "user-alice", role: "editor" },
] as const;

async function clearAll() {
  // Children first: presence, shares and documents reference users.
  await db.delete(documentPresence);
  await db.delete(documentShares);
  await db.delete(documents);
  await db.delete(users);
}

async function insertSeedData() {
  await db.insert(users).values(SEED_USERS).onConflictDoNothing();
  await db.insert(documents).values(SEED_DOCUMENTS).onConflictDoNothing();
  await db
    .insert(documentShares)
    .values([...SEED_SHARES])
    .onConflictDoNothing();
}

async function main() {
  const reset = process.argv.includes("--reset");
  if (reset) await clearAll();
  await insertSeedData();
  console.log(
    `${reset ? "Reset and seeded" : "Seeded"}: ${SEED_USERS.length} users, ${SEED_DOCUMENTS.length} documents, ${SEED_SHARES.length} shares`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
