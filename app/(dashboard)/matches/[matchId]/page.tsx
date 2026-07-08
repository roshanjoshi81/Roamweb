"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, OnlineIndicator } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ChatSkeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { MessageBubble } from "@/components/chat/message-bubble";
import { MessageInput } from "@/components/chat/message-input";
import { getTheme, CHAT_THEMES } from "@/lib/chat-themes";
import { ArrowLeft, Info, Calendar, BellOff, Bell, Search, X, Timer, TimerOff, Palette } from "lucide-react";
import Link from "next/link";
import { MAX_MESSAGES_PRE_MEETUP } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { useDemo } from "@/hooks/use-demo";
import { usePresence } from "@/hooks/use-presence";
import { generateDemoMatches, getDemoUserById } from "@/lib/demo";

interface ChatMessage {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
  reply_to_id: string | null;
  edited_at: string | null;
  is_deleted: boolean;
  message_type: string;
  image_url: string | null;
  voice_url: string | null;
  read_at: string | null;
  expires_at: string | null;
}

interface MessageReaction {
  emoji: string;
  user_id: string;
}

interface ReplyInfo {
  id: string;
  content: string;
  isMe: boolean;
}

function groupByDate(messages: ChatMessage[]): Map<string, ChatMessage[]> {
  const groups = new Map<string, ChatMessage[]>();
  for (const msg of messages) {
    const date = new Date(msg.created_at).toLocaleDateString();
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date)!.push(msg);
  }
  return groups;
}

function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}

export default function ChatPage() {
  const params = useParams();
  const matchId = params.matchId as string;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reactions, setReactions] = useState<Record<string, MessageReaction[]>>({});
  const [otherUser, setOtherUser] = useState<{ firstName: string; trustScore: number; id: string; isOnline: boolean } | null>(null);
  const [myId, setMyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [botTyping, setBotTyping] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [muteLoading, setMuteLoading] = useState(false);
  const [vanishMode, setVanishMode] = useState(false);
  const [vanishTimer, setVanishTimer] = useState("1 hour");
  const [vanishMenuOpen, setVanishMenuOpen] = useState(false);
  const [chatTheme, setChatTheme] = useState("default");
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [replyTo, setReplyTo] = useState<ReplyInfo | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchIndex, setSearchIndex] = useState(0);

  // Derived: search results computed from query + messages
  const searchResults = useMemo(() => {
    if (!searchQuery || messages.length === 0) return new Set<number>();
    const indices = new Set<number>();
    messages.forEach((msg, i) => {
      if (!msg.is_deleted && msg.content.toLowerCase().includes(searchQuery.toLowerCase())) {
        indices.add(i);
      }
    });
    return indices;
  }, [searchQuery, messages]);
  const { isDemoMode, currentDemoUser } = useDemo();
  const presenceMap = usePresence(myId);
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const replyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const messageLimit = MAX_MESSAGES_PRE_MEETUP;
  const messagesUsed = messages.filter((m) => !m.is_deleted).length;
  const messagesRemaining = messageLimit - messagesUsed;

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, botTyping, scrollToBottom]);

  useEffect(() => {
    async function load() {
      try {
        if (isDemoMode && currentDemoUser) {
          const demoMatch = generateDemoMatches(currentDemoUser.id).find((m) => m.id === matchId);
          if (demoMatch) {
            const otherId = demoMatch.initiatorId === currentDemoUser.id ? demoMatch.recipientId : demoMatch.initiatorId;
            const otherDemo = getDemoUserById(otherId);
            if (otherDemo) {
              setOtherUser({ firstName: otherDemo.firstName, trustScore: otherDemo.trustScore, id: otherDemo.id, isOnline: otherDemo.isOnline });
            }
            setMyId(currentDemoUser.id);
            setMessages(demoMatch.messages.map((m) => ({
              id: m.id,
              sender_id: m.senderId,
              content: m.content,
              created_at: m.createdAt,
              reply_to_id: null,
              edited_at: null,
              is_deleted: false,
              message_type: "text",
              image_url: null,
              voice_url: null,
              read_at: null,
              expires_at: null,
            })));
          }
          setLoading(false);
          return;
        }

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: me } = await supabase.from("users").select("id").eq("auth_user_id", user.id).single();
        if (!me) return;
        setMyId(me.id);

        const { data: match } = await supabase.from("matches").select("id, initiator_id, recipient_id, vanish_mode, vanish_timer, chat_theme").eq("id", matchId).single();
        if (!match) return;
        if (match.initiator_id !== me.id && match.recipient_id !== me.id) return;
        setVanishMode(match.vanish_mode ?? false);
        if (match.vanish_timer) setVanishTimer(match.vanish_timer);
        if (match.chat_theme) setChatTheme(match.chat_theme);

        const otherId = match.initiator_id === me.id ? match.recipient_id : match.initiator_id;
        const { data: other } = await supabase.from("users").select("id, first_name, trust_score, is_online").eq("id", otherId).single();
        if (other) setOtherUser({ firstName: other.first_name, trustScore: other.trust_score, id: other.id, isOnline: other.is_online });

        const { data: msgs } = await supabase.from("messages").select("*").eq("match_id", matchId).order("created_at", { ascending: true }).limit(100);
        setMessages((msgs ?? []) as ChatMessage[]);

        const { data: reacts } = await supabase.from("message_reactions").select("message_id, emoji, user_id").in("message_id", (msgs ?? []).map((m) => m.id));
        if (reacts) {
          const grouped: Record<string, MessageReaction[]> = {};
          for (const r of reacts) {
            if (!r.emoji || !r.user_id || !r.message_id) continue;
            let arr = grouped[r.message_id];
            if (!arr) { arr = []; grouped[r.message_id] = arr; }
            arr.push({ emoji: r.emoji, user_id: r.user_id });
          }
          setReactions(grouped);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [matchId, isDemoMode, currentDemoUser]);

  useEffect(() => {
    return () => { if (replyTimeoutRef.current) clearTimeout(replyTimeoutRef.current); };
  }, []);

  useEffect(() => {
    async function checkMuted() {
      if (!myId || isDemoMode) return;
      try {
        const supabase = createClient();
        const { data } = await supabase.from("muted_conversations").select("id").eq("user_id", myId).eq("match_id", matchId).maybeSingle();
        setIsMuted(!!data);
      } catch { /* ignore */ }
    }
    if (myId) checkMuted();
  }, [myId, matchId, isDemoMode]);

  const scrollToSearchResult = (index: number) => {
    const container = searchContainerRef.current;
    if (!container) return;
    const el = container.querySelector(`[data-msg-index="${index}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const toggleVanishMode = async (enabled: boolean, timer?: string) => {
    const t = timer ?? vanishTimer;
    if (isDemoMode) {
      setVanishMode(enabled);
      if (timer) setVanishTimer(timer);
      setVanishMenuOpen(false);
      toast(enabled ? `Vanish mode on (${t})` : "Vanish mode off", "success");
      return;
    }
    try {
      const res = await fetch(`/api/matches/${matchId}/vanish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled, timer: t }),
      });
      if (!res.ok) throw new Error();
      setVanishMode(enabled);
      if (timer) setVanishTimer(timer);
      setVanishMenuOpen(false);
      toast(enabled ? `Vanish mode on (${t})` : "Vanish mode off", "success");
    } catch {
      toast("Failed to update vanish mode", "error");
    }
  };

  const changeTheme = async (themeId: string) => {
    if (isDemoMode) { setChatTheme(themeId); setThemeMenuOpen(false); toast(`Theme: ${getTheme(themeId).name}`, "success"); return; }
    try {
      const res = await fetch(`/api/matches/${matchId}/theme`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: themeId }),
      });
      if (!res.ok) throw new Error();
      setChatTheme(themeId);
      setThemeMenuOpen(false);
      toast(`Theme: ${getTheme(themeId).name}`, "success");
    } catch { toast("Failed to change theme", "error"); }
  };

  const toggleMute = async () => {
    setMuteLoading(true);
    try {
      if (isDemoMode) {
        setIsMuted(!isMuted);
        toast(isMuted ? "Conversation unmuted" : "Conversation muted", "success");
        setMuteLoading(false);
        return;
      }
      const res = await fetch(`/api/matches/${matchId}/mute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ muted: !isMuted }),
      });
      if (!res.ok) throw new Error();
      setIsMuted(!isMuted);
      toast(isMuted ? "Conversation unmuted" : "Conversation muted", "success");
    } catch {
      toast("Failed to update mute status", "error");
    } finally {
      setMuteLoading(false);
    }
  };

  const triggerBotReply = async (userMessage: string) => {
    if (!isDemoMode || !myId || !otherUser) return;
    setBotTyping(true);
    try {
      const res = await fetch("/api/demo/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId, senderId: myId, content: userMessage }),
      });
      if (!res.ok) { setBotTyping(false); return; }
      const data = await res.json();
      const { reply, delay } = data as { reply: string; delay: number };
      replyTimeoutRef.current = setTimeout(() => {
        setBotTyping(false);
        setMessages((prev) => [...prev, {
          id: `demo-msg-${matchId}-${Date.now()}`,
          sender_id: otherUser.id,
          content: reply,
          created_at: new Date().toISOString(),
          reply_to_id: null,
          edited_at: null,
          is_deleted: false,
          message_type: "text",
          image_url: null,
          voice_url: null,
          read_at: null,
          expires_at: null,
        }]);
      }, Math.max(delay, 800));
    } catch { setBotTyping(false); }
  };

  const getExpiresAt = () => {
    if (!vanishMode) return null;
    const match = vanishTimer.match(/^(\d+)\s+(minute|hour|day)s?$/);
    if (!match || !match[1] || !match[2]) return new Date(Date.now() + 3600000).toISOString();
    const n = parseInt(match[1]);
    const unit = match[2];
    const ms = unit === "minute" ? n * 60000 : unit === "hour" ? n * 3600000 : n * 86400000;
    return new Date(Date.now() + ms).toISOString();
  };

  const handleSuggestMeetup = async () => {
    if (isDemoMode) {
      toast("Meetup suggested! (Demo mode)", "success");
      return;
    }
    try {
      const { suggestMeetup } = await import("@/actions/matches");
      await suggestMeetup(matchId);
      toast("Meetup suggested! You can now chat freely.", "success");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to suggest meetup", "error");
    }
  };

  const handleSend = async (content: string, replyToId?: string) => {
    if (!myId) return;

    if (isDemoMode) {
      setMessages((prev) => [...prev, {
        id: `demo-msg-${matchId}-${Date.now()}`,
        sender_id: myId,
        content,
        created_at: new Date().toISOString(),
        reply_to_id: replyToId ?? null,
        edited_at: null,
        is_deleted: false,
        message_type: "text",
        image_url: null,
        voice_url: null,
        read_at: null,
        expires_at: getExpiresAt(),
      }]);
      setReplyTo(null);
      triggerBotReply(content);
      return;
    }

    setSending(true);
    try {
      const { sendMessage } = await import("@/actions/chat");
      const msg = await sendMessage(matchId, content, replyToId);
      if (msg) {
        setMessages((prev) => [...prev, { ...msg as unknown as ChatMessage, expires_at: getExpiresAt() }]);
      }
      setReplyTo(null);
    } catch { /* ignore */ } finally { setSending(false); }
  };

  // Filter expired messages every 30 seconds
  useEffect(() => {
    if (!vanishMode) return;
    const interval = setInterval(() => {
      const now = Date.now();
      setMessages((prev) => prev.filter((m) => !m.expires_at || new Date(m.expires_at).getTime() > now));
    }, 30000);
    return () => clearInterval(interval);
  }, [vanishMode]);

  const handleReact = async (messageId: string, emoji: string) => {
    if (isDemoMode) {
      setReactions((prev) => {
        const existing = prev[messageId] ?? [];
        const idx = existing.findIndex((r) => r.emoji === emoji && r.user_id === myId);
        if (idx >= 0) {
          return { ...prev, [messageId]: existing.filter((_, i) => i !== idx) };
        }
        return { ...prev, [messageId]: [...existing, { emoji, user_id: myId ?? "" }] };
      });
      return;
    }
    try {
      const res = await fetch(`/api/messages/${messageId}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emoji }),
      });
      if (res.ok) {
        const data = await res.json();
        setReactions((prev) => {
          const existing = prev[messageId] ?? [];
          if (data.reacted) {
            return { ...prev, [messageId]: [...existing, { emoji, user_id: myId ?? "" }] };
          }
          return { ...prev, [messageId]: existing.filter((r) => !(r.emoji === emoji && r.user_id === myId)) };
        });
      }
    } catch { /* ignore */ }
  };

  const handleEditSubmit = async () => {
    if (!editingId || !editText.trim()) return;
    if (isDemoMode) {
      setMessages((prev) => prev.map((m) => m.id === editingId ? { ...m, content: editText.trim(), edited_at: new Date().toISOString() } : m));
      setEditingId(null);
      setEditText("");
      return;
    }
    try {
      const { editMessage } = await import("@/actions/chat");
      await editMessage(editingId, editText.trim());
      setMessages((prev) => prev.map((m) => m.id === editingId ? { ...m, content: editText.trim(), edited_at: new Date().toISOString() } : m));
      setEditingId(null);
      setEditText("");
      toast("Message edited", "success");
    } catch { toast("Failed to edit message", "error"); }
  };

  const handleDelete = async (messageId: string) => {
    if (isDemoMode) {
      setMessages((prev) => prev.map((m) => m.id === messageId ? { ...m, is_deleted: true, content: "" } : m));
      return;
    }
    try {
      const { deleteMessage } = await import("@/actions/chat");
      await deleteMessage(messageId);
      setMessages((prev) => prev.map((m) => m.id === messageId ? { ...m, is_deleted: true, content: "" } : m));
      toast("Message deleted", "success");
    } catch { toast("Failed to delete message", "error"); }
  };

  const getReactionsForMessage = (msgId: string) => {
    const msgReactions = reactions[msgId] ?? [];
    const grouped: Record<string, { emoji: string; userIds: string[]; count: number }> = {};
    for (const r of msgReactions) {
      if (!r.emoji || !r.user_id) continue;
      let entry = grouped[r.emoji];
      if (!entry) {
        entry = { emoji: r.emoji, userIds: [], count: 0 };
        grouped[r.emoji] = entry;
      }
      entry.userIds.push(r.user_id);
      entry.count++;
    }
    return Object.values(grouped);
  };

  const getReplyContent = (replyToId: string | null): { id: string; content: string; senderId: string } | null => {
    if (!replyToId) return null;
    const msg = messages.find((m) => m.id === replyToId);
    if (!msg || msg.is_deleted) return null;
    return { id: msg.id, content: msg.content, senderId: msg.sender_id };
  };

  const curTheme = getTheme(chatTheme);
  const messageGroups = groupByDate(messages);
  const dates = Array.from(messageGroups.keys());

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-4xl flex-col md:h-screen">
      <div className="flex items-center gap-3 border-b border-border-default px-4 py-3">
        <Link href="/matches" className="md:hidden">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
        </Link>
        <div className="relative shrink-0">
          <Avatar size="md" fallback={otherUser?.firstName?.[0] ?? "?"} />
          {otherUser?.id && <OnlineIndicator status={presenceMap[otherUser.id] ?? "offline"} />}
        </div>
        <div className="flex-1">
          <h2 className="flex items-center gap-2 font-semibold text-text-primary">
            {otherUser?.firstName ?? "Loading..."}, ✦ {otherUser?.trustScore ?? ""}
          </h2>
          <p className="flex items-center gap-1 text-xs text-text-secondary">
            {otherUser?.id && presenceMap[otherUser.id] === "online" ? (
              <><span className="inline-block h-1.5 w-1.5 rounded-full bg-success" /> Online</>
            ) : otherUser?.id && presenceMap[otherUser.id] === "away" ? (
              <><span className="inline-block h-1.5 w-1.5 rounded-full bg-yellow-400" /> Away</>
            ) : "Match"}
          </p>
        </div>
        <div className="relative">
          <Button variant="ghost" size="icon" onClick={() => setVanishMenuOpen(!vanishMenuOpen)} title={vanishMode ? `Vanish mode: ${vanishTimer}` : "Vanish mode off"}>
            {vanishMode ? <Timer className="h-5 w-5 text-warning" /> : <TimerOff className="h-5 w-5 text-text-tertiary" />}
          </Button>
          {vanishMenuOpen && (
            <div className="absolute right-0 mt-1 min-w-[160px] rounded-lg border border-border-default bg-bg-primary p-2 shadow-lg z-50">
              <p className="text-xs font-medium text-text-secondary mb-2 px-2">Disappearing messages</p>
              <button onClick={() => toggleVanishMode(!vanishMode)} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm text-text-primary hover:bg-bg-secondary">
                {vanishMode ? "⏸️ Turn off" : "▶️ Turn on"}
              </button>
              {vanishMode && ["5 minutes", "30 minutes", "1 hour", "6 hours", "24 hours"].map((t) => (
                <button key={t} onClick={() => toggleVanishMode(true, t)} className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-bg-secondary ${vanishTimer === t ? "text-brand-500" : "text-text-primary"}`}>
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="relative">
          <Button variant="ghost" size="icon" onClick={() => setThemeMenuOpen(!themeMenuOpen)} title="Chat theme">
            <Palette className="h-5 w-5" />
          </Button>
          {themeMenuOpen && (
            <div className="absolute right-0 mt-1 min-w-[160px] rounded-lg border border-border-default bg-bg-primary p-2 shadow-lg z-50">
              <p className="text-xs font-medium text-text-secondary mb-2 px-2">Chat Theme</p>
              {CHAT_THEMES.map((t) => (
                <button key={t.id} onClick={() => changeTheme(t.id)} className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-bg-secondary ${chatTheme === t.id ? "text-brand-500" : "text-text-primary"}`}>
                  {t.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <Button variant="ghost" size="icon" onClick={() => setShowSearch(!showSearch)} title="Search">
          <Search className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleMute} loading={muteLoading} title={isMuted ? "Unmute" : "Mute"}>
          {isMuted ? <BellOff className="h-5 w-5 text-text-tertiary" /> : <Bell className="h-5 w-5" />}
        </Button>
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/nearby/${otherUser?.id ?? "#"}`}>
            <Info className="h-5 w-5" />
          </Link>
        </Button>
      </div>

      {showSearch && (
        <div className="border-b border-border-default bg-bg-secondary px-4 py-2">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setSearchIndex(0); }}
              className="flex-1"
              autoFocus
            />
            {searchResults.size > 0 && (
              <div className="flex items-center gap-1 text-xs text-text-secondary whitespace-nowrap">
                <button onClick={() => { const idx = Math.max(0, searchIndex - 1); setSearchIndex(idx); scrollToSearchResult(idx); }} className="p-1 hover:text-text-primary">▲</button>
                <span>{searchIndex + 1} of {searchResults.size}</span>
                <button onClick={() => { const idx = Math.min(searchResults.size - 1, searchIndex + 1); setSearchIndex(idx); scrollToSearchResult(idx); }} className="p-1 hover:text-text-primary">▼</button>
              </div>
            )}
            <Button variant="ghost" size="icon" onClick={() => setShowSearch(false)}><X className="h-4 w-4" /></Button>
          </div>
        </div>
      )}

      <div className="border-b border-border-default bg-bg-secondary px-4 py-2 text-center text-xs text-text-secondary">
        {messagesRemaining > 0 ? `${messagesRemaining} messages remaining before meetup` : "Suggest a meetup to unlock more messages!"}
      </div>

      {isMuted && (
        <div className="border-b border-border-default bg-warning/10 px-4 py-2 text-center text-xs text-warning">
          <BellOff className="mr-1 inline-block h-3 w-3" /> You muted this conversation.
        </div>
      )}

      <div ref={searchContainerRef} className={`flex-1 overflow-y-auto p-4 space-y-3 ${curTheme.background}`}>
        {loading ? (
          <ChatSkeleton />
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-text-secondary">No messages yet. Say hi!</div>
        ) : (
          dates.map((date) => (
            <div key={date}>
              <div className="flex justify-center mb-3">
                <span className="rounded-full bg-bg-secondary px-3 py-1 text-[11px] text-text-tertiary">{formatDateLabel(date)}</span>
              </div>
              {messageGroups.get(date)!.map((msg) => {
                const globalIdx = messages.indexOf(msg);
                const isMe = msg.sender_id === myId;
                if (editingId === msg.id) {
                  return (
                    <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`} data-msg-index={globalIdx}>
                      <div className="max-w-[75%] flex gap-2">
                        <Input value={editText} onChange={(e) => setEditText(e.target.value)} className="flex-1" autoFocus />
                        <Button size="sm" onClick={handleEditSubmit}>Save</Button>
                        <Button size="sm" variant="outline" onClick={() => { setEditingId(null); setEditText(""); }}>Cancel</Button>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={msg.id} data-msg-index={globalIdx} className={searchResults.has(globalIdx) && searchQuery ? "rounded-lg ring-2 ring-brand-500/30" : ""}>
                    <MessageBubble
                      id={msg.id}
                      content={msg.content}
                      createdAt={msg.created_at}
                      isMe={isMe}
                      isDeleted={msg.is_deleted}
                      editedAt={msg.edited_at}
                      readAt={msg.read_at}
                      expiresAt={msg.expires_at}
                      myBubbleClass={curTheme.myBubble}
                      theirBubbleClass={curTheme.theirBubble}
                      replyTo={getReplyContent(msg.reply_to_id)}
                      reactions={getReactionsForMessage(msg.id)}
                      myId={myId ?? ""}
                      onReply={(id) => {
                        const m = messages.find((x) => x.id === id);
                        if (m) setReplyTo({ id: m.id, content: m.content, isMe: m.sender_id === myId });
                      }}
                      onEdit={(id) => {
                        const m = messages.find((x) => x.id === id);
                        if (m) { setEditingId(id); setEditText(m.content); }
                      }}
                      onDelete={handleDelete}
                      onReact={handleReact}
                    />
                  </div>
                );
              })}
            </div>
          ))
        )}
        {botTyping && (
          <div className="flex justify-start">
            <div className="max-w-[75%] rounded-lg rounded-bl-none bg-bg-secondary px-4 py-3">
              <div className="flex gap-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-text-tertiary [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-text-tertiary [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-text-tertiary [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {messagesRemaining <= 5 && messagesRemaining > 0 && (
        <div className="border-t border-border-default px-4 py-2">
          <Button variant="outline" size="sm" className="w-full" onClick={handleSuggestMeetup}>
            <Calendar className="mr-2 h-4 w-4" /> Suggest a Meetup
          </Button>
        </div>
      )}

      <MessageInput
        onSend={handleSend}
        sending={sending}
        disabled={messagesRemaining === 0 || botTyping}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
      />
    </div>
  );
}
