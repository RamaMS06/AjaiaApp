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
import { Input } from "@/components/ui/input";
import type { ShareList, ShareRole } from "@/lib/contracts";
import { RoleSelect } from "./RoleSelect";
import { ShareRow } from "./ShareRow";

type ShareDialogProps = {
  documentId: string;
  title: string;
};

async function readError(response: Response, fallback: string): Promise<string> {
  const body = await response.json().catch(() => null);
  return body?.error?.message ?? fallback;
}

export function ShareDialog({ documentId, title }: ShareDialogProps) {
  const router = useRouter();
  const base = `/api/documents/${documentId}/shares`;
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<ShareList | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ShareRole>("editor");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function loadShares() {
    const response = await fetch(base);
    if (!response.ok) {
      setError(await readError(response, "Couldn't load who has access"));
      return;
    }
    setList(await response.json());
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) return;
    setError(null);
    void loadShares();
  }

  // Runs one mutation, then reloads the list; errors stay inline in the dialog.
  async function mutate(request: () => Promise<Response>, fallback: string): Promise<boolean> {
    setPending(true);
    setError(null);
    const response = await request();
    if (!response.ok) setError(await readError(response, fallback));
    else await loadShares();
    setPending(false);
    return response.ok;
  }

  async function addPerson(event: FormEvent) {
    event.preventDefault();
    const ok = await mutate(
      () =>
        fetch(base, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, role }),
        }),
      "Couldn't share the document",
    );
    if (!ok) return;
    setEmail("");
    toast.success("Document shared");
  }

  function changeRole(userId: string, next: ShareRole) {
    return mutate(
      () =>
        fetch(`${base}/${userId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: next }),
        }),
      "Couldn't change the role",
    );
  }

  function removePerson(userId: string) {
    return mutate(() => fetch(`${base}/${userId}`, { method: "DELETE" }), "Couldn't remove access");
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
          <Input
            type="email"
            required
            aria-label="Email address"
            placeholder="bob@ajaia.dev"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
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
