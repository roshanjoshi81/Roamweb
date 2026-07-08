"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, OnlineIndicator } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ProfileCardSkeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Eye, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import type { UserPublic } from "@/types";
import { useDemo } from "@/hooks/use-demo";
import { usePresence } from "@/hooks/use-presence";
import { getOtherDemoUsers } from "@/lib/demo";
import { useToast } from "@/components/ui/toast";

const ALL_TAGS = ["All", "Coffee Chat", "Explorer", "Beer Buddy", "Gym", "Study", "Music", "Art", "Food Explorer"];

export default function DashboardPage() {
  const [users, setUsers] = useState<UserPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTag, setActiveTag] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<"distance" | "trust" | "hangouts">("distance");
  const [onlineOnly, setOnlineOnly] = useState(false);
  const { isDemoMode, currentDemoUser } = useDemo();
  const presenceMap = usePresence(currentDemoUser?.id ?? null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    async function loadNearby() {
      try {
        if (isDemoMode && currentDemoUser) {
          const demoUsers = getOtherDemoUsers(currentDemoUser.id);
          setUsers(
            demoUsers.map((u) => ({
              id: u.id,
              firstName: u.firstName,
              photos: u.photos,
              interests: u.interests,
              distanceMeters: 0,
              distanceLabel: "Nearby",
              isOnline: u.isOnline,
              trustScore: u.trustScore,
              hangoutCount: u.totalHangouts,
            }))
          );
          setLoading(false);
          return;
        }

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: currentUser } = await supabase
          .from("users")
          .select("id")
          .eq("auth_user_id", user.id)
          .single();

        if (!currentUser) return;

        const { data: blocked } = await supabase
          .from("blocked_users")
          .select("blocked_id")
          .eq("blocker_id", currentUser.id);
        const blockedIds = new Set((blocked ?? []).map((b) => b.blocked_id));

        const { data: raw } = await supabase
          .from("users")
          .select(`
            id, first_name, is_online, trust_score, total_hangouts,
            user_photos(photo_url, is_primary),
            user_interests(interests(id, label, icon, category))
          `)
          .neq("id", currentUser.id)
          .eq("hide_profile", false)
          .order("trust_score", { ascending: false })
          .limit(50);

        if (raw) {
          setUsers(raw.filter((u) => !blockedIds.has(u.id)).map((u) => {
            const rawInterests = u.user_interests as Array<{ interests: { id: string; label: string; icon: string; category: string } | null }> | undefined;
            const interests = (rawInterests ?? [])
              .map((ui) => ui.interests)
              .filter((i): i is { id: string; label: string; icon: string; category: string } => i !== null);

            const rawPhotos = u.user_photos as Array<{ photo_url: string; is_primary: boolean }> | undefined;
            const photos = (rawPhotos ?? [])
              .sort((a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0))
              .map((p) => p.photo_url);

            return {
              id: u.id,
              firstName: u.first_name,
              photos,
              interests,
              distanceMeters: 0,
              distanceLabel: "Nearby",
              isOnline: u.is_online,
              trustScore: u.trust_score,
              hangoutCount: u.total_hangouts,
            };
          }));
        }
      } catch {
        // silently fail — users see empty state
      } finally {
        setLoading(false);
      }
    }

    loadNearby();
  }, [isDemoMode, currentDemoUser]);

  const handleHangout = useCallback(async (targetUserId: string) => {
    if (isDemoMode) return;
    try {
      const { createMatch } = await import("@/actions/matches");
      const match = await createMatch(targetUserId, "targeted");
      if (match?.id) {
        toast("Hangout started!", "success");
        router.push(`/matches/${match.id}`);
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to start hangout", "error");
    }
  }, [isDemoMode, router, toast]);

  const handleSetOnline = useCallback(async () => {
    if (isDemoMode) return;
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase
        .from("users")
        .update({ is_online: true })
        .eq("auth_user_id", user.id);
    } catch {
      // silently fail
    }
  }, [isDemoMode]);

  const filteredUsers = users
    .filter((u) => {
      const matchesTag =
        activeTag === "All" ||
        u.interests.some((i) => i?.label === activeTag);
      const matchesSearch =
        u.firstName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesOnline = !onlineOnly || u.isOnline;
      return matchesTag && matchesSearch && matchesOnline;
    })
    .sort((a, b) => {
      if (sortBy === "trust") return b.trustScore - a.trustScore;
      if (sortBy === "hangouts") return b.hangoutCount - a.hangoutCount;
      return a.distanceMeters - b.distanceMeters;
    });

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Nearby</h1>
        <p className="text-sm text-text-secondary">
          People near you who are free right now
        </p>
      </div>

      <div className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" />
          <Input
            placeholder="Search people..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="icon" aria-label="Filters" onClick={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
      </div>

      {showFilters && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-border-default bg-bg-secondary p-3">
          <span className="text-xs font-medium text-text-secondary">Sort by:</span>
          {(["distance", "trust", "hangouts"] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSortBy(opt)}
              className={cn(
                "rounded px-2 py-1 text-xs font-medium transition-colors",
                sortBy === opt
                  ? "bg-brand-500 text-white"
                  : "text-text-secondary hover:text-text-primary"
              )}
            >
              {opt === "distance" ? "Distance" : opt === "trust" ? "Trust Score" : "Hangouts"}
            </button>
          ))}
          <span className="text-xs font-medium text-text-secondary ml-2">Online only:</span>
          <input
            type="checkbox"
            checked={onlineOnly}
            onChange={(e) => setOnlineOnly(e.target.checked)}
            className="h-4 w-4"
          />
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {ALL_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setActiveTag(tag)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors",
              activeTag === tag
                ? "bg-brand-500 text-white"
                : "bg-bg-secondary text-text-secondary hover:bg-bg-tertiary"
            )}
          >
            {tag}
          </button>
        ))}
      </div>

      <p className="mb-4 text-sm text-text-secondary">
        {filteredUsers.length} people free right now
      </p>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <ProfileCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-lg border border-border-default p-12 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="font-semibold text-text-primary mb-1">No one nearby</h3>
          <p className="text-sm text-text-secondary">
            {searchQuery || activeTag !== "All"
              ? "No one matches your current filters. Try expanding them."
              : "No one is free right now. Check back later or set yourself as free!"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              className="flex items-center gap-4 rounded-lg border border-border-default bg-bg-primary p-4 transition-colors hover:border-border-hover"
            >
              <div className="relative shrink-0">
                <Avatar size="lg" fallback={user.firstName[0]} />
                <OnlineIndicator status={presenceMap[user.id] ?? "offline"} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-text-primary">
                    {user.firstName}
                  </h3>
                  <span className="text-xs text-text-tertiary">
                    ✦ {user.trustScore.toFixed(1)}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {user.interests.map((interest) => (
                    <Badge key={interest?.id} variant="default">
                      {interest?.label}
                    </Badge>
                  ))}
                </div>
                <p className="mt-1 text-xs text-text-tertiary">
                  {user.distanceLabel} &middot; {user.hangoutCount} hangouts
                </p>
              </div>
              <div className="flex items-center gap-1">
                {isDemoMode && <span title="Demo user"><Sparkles className="h-3 w-3 text-yellow-500" /></span>}
                <Link href={`/nearby/${user.id}`}>
                  <Button size="sm" variant="ghost"><Eye className="h-4 w-4" /></Button>
                </Link>
                <Button size="sm" variant="primary" onClick={() => handleHangout(user.id)}>
                  Hangout
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-lg border border-border-default bg-bg-secondary p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-text-primary">Your Status</h3>
            <p className="text-sm text-text-secondary">
              Set yourself as free to appear in other people&apos;s feeds
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={handleSetOnline}>
            I&apos;m Free Right Now
          </Button>
        </div>
      </div>
    </div>
  );
}
