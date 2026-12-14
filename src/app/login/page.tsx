import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { db } from "@/server/db/client";
import { users } from "@/server/db/schema";

async function SeededUsers() {
  const rows = await db.select().from(users).orderBy(users.name);
  return <LoginForm users={rows} />;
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
