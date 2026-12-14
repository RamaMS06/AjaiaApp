import { UserAvatar } from "@/components/UserAvatar";
import type { Person } from "@/lib/contracts";

type DocumentPeopleProps = {
  owner: Person;
  /** Everyone with the document open right now. */
  activeViewers: Person[];
  currentUserId: string;
};

type Entry = { person: Person; active: boolean; isOwner: boolean };

/** The owner is always listed first, then anyone else who is viewing; a green dot marks who is here now. */
export function DocumentPeople({ owner, activeViewers, currentUserId }: DocumentPeopleProps) {
  const activeIds = new Set(activeViewers.map((person) => person.userId));
  const others = activeViewers.filter((person) => person.userId !== owner.userId);
  const entries: Entry[] = [
    { person: owner, active: activeIds.has(owner.userId), isOwner: true },
    ...others.map((person) => ({ person, active: true, isOwner: false })),
  ];

  return (
    <ul aria-label="People in this document" className="flex items-center -space-x-1">
      {entries.map(({ person, active, isOwner }) => {
        const label = [
          person.userId === currentUserId ? `${person.name} (you)` : person.name,
          isOwner ? "owner" : null,
          active ? "viewing now" : null,
        ]
          .filter(Boolean)
          .join(" · ");
        return (
          <li key={person.userId} title={label} aria-label={label} className="relative">
            <UserAvatar name={person.name} color={person.color} className="ring-2 ring-background" />
            {active && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -bottom-0.5 size-2 rounded-full bg-emerald-500 ring-2 ring-background"
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
