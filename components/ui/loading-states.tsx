import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export function PageLoading({ className }: { className?: string }) {
  return (
    <div className={cn("flex min-h-[50vh] items-center justify-center", className)}>
      <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
    </div>
  );
}

export function CardLoading({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-lg border border-border-default bg-bg-primary p-6", className)}>
      <div className="skeleton h-4 w-2/3 rounded" />
      <div className="skeleton mt-3 h-3 w-full rounded" />
      <div className="skeleton mt-2 h-3 w-4/5 rounded" />
      <div className="skeleton mt-4 h-9 w-24 rounded-md" />
    </div>
  );
}

export function ListLoading({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-lg border border-border-default bg-bg-primary p-4">
          <div className="skeleton h-10 w-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="skeleton h-4 w-1/3 rounded" />
            <div className="skeleton h-3 w-2/3 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function InlineLoading({ className }: { className?: string }) {
  return (
    <Loader2 className={cn("h-4 w-4 animate-spin text-brand-500", className)} />
  );
}
