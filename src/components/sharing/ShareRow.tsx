import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { ShareEntry, ShareRole } from "@/lib/contracts";
import { RoleSelect } from "./RoleSelect";

type ShareRowProps = {
  entry: ShareEntry;
  disabled: boolean;
  onChangeRole: (role: ShareRole) => void;
  onRemove: () => void;
};

export function ShareRow({ entry, disabled, onChangeRole, onRemove }: ShareRowProps) {
  return (
    <li className="flex items-center gap-2">
      <Avatar size="sm">
        <AvatarFallback style={{ backgroundColor: entry.color, color: "white" }}>
          {entry.name.slice(0, 1)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{entry.name}</p>
        <p className="truncate text-xs text-muted-foreground">{entry.email}</p>
      </div>
      <RoleSelect
        value={entry.role}
        label={`Role for ${entry.name}`}
        disabled={disabled}
        onChange={onChangeRole}
      />
      <Button
        variant="ghost"
        size="sm"
        disabled={disabled}
        aria-label={`Remove ${entry.name}`}
        onClick={onRemove}
      >
        Remove
      </Button>
    </li>
  );
}
