"use client";

import { Share2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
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
  DialogTrigger,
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
};

const jsonRequest = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export function ShareDialog({ documentId, title }: ShareDialogProps) {
  const router = useRouter();
  const base = `/api/documents/${documentId}/shares`;
  const [open, setOpen] = useState(false);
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

  async function loadShares() {
    const result = await fetchApi(base, undefined, "Couldn't load who has access");
    if (!result.ok) return setError(result.message);
    setList(await result.response.json());
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) return;
    setError(null);
    void loadShares();
  }

  // Runs one mutation, then reloads the list; errors stay inline in the dialog.
  async function mutate(url: string, init: RequestInit, fallback: string): Promise<boolean> {
    setPending(true);
    setError(null);
    const result = await fetchApi(url, init, fallback);
    if (result.ok) await loadShares();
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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" />}>
        <Share2Icon data-icon="inline-start" />
        Share
      </DialogTrigger>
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
