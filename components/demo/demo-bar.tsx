"use client";

import { DEMO_USERS } from "@/lib/demo";

interface DemoBarProps {
  currentUserId: string | null;
  onSwitchUser: (userId: string) => void;
}

export function DemoBar({ currentUserId, onSwitchUser }: DemoBarProps) {

  return (
    <div className="sticky top-0 z-50 flex h-10 items-center gap-3 border-b border-yellow-500/30 bg-yellow-500/10 px-4 text-sm backdrop-blur-sm">
      <span className="rounded bg-yellow-500 px-2 py-0.5 text-xs font-bold text-black">
        DEMO
      </span>
      <span className="text-yellow-300">Switch user:</span>
      <div className="flex gap-1">
        {DEMO_USERS.map((u) => (
          <button
            key={u.id}
            type="button"
            onClick={() => onSwitchUser(u.id)}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
              u.id === currentUserId
                ? "bg-yellow-500 text-black"
                : "bg-yellow-500/20 text-yellow-200 hover:bg-yellow-500/30"
            }`}
          >
            {u.firstName}
          </button>
        ))}
      </div>
    </div>
  );
}
