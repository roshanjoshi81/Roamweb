"use client";

import { SmilePlus } from "lucide-react";

const QUICK_EMOJIS = ["❤️", "😂", "🔥", "👍", "😮", "😢", "🎉", "😍", "🙌", "💯"];

interface ReactionPickerProps {
  onReact: (emoji: string) => void;
  open: boolean;
  onToggle: () => void;
}

export function ReactionPicker({ onReact, open, onToggle }: ReactionPickerProps) {
  if (!open) {
    return (
      <button onClick={onToggle} className="p-1 text-text-tertiary hover:text-text-primary transition-colors" title="Add reaction">
        <SmilePlus className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div className="absolute bottom-full left-0 mb-1 flex gap-0.5 rounded-lg border border-border-default bg-bg-primary p-1 shadow-lg">
      {QUICK_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          onClick={() => { onReact(emoji); onToggle(); }}
          className="rounded p-1 text-lg hover:bg-bg-secondary transition-colors"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
