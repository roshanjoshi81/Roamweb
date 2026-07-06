"use client";

import { useState, useEffect } from "react";
import { Edit3, Trash2, Reply, MoreHorizontal, Check, CheckCheck, Timer } from "lucide-react";
import { ReactionPicker } from "@/components/chat/reaction-picker";

interface MessageBubbleProps {
  id: string;
  content: string;
  createdAt: string;
  isMe: boolean;
  isDeleted: boolean;
  editedAt: string | null;
  readAt: string | null;
  expiresAt: string | null;
  replyTo: { id: string; content: string; senderId: string } | null;
  reactions: Array<{ emoji: string; userIds: string[]; count: number }>;
  myId: string;
  myBubbleClass?: string;
  theirBubbleClass?: string;
  onReply: (messageId: string) => void;
  onEdit: (messageId: string) => void;
  onDelete: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
}

export function MessageBubble({
  id,
  content,
  createdAt,
  isMe,
  isDeleted,
  editedAt,
  readAt,
  expiresAt,
  replyTo,
  reactions,
  myId,
  myBubbleClass = "bg-brand-500 text-white",
  theirBubbleClass = "bg-bg-secondary text-text-primary",
  onReply,
  onEdit,
  onDelete,
  onReact,
}: MessageBubbleProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string | null>(null);

  useEffect(() => {
    if (!expiresAt) return;
    const update = () => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      if (diff <= 0) { setTimeLeft("Expired"); return; }
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(m > 0 ? `${m}m ${s}s` : `${s}s`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  if (isDeleted) {
    return (
      <div className={`flex ${isMe ? "justify-end" : "justify-start"} opacity-50`}>
        <div className="max-w-[75%] rounded-lg px-3 py-2 text-sm italic text-text-tertiary bg-bg-secondary">
          Message deleted
        </div>
      </div>
    );
  }

  return (
    <div className={`group relative flex ${isMe ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[75%] ${isMe ? "order-1" : "order-1"}`}>
        {replyTo && (
          <div className={`mb-1 rounded px-2 py-1 text-xs border-l-2 ${isMe ? "border-white/40 bg-white/10" : "border-text-tertiary bg-bg-secondary"}`}>
            <p className="font-medium text-text-tertiary">Replying to {replyTo.senderId === myId ? "yourself" : "them"}</p>
            <p className="truncate text-text-secondary">{replyTo.content}</p>
          </div>
        )}
        <div
          className={`relative rounded-lg px-3 py-2 text-sm ${
            isMe
              ? `${myBubbleClass} rounded-br-none`
              : `${theirBubbleClass} rounded-bl-none`
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{content}</p>
          <div className={`mt-1 flex items-center justify-end gap-1 ${isMe ? "text-white/70" : "text-text-tertiary"}`}>
            <span className="text-[10px]">
              {new Date(createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
            {editedAt && <span className="text-[10px]">· edited</span>}
            {timeLeft && <span className="flex items-center gap-0.5 text-[10px]"><Timer className="h-2.5 w-2.5" />{timeLeft}</span>}
            {isMe && (
              readAt ? <CheckCheck className="h-3 w-3 text-blue-300" /> : <Check className="h-3 w-3" />
            )}
          </div>
        </div>

        {reactions.length > 0 && (
          <div className={`mt-0.5 flex flex-wrap gap-0.5 ${isMe ? "justify-end" : "justify-start"}`}>
            {reactions.map((r) => (
              <button
                key={r.emoji}
                onClick={() => onReact(id, r.emoji)}
                className={`flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-xs transition-colors ${
                  r.userIds.includes(myId)
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-border-default bg-bg-primary text-text-secondary hover:border-border-hover"
                }`}
              >
                <span>{r.emoji}</span>
                {r.count > 1 && <span>{r.count}</span>}
              </button>
            ))}
          </div>
        )}

        <div className={`absolute top-0 ${isMe ? "left-0 -translate-x-full pl-1" : "right-0 translate-x-full pr-1"} hidden group-hover:flex items-center gap-0.5`}>
          <button onClick={() => onReply(id)} className="p-1 text-text-tertiary hover:text-text-primary transition-colors" title="Reply">
            <Reply className="h-3.5 w-3.5" />
          </button>
          <div className="relative">
            <ReactionPicker
              onReact={(emoji) => { onReact(id, emoji); }}
              open={showReactions}
              onToggle={() => setShowReactions(!showReactions)}
            />
            <button onClick={() => setShowMenu(!showMenu)} className="p-1 text-text-tertiary hover:text-text-primary transition-colors" title="More">
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
            {showMenu && (
              <div className="absolute bottom-full right-0 mb-1 rounded-lg border border-border-default bg-bg-primary p-1 shadow-lg min-w-[120px]">
                {isMe && (
                  <>
                    <button onClick={() => { onEdit(id); setShowMenu(false); }} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs text-text-primary hover:bg-bg-secondary">
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    <button onClick={() => { onDelete(id); setShowMenu(false); }} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs text-error hover:bg-bg-secondary">
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
