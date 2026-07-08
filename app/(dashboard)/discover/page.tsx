"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, OnlineIndicator } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/toast";
import { useDemo } from "@/hooks/use-demo";
import { usePresence } from "@/hooks/use-presence";
import { createClient } from "@/lib/supabase/client";
import { getOtherDemoUsers } from "@/lib/demo";
import { MapPin, Navigation, Sparkles, Compass } from "lucide-react";
import type { UserPublic } from "@/types";

const MapView = dynamic(() => import("@/components/map/map-view"), { ssr: false });

const KATHMANDU_CENTER: [number, number] = [27.7172, 85.324];

export default function DiscoverPage() {
  const [users, setUsers] = useState<UserPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserPublic | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const router = useRouter();
  const { isDemoMode, currentDemoUser } = useDemo();
  const presenceMap = usePresence(currentDemoUser?.id ?? null);
  const { toast } = useToast();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
        () => setUserLocation(KATHMANDU_CENTER)
      );
    } else {
      setUserLocation(KATHMANDU_CENTER);
    }
  }, []);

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

            return {
              id: u.id,
              firstName: u.first_name,
              photos: (rawPhotos ?? []).sort((a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0)).map((p) => p.photo_url),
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

  const userMarkers = useMemo(() => users.map((u) => ({
    id: u.id,
    latitude: KATHMANDU_CENTER[0] + (Math.random() - 0.5) * 0.04,
    longitude: KATHMANDU_CENTER[1] + (Math.random() - 0.5) * 0.04,
    label: u.firstName,
    user: u,
  })), [users]);

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] flex-col md:h-[calc(100vh-3.5rem)]">
      <div className="flex items-center justify-between border-b border-border-default px-4 py-3">
        <div>
          <h1 className="text-lg font-bold text-text-primary">Discover</h1>
          <p className="text-xs text-text-secondary">Find people around you</p>
        </div>
        <Link href="/dashboard">
          <Button variant="outline" size="sm">
            <Compass className="mr-1 h-4 w-4" /> List View
          </Button>
        </Link>
      </div>

      <div className="relative flex-1">
        {!loading && userLocation && (
          <MapView
            center={userLocation}
            markers={userMarkers}
            selectedUserId={selectedUser?.id ?? null}
            onMarkerClick={(userId) => {
              const u = users.find((x) => x.id === userId);
              if (u) setSelectedUser(u);
            }}
            onMapClick={() => setSelectedUser(null)}
          />
        )}

        {selectedUser && (
          <div className="absolute bottom-4 left-4 right-4 z-[1000] rounded-lg border border-border-default bg-bg-primary p-4 shadow-lg">
            <div className="flex items-center gap-3">
              <Link href={`/nearby/${selectedUser.id}`}>
                <Avatar size="md" fallback={selectedUser.firstName[0]} />
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/nearby/${selectedUser.id}`} className="font-semibold text-text-primary hover:underline">
                  {selectedUser.firstName}
                </Link>
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  <span>✦ {selectedUser.trustScore.toFixed(1)}</span>
                  <span>{selectedUser.distanceLabel}</span>
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {selectedUser.interests.slice(0, 2).map((interest) => (
                    <Badge key={interest?.id} variant="default" className="text-[10px]">
                      {interest?.label}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {isDemoMode && <Sparkles className="h-3 w-3 text-yellow-500" />}
                <Button size="sm" variant="primary" onClick={() => handleHangout(selectedUser.id)}>
                  Hangout
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
