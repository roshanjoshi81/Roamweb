"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Image, X, Reply } from "lucide-react";

interface ReplyInfo {
  id: string;
  content: string;
  isMe: boolean;
}

interface MessageInputProps {
  onSend: (content: string, replyToId?: string) => void;
  onImageSelect?: (file: File) => void;
  sending: boolean;
  disabled: boolean;
  replyTo: ReplyInfo | null;
  onCancelReply: () => void;
}

export function MessageInput({ onSend, onImageSelect, sending, disabled, replyTo, onCancelReply }: MessageInputProps) {
  const [text, setText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    onSend(text.trim(), replyTo?.id);
    setText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="border-t border-border-default p-4">
      {replyTo && (
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-bg-secondary px-3 py-2 text-sm">
          <Reply className="h-3.5 w-3.5 shrink-0 text-text-tertiary" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-text-tertiary">Replying to {replyTo.isMe ? "yourself" : "them"}</p>
            <p className="truncate text-text-secondary">{replyTo.content}</p>
          </div>
          <button onClick={onCancelReply} className="shrink-0 text-text-tertiary hover:text-text-primary">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex gap-2">
        {onImageSelect && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImageSelect(file);
                e.target.value = "";
              }}
            />
            <Button type="button" variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()} disabled={disabled} aria-label="Attach image">
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image className="h-4 w-4" />
            </Button>
          </>
        )}
        <Input
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className="flex-1"
        />
        <Button type="submit" size="icon" loading={sending} disabled={!text.trim() || disabled}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
