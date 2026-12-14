"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { ShareCandidate } from "@/lib/contracts";

type UserSearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  /** Called when a suggestion is chosen. */
  onPick: (person: ShareCandidate) => void;
  suggestions: ShareCandidate[];
  loading: boolean;
  /** Reports focus so the parent knows when to search. */
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

/** Email field with a suggestions list (ARIA combobox). Typing a full email still works. */
export function UserSearchInput({
  value,
  onChange,
  onPick,
  suggestions,
  loading,
  onOpenChange,
  open,
}: UserSearchInputProps) {
  const listId = useId();
  const [active, setActive] = useState(0);
  const showList = open && (suggestions.length > 0 || loading);
  const activeIndex = Math.min(active, Math.max(suggestions.length - 1, 0));

  function pick(person: ShareCandidate) {
    onPick(person);
    onOpenChange(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && showList) {
      // Close the list only; a second Escape closes the dialog.
      event.preventDefault();
      event.stopPropagation();
      onOpenChange(false);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      onOpenChange(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((activeIndex + step + suggestions.length) % Math.max(suggestions.length, 1));
    } else if (event.key === "Enter" && showList && suggestions[activeIndex]) {
      event.preventDefault();
      pick(suggestions[activeIndex]);
    }
  }

  return (
    <div className="relative flex-1">
      <Input
        type="email"
        required
        role="combobox"
        aria-label="Email address"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          showList && suggestions[activeIndex] ? `${listId}-${activeIndex}` : undefined
        }
        autoComplete="off"
        placeholder="Search by name or email"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setActive(0);
          onOpenChange(true);
        }}
        onFocus={() => onOpenChange(true)}
        onBlur={() => onOpenChange(false)}
        onKeyDown={handleKeyDown}
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Matching people"
          className="absolute top-full z-10 mt-1 w-full overflow-hidden rounded-lg bg-popover p-1 shadow-md ring-1 ring-foreground/10"
        >
          {suggestions.length === 0 && (
            <li className="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground">
              <Spinner /> Searching…
            </li>
          )}
          {suggestions.map((person, index) => (
            <li
              key={person.userId}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              // mousedown (not click) so the input keeps focus and blur does not close the list first
              onMouseDown={(event) => {
                event.preventDefault();
                pick(person);
              }}
              onMouseEnter={() => setActive(index)}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 aria-selected:bg-accent"
            >
              <Avatar size="sm">
                <AvatarFallback style={{ backgroundColor: person.color, color: "white" }}>
                  {person.name.slice(0, 1)}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{person.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{person.email}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
