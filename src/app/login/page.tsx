import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db/client";
import { users } from "@/server/db/schema";
import { getRoleCounts } from "@/server/services/documents";

async function SeededUsers() {
  // Already signed in: go to the dashboard. Switching user means signing out first.
  if (await getCurrentUser()) redirect("/documents");
  const rows = await db.select().from(users).orderBy(users.name);
  const withRoles = await Promise.all(
    rows.map(async (user) => ({ ...user, roles: await getRoleCounts(user.id) })),
  );
  return <LoginForm users={withRoles} />;
}

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <div className="text-center">
        <h1 className="text-2xl font-semibold">Ajaia Docs</h1>
        <p className="text-sm text-muted-foreground">Demo app · no password required</p>
      </div>
      <Suspense fallback={<p className="text-center text-sm text-muted-foreground">Loading…</p>}>
        <SeededUsers />
      </Suspense>
    </main>
  );
}
