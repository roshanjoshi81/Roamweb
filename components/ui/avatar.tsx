import { forwardRef, type HTMLAttributes } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  fallback?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizeMap = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-lg",
};

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt = "", fallback, size = "md", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative inline-flex items-center justify-center rounded-full bg-bg-tertiary overflow-hidden",
          sizeMap[size],
          className
        )}
        {...props}
      >
        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100px, 80px"
          />
        ) : (
          <span className="font-medium text-text-secondary">
            {fallback || "?"}
          </span>
        )}
      </div>
    );
  }
);
Avatar.displayName = "Avatar";

type PresenceStatus = "online" | "away" | "offline";

const statusConfig = {
  online: {
    bg: "bg-success",
    pulse: "after:absolute after:inset-0 after:rounded-full after:bg-success after:animate-ping after:opacity-75",
  },
  away: {
    bg: "bg-yellow-400",
    pulse: "",
  },
  offline: {
    bg: "bg-gray-400",
    pulse: "",
  },
};

const OnlineIndicator = ({ status = "online", className }: { status?: PresenceStatus; className?: string }) => {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg-primary",
        config.bg,
        config.pulse,
        className
      )}
    />
  );
};

export { Avatar, OnlineIndicator };
