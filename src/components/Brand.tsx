import Image from "next/image";
import { cn } from "cn";

type BrandProps = {
  /** Show "Docs" next to the Ajaia wordmark. */
  showName?: boolean;
  size?: "sm" | "lg";
  className?: string;
};

// The wordmark file is light-on-transparent (made for dark backgrounds); inverted on light ones.
export function Brand({ showName = true, size = "sm", className }: BrandProps) {
  const large = size === "lg";
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image
        src="/ajaia-logo.png"
        alt="Ajaia"
        width={1068}
        height={257}
        priority
        className={cn("w-auto invert dark:invert-0", large ? "h-9" : "h-5")}
      />
      {showName && (
        <span
          className={cn("font-semibold text-muted-foreground", large ? "text-2xl" : "text-base")}
        >
          Docs
        </span>
      )}
    </span>
  );
}
