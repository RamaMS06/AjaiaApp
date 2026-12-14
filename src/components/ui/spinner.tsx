import { Loader2Icon } from "lucide-react";
import { cn } from "cn";

type SpinnerProps = {
  className?: string;
};

/** Decorative: put the status text next to it, or give the parent `role="status"`. */
export function Spinner({ className }: SpinnerProps) {
  return <Loader2Icon aria-hidden className={cn("size-4 animate-spin", className)} />;
}
