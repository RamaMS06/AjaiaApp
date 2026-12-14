import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type UserAvatarProps = {
  name: string;
  color: string;
  size?: "default" | "sm" | "lg";
  className?: string;
};

/** A person's initial on their own color; the one avatar look used across the app. */
export function UserAvatar({ name, color, size = "sm", className }: UserAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      <AvatarFallback style={{ backgroundColor: color, color: "white" }}>
        {name.slice(0, 1)}
      </AvatarFallback>
    </Avatar>
  );
}
