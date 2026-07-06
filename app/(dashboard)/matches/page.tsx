"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Avatar, OnlineIndicator } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MessageCircle, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useDemo } from "@/hooks/use-demo";
import { usePresence } from "@/hooks/use-presence";
import { generateDemoMatches, getDemoUserById } from "@/lib/demo";
import { EmptyState } from "@/components/ui/empty-states";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  matched: "Matched",
  meeting_scheduled: "Meeting Soon",
  completed: "Completed",
  archived: "Archived",
};

function MatchRow({ match, presenceMap }: { match: { id: string; name: string; trustScore: number; status: string; lastMessage: string | null; unread: boolean; matchedAt: string; otherUserId: string }; presenceMap: Record<string, "online" | "away" | "offline"> }) {
  return (
    <Link
      key={match.id}
      href={`/matches/${match.id}`}
      className="flex items-center gap-4 rounded-lg border border-border-default bg-bg-primary p-4 transition-colors hover:border-border-hover"
    >
      <div className="relative shrink-0">
        <Avatar size="lg" fallback={match.name[0]} />
        {match.unread && (
          <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-brand-500 border-2 border-bg-primary" />
        )}
        <OnlineIndicator status={presenceMap[match.otherUserId] ?? "offline"} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-text-primary">{match.name}</h3>
            <span className="text-xs text-text-tertiary">✦ {match.trustScore}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-text-tertiary">
            <Clock className="h-3 w-3" />
            {match.matchedAt}
          </div>
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          <Badge
            variant={
              match.status === "meeting_scheduled"
                ? "success"
                : match.status === "pending"
                  ? "warning"
                  : "default"
            }
          >
            {STATUS_LABELS[match.status] ?? match.status}
          </Badge>
        </div>
        {match.lastMessage && (
          <p className="mt-1 text-sm text-text-secondary truncate">
            {match.lastMessage}
          </p>
        )}
      </div>
    </Link>
  );
}

export default function MatchesPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [matches, setMatches] = useState<Array<{
    id: string;
    name: string;
    trustScore: number;
    status: string;
    lastMessage: string | null;
    unread: boolean;
    matchedAt: string;
    otherUserId: string;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const { isDemoMode, currentDemoUser } = useDemo();
  const presenceMap = usePresence(currentUserId);

  useEffect(() => {
    async function load() {
      try {
        if (isDemoMode && currentDemoUser) {
          setCurrentUserId(currentDemoUser.id);
          const demoMatches = generateDemoMatches(currentDemoUser.id);
          setMatches(
            demoMatches.map((m) => {
              const msgs = m.messages;
              const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1]?.content ?? null : null;
              const otherId = m.initiatorId === currentDemoUser.id ? m.recipientId : m.initiatorId;
              const otherDemo = getDemoUserById(otherId);
              return {
                id: m.id,
                name: otherDemo?.firstName ?? "Unknown",
                trustScore: otherDemo?.trustScore ?? 0,
                status: m.status,
                lastMessage: lastMsg,
                unread: msgs.some((msg) => msg.senderId !== currentDemoUser.id),
                matchedAt: new Date(m.createdAt).toLocaleDateString(),
                otherUserId: otherId,
              };
            })
          );
          setLoading(false);
          return;
        }

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from("users")
          .select("id")
          .eq("auth_user_id", user.id)
          .single();

        if (!profile) return;
        setCurrentUserId(profile.id);

        const { data: muted } = await supabase
          .from("muted_conversations")
          .select("match_id")
          .eq("user_id", profile.id);
        const mutedIds = new Set((muted ?? []).map((m) => m.match_id));

        const { data: raw } = await supabase
          .from("matches")
          .select(`
            id, initiator_id, recipient_id, status, created_at,
            messages(content, created_at, sender_id)
          `)
          .or(`initiator_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
          .order("created_at", { ascending: false })
          .limit(20);

        if (!raw) { setLoading(false); return; }

        const otherUserIds = raw.map((m) =>
          m.initiator_id === profile.id ? m.recipient_id : m.initiator_id
        );

        const { data: others } = await supabase
          .from("users")
          .select("id, first_name, trust_score")
          .in("id", otherUserIds);

        const userMap = new Map((others ?? []).map((u) => [u.id, u]));

        setMatches(
          raw.filter((m) => !mutedIds.has(m.id)).map((m) => {
            const otherId = m.initiator_id === profile.id ? m.recipient_id : m.initiator_id;
            const other = userMap.get(otherId);
            const msgs = m.messages as Array<{ content: string; sender_id: string }> | undefined;
            const lastMsg = msgs && msgs.length > 0 ? msgs[msgs.length - 1]?.content ?? null : null;
            const hasUnread = msgs?.some((msg) => msg.sender_id !== profile.id) ?? false;

            return {
              id: m.id,
              name: other?.first_name ?? "Unknown",
              trustScore: other?.trust_score ?? 0,
              status: m.status,
              lastMessage: lastMsg,
              unread: hasUnread,
              matchedAt: new Date(m.created_at).toLocaleDateString(),
              otherUserId: otherId,
            };
          })
        );
      } catch {
        // empty state handled below
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [isDemoMode, currentDemoUser]);

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Matches</h1>
        <p className="text-sm text-text-secondary">
          Your connections and conversations
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-lg bg-bg-secondary" />
              ))}
            </div>
          ) : matches.length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="h-12 w-12" />}
              title="No matches yet"
              description="Start by saying hi to someone nearby!"
              action={{ label: "Find People Nearby", href: "/dashboard" }}
            />
          ) : (
            matches.map((match) => <MatchRow key={match.id} match={match} presenceMap={presenceMap} />)
          )}
        </TabsContent>
        
        <TabsContent value="pending" className="space-y-3">
          {matches.filter((m) => m.status === "pending").length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="h-12 w-12" />}
              title="No pending matches"
              description="No one has responded yet. Keep browsing!"
            />
          ) : (
            matches.filter((m) => m.status === "pending").map((match) => (
              <MatchRow key={match.id} match={match} presenceMap={presenceMap} />
            ))
          )}
        </TabsContent>
        
        <TabsContent value="active" className="space-y-3">
          {matches.filter((m) => m.status !== "pending").length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="h-12 w-12" />}
              title="No active conversations"
              description="Start chatting with your matches!"
            />
          ) : (
            matches.filter((m) => m.status !== "pending").map((match) => (
              <MatchRow key={match.id} match={match} presenceMap={presenceMap} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
