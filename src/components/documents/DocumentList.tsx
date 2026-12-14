import Link from "next/link";
import type { DocumentSummary, Role } from "@/lib/contracts";
import { Badge } from "@/components/ui/badge";
import { DocumentRowMenu } from "./DocumentRowMenu";

type DocumentListProps = {
  heading: string;
  documents: DocumentSummary[];
  emptyMessage: string;
  /** Request-time clock, passed in so rendering stays pure. */
  now: number;
};

const ROLE_LABEL: Record<Role, string> = { owner: "Owner", editor: "Editor", viewer: "Viewer" };

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

function formatEdited(updatedAt: number, now: number): string {
  const elapsed = updatedAt - now;
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, size] of UNITS) {
    if (Math.abs(elapsed) >= size) return formatter.format(Math.round(elapsed / size), unit);
  }
  return "just now";
}

export function DocumentList({ heading, documents, emptyMessage, now }: DocumentListProps) {
  return (
    <section aria-label={heading} className="flex flex-col gap-2">
      <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {heading}
      </h2>
      {documents.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {documents.map((document) => (
            <li key={document.id} className="flex items-center hover:bg-muted/50">
              <Link
                href={`/documents/${document.id}`}
                className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3"
              >
                <span className="min-w-0 flex-1 truncate font-medium">{document.title}</span>
                <Badge variant={document.role === "owner" ? "secondary" : "outline"}>
                  {ROLE_LABEL[document.role]}
                </Badge>
                {document.role !== "owner" && (
                  <span className="text-sm text-muted-foreground">by {document.ownerName}</span>
                )}
                <span className="w-36 shrink-0 text-right whitespace-nowrap text-sm text-muted-foreground">
                  edited {formatEdited(document.updatedAt, now)}
                </span>
              </Link>
              {document.role === "owner" ? (
                <DocumentRowMenu documentId={document.id} title={document.title} />
              ) : (
                <span className="mr-2 size-8 shrink-0" aria-hidden />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
