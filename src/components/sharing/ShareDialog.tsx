"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ShareList, ShareRole } from "@/lib/contracts";
import { useShareCandidates } from "@/hooks/useShareCandidates";
import { fetchApi } from "@/lib/fetchApi";
import { RoleSelect } from "./RoleSelect";
import { UserSearchInput } from "./UserSearchInput";
import { ShareRow } from "./ShareRow";

type ShareDialogProps = {
  documentId: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const jsonRequest = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export function ShareDialog({ documentId, title, open, onOpenChange }: ShareDialogProps) {
  const router = useRouter();
  const base = `/api/documents/${documentId}/shares`;
  const [list, setList] = useState<ShareList | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ShareRole>("editor");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { candidates, loading: searching } = useShareCandidates({
    documentId,
    query: email,
    enabled: open && searchOpen,
    refreshKey: list?.shares.length ?? 0,
  });

  // Bumped after every change so the list is fetched again.
  const [version, setVersion] = useState(0);

  // Whoever opens the dialog (the editor button or the dashboard menu), it shows fresh data.
  useEffect(() => {
    if (!open) return;
    let stale = false;
    void fetchApi(base, undefined, "Couldn't load who has access").then(async (result) => {
      if (stale) return;
      if (!result.ok) return setError(result.message);
      setError(null);
      setList(await result.response.json());
    });
    return () => {
      stale = true;
    };
  }, [open, base, version]);

  // Runs one mutation, then reloads the list; errors stay inline in the dialog.
  async function mutate(url: string, init: RequestInit, fallback: string): Promise<boolean> {
    setPending(true);
    setError(null);
    const result = await fetchApi(url, init, fallback);
    if (result.ok) setVersion((current) => current + 1);
    else setError(result.message);
    setPending(false);
    return result.ok;
  }

  async function addPerson(event: FormEvent) {
    event.preventDefault();
    const ok = await mutate(
      base,
      jsonRequest("POST", { email, role }),
      "Couldn't share the document",
    );
    if (!ok) return;
    setEmail("");
    toast.success("Document shared");
  }

  function changeRole(userId: string, next: ShareRole) {
    return mutate(
      `${base}/${userId}`,
      jsonRequest("PATCH", { role: next }),
      "Couldn't change the role",
    );
  }

  function removePerson(userId: string) {
    return mutate(`${base}/${userId}`, { method: "DELETE" }, "Couldn't remove access");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share &quot;{title}&quot;</DialogTitle>
          <DialogDescription>Only people you add here can open this document.</DialogDescription>
        </DialogHeader>
        <form onSubmit={addPerson} className="flex gap-2">
          <UserSearchInput
            value={email}
            onChange={setEmail}
            onPick={(person) => setEmail(person.email)}
            suggestions={candidates}
            loading={searching}
            open={searchOpen}
            onOpenChange={setSearchOpen}
          />
          <RoleSelect value={role} onChange={setRole} label="Role for new person" />
          <Button type="submit" disabled={pending || email.trim() === ""}>
            Add
          </Button>
        </form>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {list && (
          <ul className="flex flex-col gap-3" aria-label="People with access">
            <li className="flex items-center gap-2">
              <Avatar size="sm">
                <AvatarFallback style={{ backgroundColor: list.owner.color, color: "white" }}>
                  {list.owner.name.slice(0, 1)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{list.owner.name}</p>
                <p className="truncate text-xs text-muted-foreground">{list.owner.email}</p>
              </div>
              <Badge variant="secondary">Owner</Badge>
            </li>
            {list.shares.map((entry) => (
              <ShareRow
                key={entry.userId}
                entry={entry}
                disabled={pending}
                onChangeRole={(next) => {
                  void changeRole(entry.userId, next).then(() => router.refresh());
                }}
                onRemove={() => {
                  void removePerson(entry.userId).then(() => router.refresh());
                }}
              />
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
