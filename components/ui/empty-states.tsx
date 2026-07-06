import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
  };
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center rounded-lg border border-border-default p-12 text-center", className)}>
      <div className="mb-3 text-text-tertiary">{icon}</div>
      <h3 className="font-semibold text-text-primary mb-1">{title}</h3>
      <p className="mb-4 text-sm text-text-secondary max-w-sm">{description}</p>
      {action && (
        action.href ? (
          <Link href={action.href}>
            <Button variant="primary" size="sm">{action.label}</Button>
          </Link>
        ) : (
          <Button variant="primary" size="sm" onClick={action.onClick}>{action.label}</Button>
        )
      )}
    </div>
  );
}
