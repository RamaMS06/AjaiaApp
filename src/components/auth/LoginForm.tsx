"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { fetchApi } from "@/lib/fetchApi";
import type { User } from "@/server/db/schema";

type LoginFormProps = {
  users: Pick<User, "id" | "name" | "email" | "color">[];
};

export function LoginForm({ users }: LoginFormProps) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(users[0]?.id ?? "");
  const [requesting, setRequesting] = useState(false);
  // The spinner follows the navigation itself. A plain flag would stay true on this page,
  // which Next keeps mounted in its cache, and show "Signing in…" again after sign-out.
  const [navigating, startNavigation] = useTransition();
  const pending = requesting || navigating;

  async function continueAs(event: React.FormEvent) {
    event.preventDefault();
    setRequesting(true);
    const result = await fetchApi(
      "/api/session",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: selectedId }),
      },
      "Couldn't sign in",
    );
    if (!result.ok) {
      toast.error(result.message);
      setRequesting(false);
      return;
    }
    startNavigation(() => {
      router.push("/documents");
      router.refresh();
    });
    setRequesting(false);
  }

  return (
    <form onSubmit={continueAs} className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm text-muted-foreground">Continue as:</legend>
        {users.map((user) => (
          <label
            key={user.id}
            className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 has-[:checked]:border-primary"
          >
            <input
              type="radio"
              name="user"
              value={user.id}
              checked={selectedId === user.id}
              onChange={() => setSelectedId(user.id)}
            />
            <span
              aria-hidden
              className="size-3 rounded-full"
              style={{ backgroundColor: user.color }}
            />
            <span className="font-medium">{user.name}</span>
            <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
              {user.email}
            </span>
          </label>
        ))}
      </fieldset>
      <Button type="submit" disabled={pending || !selectedId}>
        {pending ? (
          <>
            <Spinner /> Signing in…
          </>
        ) : (
          "Continue"
        )}
      </Button>
    </form>
  );
}
