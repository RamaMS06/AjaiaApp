import { cn } from "cn";

type BrandProps = {
  /** Show the "Ajaia Docs" wordmark next to the mark. */
  showName?: boolean;
  size?: "sm" | "lg";
  className?: string;
};

// One place for the logo: swap this SVG for the official Ajaia asset when it is available.
export function Brand({ showName = true, size = "sm", className }: BrandProps) {
  const box = size === "lg" ? "size-12 rounded-xl" : "size-7 rounded-lg";
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        viewBox="0 0 32 32"
        role="img"
        aria-label="Ajaia"
        className={cn("shrink-0 bg-primary text-primary-foreground", box)}
      >
        <path
          d="M16 7 8.5 25h3.2l1.6-4.2h5.4l1.6 4.2h3.2L16 7Zm0 6.6 1.9 4.9h-3.8l1.9-4.9Z"
          fill="currentColor"
        />
      </svg>
      {showName && (
        <span className={cn("font-semibold", size === "lg" ? "text-2xl" : "text-base")}>
          Ajaia Docs
        </span>
      )}
    </span>
  );
}
