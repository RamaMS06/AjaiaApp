import { UserAvatar } from "@/components/UserAvatar";
import type { Person } from "@/lib/contracts";

type DocumentOwnerProps = {
  owner: Person;
};

/** The owner is always visible in the document header, whoever is looking. */
export function DocumentOwner({ owner }: DocumentOwnerProps) {
  const label = `${owner.name} · owner`;
  return (
    <div title={label} aria-label={label} className="flex items-center gap-2">
      <UserAvatar name={owner.name} color={owner.color} />
      <span className="hidden text-sm text-muted-foreground sm:inline">{owner.name}</span>
    </div>
  );
}
