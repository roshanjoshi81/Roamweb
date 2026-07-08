"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Avatar, OnlineIndicator } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReportDialog } from "@/components/shared/report-dialog";
import { useToast } from "@/components/ui/toast";
import { useDemo } from "@/hooks/use-demo";
import { usePresence } from "@/hooks/use-presence";
import { createClient } from "@/lib/supabase/client";
import { getDemoUserById } from "@/lib/demo";
import { ArrowLeft, Flag, ShieldOff, MessageCircle, MapPin, Star, Sparkles } from "lucide-react";

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;
  const [profile, setProfile] = useState<{
    firstName: string;
    trustScore: number;
    interests: Array<{ id: string; label: string }>;
    totalHangouts: number;
    bio: string;
    age: number;
    occupation: string;
    photos: string[];
    isOnline: boolean;
    seasonPoints: number;
    isBlocked: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReport, setShowReport] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const { isDemoMode, currentDemoUser } = useDemo();
  const presenceMap = usePresence(currentDemoUser?.id ?? null);
  const { toast } = useToast();

  useEffect(() => {
    async function load() {
      try {
        if (isDemoMode) {
          const user = getDemoUserById(userId);
          if (user) {
            setProfile({
              firstName: user.firstName,
              trustScore: user.trustScore,
              interests: user.interests.map((i) => ({ id: i.id, label: i.label })),
              totalHangouts: user.totalHangouts,
              bio: user.bio,
              age: user.age,
              occupation: user.occupation,
              photos: user.photos,
              isOnline: user.isOnline,
              seasonPoints: user.seasonPoints,
              isBlocked: false,
            });
          }
          setLoading(false);
          return;
        }

        const supabase = createClient();
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) return;

        const { data: me } = await supabase.from("users").select("id").eq("auth_user_id", authUser.id).single();
        if (!me) return;

        const { data: blocked } = await supabase.from("blocked_users").select("id").eq("blocker_id", me.id).eq("blocked_id", userId).maybeSingle();

        const { data: other } = await supabase
          .from("users")
          .select("first_name, trust_score, total_hangouts, season_points, is_online, bio, age, occupation, user_photos(photo_url), user_interests(interests(id, label))")
          .eq("id", userId)
          .single();

        if (other) {
          const rawInterests = other.user_interests as Array<{ interests: { id: string; label: string } | null }> | undefined;
          const interests = (rawInterests ?? []).map((ui) => ui.interests).filter(Boolean) as Array<{ id: string; label: string }>;
          const rawPhotos = other.user_photos as Array<{ photo_url: string }> | undefined;
          const photos = (rawPhotos ?? []).map((p) => p.photo_url);
          setProfile({
            firstName: other.first_name,
            trustScore: other.trust_score,
            interests,
            totalHangouts: other.total_hangouts,
            bio: (other as Record<string, unknown>).bio as string ?? "",
            age: (other as Record<string, unknown>).age as number ?? 0,
            occupation: (other as Record<string, unknown>).occupation as string ?? "",
            photos,
            isOnline: other.is_online,
            seasonPoints: other.season_points,
            isBlocked: !!blocked,
          });
        }
      } catch {
        // empty
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [userId, isDemoMode, currentDemoUser]);

  const handleMessage = async () => {
    if (isDemoMode) return;
    try {
      const { createMatch } = await import("@/actions/matches");
      const match = await createMatch(userId, "targeted");
      if (match?.id) {
        router.push(`/matches/${match.id}`);
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to start conversation", "error");
    }
  };

  const handleBlock = async () => {
    if (!profile) return;
    setBlocking(true);
    try {
      if (isDemoMode) {
        setProfile({ ...profile, isBlocked: !profile.isBlocked });
        toast(profile.isBlocked ? "User unblocked" : "User blocked", "success");
        setBlocking(false);
        return;
      }
      if (profile.isBlocked) {
        const res = await fetch(`/api/users/${userId}/block`, { method: "DELETE" });
        if (!res.ok) throw new Error();
        setProfile({ ...profile, isBlocked: false });
        toast("User unblocked", "success");
      } else {
        const res = await fetch(`/api/users/${userId}/block`, { method: "POST" });
        if (!res.ok) throw new Error();
        setProfile({ ...profile, isBlocked: true });
        toast("User blocked", "success");
      }
    } catch {
      toast("Failed to update block status", "error");
    } finally {
      setBlocking(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl p-4 md:p-6">
        <div className="h-64 animate-pulse rounded-lg bg-bg-secondary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-4xl p-4 md:p-6 text-center py-20">
        <p className="text-text-secondary">User not found</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-4">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="relative mb-3">
              <Avatar size="xl" fallback={profile.firstName[0]} />
              <OnlineIndicator status={presenceMap[userId] ?? (profile.isOnline ? "online" : "offline")} />
            </div>
            <h1 className="text-xl font-bold text-text-primary">{profile.firstName}</h1>
            <div className="flex items-center gap-1 mt-1">
              <Star className="h-3.5 w-3.5 text-yellow-500" />
              <span className="text-sm text-text-secondary">Trust Score: {profile.trustScore}</span>
            </div>
            <div className="flex items-center gap-1 mt-1 text-sm text-text-secondary">
              <MapPin className="h-3 w-3" /> Kathmandu
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-1 mb-6">
            {profile.interests.map((i) => (
              <Badge key={i.id} variant="brand">{i.label}</Badge>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6 text-center">
            <div className="rounded-lg bg-bg-secondary p-3">
              <p className="text-lg font-bold text-text-primary">{profile.totalHangouts}</p>
              <p className="text-xs text-text-secondary">Hangouts</p>
            </div>
            <div className="rounded-lg bg-bg-secondary p-3">
              <p className="text-lg font-bold text-text-primary flex items-center justify-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-brand-500" />
                {profile.seasonPoints.toLocaleString()}
              </p>
              <p className="text-xs text-text-secondary">Points</p>
            </div>
            <div className="rounded-lg bg-bg-secondary p-3">
              <p className="text-lg font-bold text-text-primary">{profile.age > 0 ? profile.age : "—"}</p>
              <p className="text-xs text-text-secondary">Age</p>
            </div>
          </div>

          <div className="space-y-4">
            <Button variant="primary" className="w-full" onClick={handleMessage}>
              <MessageCircle className="mr-2 h-4 w-4" /> Send Message
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowReport(true)}>
                <Flag className="mr-2 h-4 w-4 text-error" /> Report
              </Button>
              <Button variant="outline" className="flex-1" onClick={handleBlock} loading={blocking}>
                <ShieldOff className="mr-2 h-4 w-4" /> {profile.isBlocked ? "Unblock" : "Block"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ReportDialog userId={userId} open={showReport} onClose={() => setShowReport(false)} />
    </div>
  );
}
