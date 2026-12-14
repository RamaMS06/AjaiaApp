"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { User } from "@/server/db/schema";

type UserMenuProps = {
  user: Pick<User, "name" | "email" | "color">;
};

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter();

  async function signOut() {
    const response = await fetch("/api/session", { method: "DELETE" });
    if (!response.ok) {
      toast.error("Couldn't sign out");
      return;
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-muted">
        <Avatar size="sm">
          <AvatarFallback style={{ backgroundColor: user.color, color: "white" }}>
            {user.name.slice(0, 1)}
          </AvatarFallback>
        </Avatar>
        <span className="font-medium">{user.name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <p className="px-1.5 py-1 text-xs text-muted-foreground">{user.email}</p>
        <DropdownMenuItem onClick={signOut}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
