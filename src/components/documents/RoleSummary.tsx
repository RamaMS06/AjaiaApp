import { Badge } from "@/components/ui/badge";
import type { Role, RoleCounts } from "@/lib/contracts";

type RoleSummaryProps = {
  counts: RoleCounts;
};

const ROLES: { role: Role; label: string }[] = [
  { role: "owner", label: "Owner" },
  { role: "editor", label: "Editor" },
  { role: "viewer", label: "Viewer" },
];

/** What a user can do across documents, e.g. "Owner 2 · Editor 1". Roles are per document. */
export function RoleSummary({ counts }: RoleSummaryProps) {
  const held = ROLES.filter(({ role }) => counts[role] > 0);
  if (held.length === 0) {
    return <span className="text-xs text-muted-foreground">No documents yet</span>;
  }
  return (
    <span className="flex flex-wrap items-center gap-1" aria-label="Roles">
      {held.map(({ role, label }) => (
        <Badge key={role} variant={role === "owner" ? "secondary" : "outline"}>
          {label} {counts[role]}
        </Badge>
      ))}
    </span>
  );
}
