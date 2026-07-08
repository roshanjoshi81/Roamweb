"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays, MapPin, Clock, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useDemo } from "@/hooks/use-demo";
import { generateDemoMatches, getDemoUserById } from "@/lib/demo";
import { EmptyState } from "@/components/ui/empty-states";

export default function UpcomingPage() {
  const [hangouts, setHangouts] = useState<Array<{
    id: string;
    title: string;
    date: string;
    time: string;
    location: string;
    participants: number;
    maxParticipants: number;
    mode: string;
    otherName: string;
    status: string;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const { isDemoMode, currentDemoUser } = useDemo();
  const router = useRouter();

  useEffect(() => {
    async function load() {
      try {
        if (isDemoMode && currentDemoUser) {
          const demoMatches = generateDemoMatches(currentDemoUser.id);
          const upcoming = demoMatches.filter((m) => m.status !== "archived");
          setHangouts(
            upcoming.map((m) => {
              const otherId = m.initiatorId === currentDemoUser.id ? m.recipientId : m.initiatorId;
              const otherUser = getDemoUserById(otherId);
              return {
                id: m.id,
                title: `${m.mode} with ${otherUser?.firstName ?? "Friend"}`,
                date: new Date(m.createdAt).toLocaleDateString(),
                time: "TBD",
                location: "TBD",
                participants: 2,
                maxParticipants: 2,
                mode: m.mode,
                otherName: otherUser?.firstName ?? "Friend",
                status: m.status === "meeting_scheduled" ? "meeting_scheduled" : "matched",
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

        const { data: raw } = await supabase
          .from("matches")
          .select(`
            id, initiator_id, recipient_id, mode, status, created_at,
            messages(content, created_at, sender_id)
          `)
          .in("status", ["matched", "meeting_scheduled"])
          .or(`initiator_id.eq.${profile.id},recipient_id.eq.${profile.id}`);

        if (!raw) { setLoading(false); return; }

        const otherIds = [...new Set(raw.map((m) => m.initiator_id === profile.id ? m.recipient_id : m.initiator_id))];
        const { data: others } = await supabase
          .from("users")
          .select("id, first_name")
          .in("id", otherIds);

        const nameMap = new Map((others ?? []).map((u) => [u.id, u.first_name]));

        setHangouts(
          raw.map((m) => {
            const otherId = m.initiator_id === profile.id ? m.recipient_id : m.initiator_id;
            return {
              id: m.id,
              title: `${m.mode} with ${nameMap.get(otherId) ?? "Friend"}`,
              date: new Date(m.created_at).toLocaleDateString(),
              time: "TBD",
              location: "TBD",
              participants: 2,
              maxParticipants: 2,
              mode: m.mode,
              otherName: nameMap.get(otherId) ?? "Friend",
              status: m.status,
            };
          })
        );
      } catch {
        // empty state
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [isDemoMode, currentDemoUser]);

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Upcoming Hangouts</h1>
        <p className="text-sm text-text-secondary">Your planned meetups</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-lg bg-bg-secondary" />
          ))}
        </div>
      ) : hangouts.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-12 w-12" />}
          title="No upcoming hangouts"
          description="Match with someone and schedule a hangout!"
        />
      ) : (
        <div className="space-y-3">
          {hangouts.map((hangout) => (
            <Card key={hangout.id}>
              <CardContent className="flex items-start gap-4 p-4">
                <Avatar size="md" fallback={hangout.otherName[0]} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-text-primary">{hangout.title}</h3>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" />
                      {hangout.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {hangout.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {hangout.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {hangout.participants}/{hangout.maxParticipants}
                    </span>
                  </div>
                  <div className="mt-2 flex gap-1">
                    <Badge
                      variant={hangout.status === "meeting_scheduled" ? "success" : "default"}
                    >
                      {hangout.status === "meeting_scheduled" ? "Scheduled" : "Matched"}
                    </Badge>
                  </div>
                </div>
                <div className="shrink-0 space-y-2">
                  <Button size="sm" variant="primary" onClick={() => router.push(`/matches/${hangout.id}`)}>Join</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
