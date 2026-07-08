"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";

import { Sun, Moon, Monitor, Trash2, Download, LogOut, Search, Shield, Bell, Globe, UserX, User, ArrowRight } from "lucide-react";

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "ne", label: "Nepali" },
] as const;

const NOTIFICATION_ITEMS = [
  { key: "newMatches", label: "New matches" },
  { key: "messages", label: "Messages" },
  { key: "questUpdates", label: "Quest updates" },
  { key: "streakReminders", label: "Streak reminders" },
  { key: "badgeEarned", label: "Badge earned" },
  { key: "meetupReminders", label: "Meetup reminders" },
] as const;

interface Notifications {
  newMatches: boolean;
  messages: boolean;
  questUpdates: boolean;
  streakReminders: boolean;
  badgeEarned: boolean;
  meetupReminders: boolean;
}

interface PrivacySettings {
  profileVisibility: "everyone" | "verified_only";
  showOnlineStatus: boolean;
  showDistance: boolean;
  hideProfile: boolean;
}

interface BlockedUser {
  id: string;
  first_name: string;
}

function getDefaultNotifications(): Notifications {
  return {
    newMatches: true,
    messages: true,
    questUpdates: true,
    streakReminders: true,
    badgeEarned: true,
    meetupReminders: true,
  };
}

function getDefaultPrivacy(): PrivacySettings {
  return {
    profileVisibility: "everyone",
    showOnlineStatus: true,
    showDistance: true,
    hideProfile: false,
  };
}

function loadInitialSettings() {
  if (typeof window === "undefined") return { language: "en", notifications: getDefaultNotifications(), privacy: getDefaultPrivacy() };
  const stored = localStorage.getItem("roam_settings");
  if (!stored) return { language: "en", notifications: getDefaultNotifications(), privacy: getDefaultPrivacy() };
  try {
    const parsed = JSON.parse(stored);
    return {
      language: typeof parsed.language === "string" ? parsed.language : "en",
      notifications: parsed.notifications ? { ...getDefaultNotifications(), ...parsed.notifications } : getDefaultNotifications(),
      privacy: parsed.privacy ? { ...getDefaultPrivacy(), ...parsed.privacy } : getDefaultPrivacy(),
    };
  } catch {
    return { language: "en", notifications: getDefaultNotifications(), privacy: getDefaultPrivacy() };
  }
}

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const initial = loadInitialSettings();

  const [language, setLanguageState] = useState<string>(initial.language);
  const [notifications, setNotifications] = useState<Notifications>(initial.notifications);
  const [privacy, setPrivacy] = useState<PrivacySettings>(initial.privacy);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          if (!cancelled) setLoading(false);
          return;
        }
        const { data: blocked } = await supabase
          .from("blocked_users")
          .select("blocked_id");

        if (!cancelled && blocked && blocked.length > 0) {
          const ids = blocked.map((b) => b.blocked_id);
          const { data: users } = await supabase
            .from("users")
            .select("id, first_name")
            .in("id", ids);
          if (users) {
            setBlockedUsers(users as BlockedUser[]);
          }
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const persistSettings = useCallback((lang: string, notif: Notifications, priv: PrivacySettings) => {
    localStorage.setItem(
      "roam_settings",
      JSON.stringify({ language: lang, notifications: notif, privacy: priv })
    );
  }, []);

  function setLanguage(val: string) {
    setLanguageState(val);
    setSaving("language");
    const newNotifications = { ...notifications };
    const newPrivacy = { ...privacy };
    persistSettings(val, newNotifications, newPrivacy);
    toast("Language saved", "success");
    setSaving(null);
  }

  function toggleNotification(key: keyof Notifications) {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    setSaving(`notif-${key}`);
    persistSettings(language, updated, privacy);
    toast("Notification preference saved", "success");
    setSaving(null);
  }

  function updatePrivacy<K extends keyof PrivacySettings>(key: K, value: PrivacySettings[K]) {
    const updated = { ...privacy, [key]: value };
    setPrivacy(updated);
    setSaving(`privacy-${key}`);
    persistSettings(language, notifications, updated);
    if (key === "hideProfile") {
      (async () => {
        try {
          const supabase = createClient();
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await supabase.from("users").update({ hide_profile: value as boolean }).eq("auth_user_id", user.id);
          }
        } catch {
          // ignore
        }
      })();
    }
    toast("Privacy setting saved", "success");
    setSaving(null);
  }

  async function handleUnblock(blockedId: string) {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      await supabase
        .from("blocked_users")
        .delete()
        .eq("blocker_id", user.id)
        .eq("blocked_id", blockedId);
      setBlockedUsers((prev) => prev.filter((u) => u.id !== blockedId));
      toast("User unblocked", "success");
    } catch {
      toast("Failed to unblock user", "error");
    }
  }

  async function handleDeleteAccount() {
    if (deleteConfirm !== "DELETE") return;
    try {
      const res = await fetch("/api/user/delete-account", { method: "POST" });
      if (!res.ok) throw new Error();
      router.push("/login");
    } catch {
      toast("Failed to delete account", "error");
    }
  }

  async function handleExportData() {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase
        .from("users")
        .select("*")
        .eq("auth_user_id", user.id)
        .single();
      const blob = new Blob([JSON.stringify({ profile, settings: { language, notifications, privacy } }, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "roam-data.json";
      a.click();
      URL.revokeObjectURL(url);
      toast("Data exported", "success");
    } catch {
      toast("Failed to export data", "error");
    }
  }

  async function handleLogout() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
    } catch {
      toast("Failed to log out", "error");
    }
  }

  const themeOptions: Array<{ value: "system" | "light" | "dark"; label: string; icon: React.ReactNode }> = [
    { value: "system", label: "System", icon: <Monitor className="h-4 w-4" /> },
    { value: "light", label: "Light", icon: <Sun className="h-4 w-4" /> },
    { value: "dark", label: "Dark", icon: <Moon className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6 space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">Settings</h1>

      <Card>
        <CardContent className="p-4">
          <Link href="/profile" className="flex items-center justify-between rounded-lg border border-border-default p-3 hover:bg-bg-secondary transition-colors">
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-text-secondary" />
              <div>
                <p className="text-sm font-medium text-text-primary">Edit Profile</p>
                <p className="text-xs text-text-secondary">Username, bio, photos, interests, and personal info</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-text-tertiary" />
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Sun className="h-4 w-4" /> Theme</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {themeOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                  theme === opt.value
                    ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-200"
                    : "border-border-default text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                }`}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Globe className="h-4 w-4" /> Language</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.value}
                onClick={() => setLanguage(lang.value)}
                disabled={saving === "language"}
                className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                  language === lang.value
                    ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-200"
                    : "border-border-default text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Shield className="h-4 w-4" /> Privacy</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <div>
            <p className="text-sm font-medium text-text-primary mb-2">Profile visibility</p>
            <div className="flex flex-wrap gap-3">
              {(["everyone", "verified_only"] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => updatePrivacy("profileVisibility", opt)}
                  disabled={saving === "privacy-profileVisibility"}
                  className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                    privacy.profileVisibility === opt
                      ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-200"
                      : "border-border-default text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                  }`}
                >
                  {opt === "everyone" ? "Everyone" : "Verified only"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text-primary">Show online status</p>
              <p className="text-xs text-text-secondary">Let others see when you&apos;re online</p>
            </div>
            <Switch
              checked={privacy.showOnlineStatus}
              onChange={(v) => updatePrivacy("showOnlineStatus", v)}
              disabled={saving === "privacy-showOnlineStatus"}
            />
          </div>
          <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-primary">Show distance</p>
                <p className="text-xs text-text-secondary">Display approximate distance on your profile</p>
              </div>
              <Switch
                checked={privacy.showDistance}
                onChange={(v) => updatePrivacy("showDistance", v)}
                disabled={saving === "privacy-showDistance"}
              />
            </div>
          <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-primary">Hide profile from discover</p>
                <p className="text-xs text-text-secondary">Your profile won&apos;t appear in Nearby or search results</p>
              </div>
              <Switch
                checked={privacy.hideProfile}
                onChange={(v) => updatePrivacy("hideProfile", v)}
                disabled={saving === "privacy-hideProfile"}
              />
            </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="h-4 w-4" /> Notification Preferences</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {NOTIFICATION_ITEMS.map((item) => (
            <div key={item.key} className="flex items-center justify-between">
              <span className="text-sm text-text-primary">{item.label}</span>
              <Switch
                checked={notifications[item.key]}
                onChange={() => toggleNotification(item.key)}
                disabled={saving === `notif-${item.key}`}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><UserX className="h-4 w-4" /> Blocked Users</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-10 animate-pulse rounded bg-bg-secondary" />
          ) : blockedUsers.length === 0 ? (
            <p className="text-sm text-text-secondary">No blocked users</p>
          ) : (
            <div className="space-y-2">
              {blockedUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between rounded-lg border border-border-default p-3">
                  <span className="text-sm text-text-primary">{u.first_name}</span>
                  <Button variant="ghost" size="sm" onClick={() => handleUnblock(u.id)}>
                    Unblock
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Search className="h-4 w-4" /> Account</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start" onClick={handleExportData}>
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
          <Button variant="outline" className="w-full justify-start" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log Out
          </Button>
          <Button
            variant="destructive"
            className="w-full justify-start"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Account
          </Button>
        </CardContent>
      </Card>

      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-border-default bg-bg-primary p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-text-primary mb-2">Delete Account</h3>
            <p className="text-sm text-text-secondary mb-4">
              This action is permanent and cannot be undone. All your data will be deleted.
              Type <strong>DELETE</strong> to confirm.
            </p>
            <Input
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder='Type "DELETE" to confirm'
              className="mb-4"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => { setShowDeleteDialog(false); setDeleteConfirm(""); }}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={deleteConfirm !== "DELETE"}
                onClick={handleDeleteAccount}
              >
                Delete Account
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
