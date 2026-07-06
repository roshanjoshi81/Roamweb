import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("skeleton rounded-md", className)}
      {...props}
    />
  );
}

function ProfileCardSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border-default p-4">
      <Skeleton className="h-12 w-12 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-32" />
      </div>
      <Skeleton className="h-8 w-20 rounded-md" />
    </div>
  );
}

function ChatSkeleton() {
  return (
    <div className="space-y-4 p-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}>
          <Skeleton className={`h-12 w-48 rounded-lg ${i % 2 === 0 ? "rounded-br-none" : "rounded-bl-none"}`} />
        </div>
      ))}
    </div>
  );
}

export { Skeleton, ProfileCardSkeleton, ChatSkeleton };
