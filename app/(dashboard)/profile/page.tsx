"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Avatar, OnlineIndicator } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import { useDemo } from "@/hooks/use-demo";
import { getLevelForXP, calculateXP } from "@/lib/gamification/levels";
import { getBadgeDefinitions, type UserBadgeStats } from "@/lib/gamification/badges";
import { getDemoPointsHistory } from "@/lib/demo";
import { usePresence } from "@/hooks/use-presence";
import { StreakIndicator } from "@/components/gamification/streak-indicator";
import { SeasonRank } from "@/components/gamification/season-rank";
import { XPDisplay } from "@/components/gamification/xp-display";
import { BadgeDisplay } from "@/components/gamification/badge-display";
import { RecentRewards } from "@/components/gamification/recent-rewards";
import {
  Settings, Edit3, MapPin, Calendar, Sparkles, Award, Gift, Save, X, Camera, Clock
} from "lucide-react";

const ALL_INTERESTS = [
  { id: "coffee-chat", label: "Coffee Chat" },
  { id: "explore-city", label: "Explore the City" },
  { id: "beer-buddy", label: "Beer Buddy" },
  { id: "gym-partner", label: "Gym Partner" },
  { id: "study-session", label: "Study Session" },
  { id: "music", label: "Music" },
  { id: "art", label: "Art" },
  { id: "food-explorer", label: "Food Explorer" },
  { id: "games", label: "Games" },
];

interface ProfileData {
  firstName: string;
  username: string | null;
  trustScore: number;
  interests: Array<{ id: string; label: string }>;
  totalHangouts: number;
  totalFriends: number;
  currentStreak: number;
  longestStreak: number;
  seasonPoints: number;
  seasonRank: number | null;
  createdAt: string;
  photos: string[];
  isVerified: boolean;
  bio: string;
  age: number;
  occupation: string;
  university: string;
  availability: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const { isDemoMode, currentDemoUser } = useDemo();
  const presenceMap = usePresence(currentDemoUser?.id ?? null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editField, setEditField] = useState<string | null>(null);
  const [savingField, setSavingField] = useState<string | null>(null);
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAge, setEditAge] = useState("");
  const [editOccupation, setEditOccupation] = useState("");
  const [editUniversity, setEditUniversity] = useState("");
  const [editAvailability, setEditAvailability] = useState("");
  const [editInterests, setEditInterests] = useState<string[]>([]);

  useEffect(() => {
    async function load() {
      try {
        if (isDemoMode && currentDemoUser) {
          setProfile({
            firstName: currentDemoUser.firstName,
            username: currentDemoUser.username ?? null,
            trustScore: currentDemoUser.trustScore,
            interests: currentDemoUser.interests.map((i) => ({ id: i.id, label: i.label })),
            totalHangouts: currentDemoUser.totalHangouts,
            totalFriends: currentDemoUser.totalFriends,
            currentStreak: currentDemoUser.currentStreak,
            longestStreak: currentDemoUser.longestStreak,
            seasonPoints: currentDemoUser.seasonPoints,
            seasonRank: currentDemoUser.seasonRank,
            createdAt: new Date().toISOString(),
            photos: currentDemoUser.photos,
            isVerified: currentDemoUser.isVerified,
            bio: currentDemoUser.bio,
            age: currentDemoUser.age,
            occupation: currentDemoUser.occupation,
            university: "",
            availability: "",
          });
          setLoading(false);
          return;
        }

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        const { data: me } = await supabase
          .from("users")
          .select(`
            first_name, username, trust_score, total_hangouts,
            total_friends, current_streak, longest_streak, season_points, season_rank, created_at,
            bio, age, occupation, university, availability,
            user_photos(photo_url), user_interests(interests(id, label))
          `)
          .eq("auth_user_id", user.id)
          .single();

        if (!me) {
          setLoading(false);
          return;
        }

        const rawInterests = me.user_interests as Array<{ interests: { id: string; label: string } | null }> | undefined;
        const interests = (rawInterests ?? [])
          .map((ui) => ui.interests)
          .filter((i): i is { id: string; label: string } => i !== null);

        const meta = user.user_metadata ?? {};
        const rawPhotos = me.user_photos as Array<{ photo_url: string }> | undefined;
        const photos = (rawPhotos ?? []).map((p) => p.photo_url);

        setProfile({
          firstName: (me as Record<string, unknown>).first_name as string,
          username: (me as Record<string, unknown>).username as string | null ?? null,
          trustScore: (me as Record<string, unknown>).trust_score as number,
          interests,
          totalHangouts: (me as Record<string, unknown>).total_hangouts as number,
          totalFriends: (me as Record<string, unknown>).total_friends as number,
          currentStreak: (me as Record<string, unknown>).current_streak as number,
          longestStreak: (me as Record<string, unknown>).longest_streak as number,
          seasonPoints: (me as Record<string, unknown>).season_points as number,
          seasonRank: (me as Record<string, unknown>).season_rank as number | null,
          createdAt: (me as Record<string, unknown>).created_at as string,
          photos,
          isVerified: (me as Record<string, unknown>).is_verified as boolean ?? false,
          bio: (me as Record<string, unknown>).bio as string ?? (meta.bio as string) ?? "",
          age: (me as Record<string, unknown>).age as number ?? (meta.age as number) ?? 0,
          occupation: (me as Record<string, unknown>).occupation as string ?? (meta.occupation as string) ?? "",
          university: (me as Record<string, unknown>).university as string ?? (meta.university as string) ?? "",
          availability: (me as Record<string, unknown>).availability as string ?? (meta.availability as string) ?? "",
        });
      } catch {
        // fallback
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [isDemoMode, currentDemoUser]);

  function startEdit(field: string) {
    if (!profile) return;
    setEditField(field);
    setEditUsername(profile.username ?? "");
    setEditBio(profile.bio);
    setEditAge(profile.age > 0 ? String(profile.age) : "");
    setEditOccupation(profile.occupation);
    setEditUniversity(profile.university);
    setEditAvailability(profile.availability);
    setEditInterests(profile.interests.map((i) => i.id));
  }

  function cancelEdit() {
    setEditField(null);
  }

  async function saveField(field: string) {
    if (!profile) return;
    setSavingField(field);
    try {
      if (isDemoMode) {
        const updated = { ...profile };
        if (field === "username") updated.username = editUsername || null;
        else if (field === "bio") updated.bio = editBio;
        else if (field === "age") updated.age = parseInt(editAge, 10) || 0;
        else if (field === "occupation") updated.occupation = editOccupation;
        else if (field === "university") updated.university = editUniversity;
        else if (field === "availability") updated.availability = editAvailability;
        else if (field === "interests") {
          updated.interests = editInterests.map((id) => {
            const found = ALL_INTERESTS.find((i) => i.id === id);
            return { id, label: found?.label ?? id };
          });
        }
        setProfile(updated);
        setEditField(null);
        toast("Profile updated", "success");
        setSavingField(null);
        return;
      }

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast("Not authenticated", "error");
        setSavingField(null);
        return;
      }

      const body: Record<string, unknown> = {};
      if (field === "username") body.username = editUsername || null;
      else if (field === "bio") body.bio = editBio;
      else if (field === "age") body.age = parseInt(editAge, 10) || 0;
      else if (field === "occupation") body.occupation = editOccupation;
      else if (field === "university") body.university = editUniversity;
      else if (field === "availability") body.availability = editAvailability;

      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        toast(err.error ?? "Failed to save", "error");
        setSavingField(null);
        return;
      }

      if (field === "interests") {
        const { data: userProfile } = await supabase
          .from("users")
          .select("id")
          .eq("auth_user_id", user.id)
          .single();
        if (userProfile) {
          const { data: interestRows } = await supabase
            .from("interests")
            .select("id, label")
            .in("label", editInterests.map((id) => ALL_INTERESTS.find((i) => i.id === id)?.label ?? id));
          if (interestRows) {
            await supabase.from("user_interests").delete().eq("user_id", userProfile.id);
            if (interestRows.length > 0) {
              await supabase.from("user_interests").insert(
                interestRows.map((r: { id: string }) => ({ user_id: userProfile.id, interest_id: r.id }))
              );
            }
          }
        }
        setProfile({
          ...profile,
          interests: editInterests.map((id) => {
            const found = ALL_INTERESTS.find((i) => i.id === id);
            return { id, label: found?.label ?? id };
          }),
        });
      } else {
        const updated = { ...profile };
        if (field === "username") updated.username = editUsername || null;
        else if (field === "bio") updated.bio = editBio;
        else if (field === "age") updated.age = parseInt(editAge, 10) || 0;
        else if (field === "occupation") updated.occupation = editOccupation;
        else if (field === "university") updated.university = editUniversity;
        else if (field === "availability") updated.availability = editAvailability;
        setProfile(updated);
      }

      setEditField(null);
      toast("Profile updated", "success");
    } catch {
      toast("Failed to save", "error");
    } finally {
      setSavingField(null);
    }
  }

  function toggleInterest(id: string) {
    setEditInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  function handlePhotoUpload() {
    fileInputRef.current?.click();
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    if (isDemoMode) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        setProfile({ ...profile, photos: [dataUrl] });
        toast("Photo updated", "success");
      };
      reader.readAsDataURL(file);
    } else {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await fetch("/api/upload/photo", { method: "POST", body: formData });
        if (!res.ok) { toast("Failed to upload photo", "error"); return; }
        const data = await res.json();
        setProfile({ ...profile, photos: [data.url] });
        toast("Photo updated", "success");
      } catch {
        toast("Failed to upload photo", "error");
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl p-4 md:p-6">
        <div className="h-48 animate-pulse rounded-lg bg-bg-secondary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-4xl p-4 md:p-6 text-center py-20">
        <p className="text-text-secondary">Profile not found</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="mb-8 text-center">
        <div className="relative mx-auto mb-4 inline-block">
          <Avatar size="xl" src={profile.photos[0] ?? null} fallback={profile.firstName[0]} />
          <OnlineIndicator status={presenceMap[currentDemoUser?.id ?? ""] ?? "online"} />
          <button
            onClick={handlePhotoUpload}
            className="absolute -bottom-1 -right-1 rounded-full bg-brand-500 p-1.5 text-white shadow-sm hover:bg-brand-600"
            aria-label="Upload photo"
          >
            <Camera className="h-3.5 w-3.5" />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </div>
        <h1 className="text-2xl font-bold text-text-primary">
          {profile.firstName}
          <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-brand-500/10 px-2.5 py-0.5 text-sm font-semibold text-brand-500">
            <Sparkles className="h-3.5 w-3.5" />
            Lv.{getLevelForXP(calculateXP(profile.seasonPoints))}
          </span>
        </h1>
        <div className="mt-1 flex items-center justify-center gap-2 text-sm text-text-secondary">
          {profile.username ? (
            <span className="text-brand-500 font-medium">{profile.username}</span>
          ) : editField === "username" ? null : (
            <button onClick={() => startEdit("username")} className="text-xs text-brand-500 hover:underline">
              Add username
            </button>
          )}
        </div>
        <div className="mt-1 flex items-center justify-center gap-2 text-sm text-text-secondary">
          <MapPin className="h-3 w-3" />
          <span>Kathmandu</span>
        </div>
        <div className="mt-1 flex items-center justify-center gap-1 text-sm">
          <span className="text-yellow-500">✦</span>
          <span className="text-text-secondary">Trust Score: {profile.trustScore}</span>
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-1">
          {profile.interests.map((i) => (
            <Badge key={i.id} variant="brand">{i.label}</Badge>
          ))}
        </div>
        <div className="mt-4 flex justify-center gap-2">
          <Link href="/settings">
            <Button variant="ghost" size="sm">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
          </Link>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Hangouts", value: String(profile.totalHangouts) },
          { label: "Friends Made", value: String(profile.totalFriends) },
          {
            label: "Streak",
            value: (
              <StreakIndicator
                currentStreak={profile.currentStreak}
                longestStreak={profile.longestStreak}
                size="sm"
              />
            ),
          },
          {
            label: "Season Points",
            value: (
              <span className="tabular-nums text-2xl font-bold text-text-primary inline-flex items-center gap-1">
                <Sparkles className="h-4 w-4 text-brand-500" />
                {profile.seasonPoints.toLocaleString()}
              </span>
            ),
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 text-center">
              {typeof stat.value === "string" ? (
                <p className="tabular-nums text-2xl font-bold text-text-primary">{stat.value}</p>
              ) : (
                <div className="flex justify-center">{stat.value}</div>
              )}
              <p className="text-xs text-text-secondary">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <XPDisplay points={profile.seasonPoints} />
        </CardContent>
      </Card>

      <div className="mb-6">
        <SeasonRank
          rank={profile.seasonRank}
          points={profile.seasonPoints}
          topPoints={Math.max(profile.seasonPoints, 1)}
        />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">About</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-text-secondary">Username</span>
              {editField !== "username" && profile.username && (
                <button onClick={() => startEdit("username")} className="text-xs text-brand-500 hover:underline">
                  <Edit3 className="h-3 w-3 inline mr-0.5" />
                  Edit
                </button>
              )}
            </div>
            {editField === "username" ? (
              <div className="space-y-2">
                <Input
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  placeholder="@username"
                />
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" size="sm" onClick={cancelEdit}>
                    <X className="h-3 w-3 mr-1" /> Cancel
                  </Button>
                  <Button size="sm" loading={savingField === "username"} onClick={() => saveField("username")}>
                    <Save className="h-3 w-3 mr-1" /> Save
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-text-primary">{profile.username || "No username set"}</p>
            )}
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-text-secondary">Bio</span>
              {editField !== "bio" && (
                <button onClick={() => startEdit("bio")} className="text-xs text-brand-500 hover:underline">
                  <Edit3 className="h-3 w-3 inline mr-0.5" />
                  Edit
                </button>
              )}
            </div>
            {editField === "bio" ? (
              <div className="space-y-2">
                <Textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Write something about yourself..."
                  rows={3}
                />
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" size="sm" onClick={cancelEdit}>
                    <X className="h-3 w-3 mr-1" /> Cancel
                  </Button>
                  <Button size="sm" loading={savingField === "bio"} onClick={() => saveField("bio")}>
                    <Save className="h-3 w-3 mr-1" /> Save
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-text-primary">{profile.bio || "No bio yet"}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-text-secondary">Interests</span>
              {editField !== "interests" && (
                <button onClick={() => startEdit("interests")} className="text-xs text-brand-500 hover:underline">
                  <Edit3 className="h-3 w-3 inline mr-0.5" />
                  Edit
                </button>
              )}
            </div>
            {editField === "interests" ? (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {ALL_INTERESTS.map((interest) => (
                    <button
                      key={interest.id}
                      onClick={() => toggleInterest(interest.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                        editInterests.includes(interest.id)
                          ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-200"
                          : "border-border-default text-text-secondary hover:bg-bg-secondary"
                      }`}
                    >
                      {interest.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" size="sm" onClick={cancelEdit}>
                    <X className="h-3 w-3 mr-1" /> Cancel
                  </Button>
                  <Button size="sm" loading={savingField === "interests"} onClick={() => saveField("interests")}>
                    <Save className="h-3 w-3 mr-1" /> Save
                  </Button>
                </div>
              </div>
            ) : profile.interests.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {profile.interests.map((i) => (
                  <Badge key={i.id} variant="brand">{i.label}</Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-secondary">No interests added</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-text-secondary">Age</span>
                {editField !== "age" && (
                  <button onClick={() => startEdit("age")} className="text-xs text-brand-500 hover:underline">
                    <Edit3 className="h-3 w-3 inline mr-0.5" />
                    Edit
                  </button>
                )}
              </div>
              {editField === "age" ? (
                <div className="space-y-2">
                  <Input
                    type="number"
                    value={editAge}
                    onChange={(e) => setEditAge(e.target.value)}
                    placeholder="Your age"
                  />
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={cancelEdit}>
                      <X className="h-3 w-3 mr-1" /> Cancel
                    </Button>
                    <Button size="sm" loading={savingField === "age"} onClick={() => saveField("age")}>
                      <Save className="h-3 w-3 mr-1" /> Save
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-text-primary">{profile.age > 0 ? profile.age : "Not set"}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-text-secondary">Occupation</span>
                {editField !== "occupation" && (
                  <button onClick={() => startEdit("occupation")} className="text-xs text-brand-500 hover:underline">
                    <Edit3 className="h-3 w-3 inline mr-0.5" />
                    Edit
                  </button>
                )}
              </div>
              {editField === "occupation" ? (
                <div className="space-y-2">
                  <Input
                    value={editOccupation}
                    onChange={(e) => setEditOccupation(e.target.value)}
                    placeholder="Your occupation"
                  />
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={cancelEdit}>
                      <X className="h-3 w-3 mr-1" /> Cancel
                    </Button>
                    <Button size="sm" loading={savingField === "occupation"} onClick={() => saveField("occupation")}>
                      <Save className="h-3 w-3 mr-1" /> Save
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-text-primary">{profile.occupation || "Not set"}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-text-secondary">University</span>
                {editField !== "university" && (
                  <button onClick={() => startEdit("university")} className="text-xs text-brand-500 hover:underline">
                    <Edit3 className="h-3 w-3 inline mr-0.5" />
                    Edit
                  </button>
                )}
              </div>
              {editField === "university" ? (
                <div className="space-y-2">
                  <Input
                    value={editUniversity}
                    onChange={(e) => setEditUniversity(e.target.value)}
                    placeholder="Your university"
                  />
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={cancelEdit}>
                      <X className="h-3 w-3 mr-1" /> Cancel
                    </Button>
                    <Button size="sm" loading={savingField === "university"} onClick={() => saveField("university")}>
                      <Save className="h-3 w-3 mr-1" /> Save
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-text-primary">{profile.university || "Not set"}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-text-secondary">
                  <Clock className="h-3 w-3 inline mr-0.5" />
                  Availability
                </span>
                {editField !== "availability" && (
                  <button onClick={() => startEdit("availability")} className="text-xs text-brand-500 hover:underline">
                    <Edit3 className="h-3 w-3 inline mr-0.5" />
                    Edit
                  </button>
                )}
              </div>
              {editField === "availability" ? (
                <div className="space-y-2">
                  <Input
                    value={editAvailability}
                    onChange={(e) => setEditAvailability(e.target.value)}
                    placeholder="e.g. Evenings & weekends"
                  />
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={cancelEdit}>
                      <X className="h-3 w-3 mr-1" /> Cancel
                    </Button>
                    <Button size="sm" loading={savingField === "availability"} onClick={() => saveField("availability")}>
                      <Save className="h-3 w-3 mr-1" /> Save
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-text-primary">{profile.availability || "Not set"}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {profile.currentStreak > 0 || profile.totalHangouts > 0 ? (
        <div className="mb-6 grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Award className="h-4 w-4 text-brand-500" />
                Recent Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RecentRewards
                rewards={getDemoPointsHistory(
                  isDemoMode && currentDemoUser ? currentDemoUser.id : "demo-user-1"
                ).slice(0, 5).map((r) => ({
                  id: r.id,
                  points: r.points,
                  description: `Earned ${r.points} points from hangout`,
                  createdAt: r.createdAt,
                }))}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Gift className="h-4 w-4 text-brand-500" />
                Badges
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BadgeDisplay
                badges={(() => {
                  const stats: UserBadgeStats = {
                    currentStreak: profile.currentStreak,
                    totalHangouts: profile.totalHangouts,
                    isVerified: profile.isVerified,
                    trustScore: profile.trustScore,
                    photosCount: profile.photos.length,
                    distinctPlacesCount: Math.min(profile.totalHangouts, 3),
                  };
                  return getBadgeDefinitions(stats);
                })()}
                size="sm"
              />
            </CardContent>
          </Card>
        </div>
      ) : null}

      <p className="text-center text-xs text-text-tertiary flex items-center justify-center gap-1">
        <Calendar className="h-3 w-3" />
        Member since {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : "Unknown"}
      </p>
    </div>
  );
}
