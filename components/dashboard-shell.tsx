"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { UserProvider } from "@/hooks/use-user";
import { DemoProvider, useDemo } from "@/hooks/use-demo";
import { DemoBar } from "@/components/demo/demo-bar";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationBell } from "@/components/notification-bell";
import { NotificationsProvider } from "@/hooks/use-notifications";
import { ToastProvider } from "@/components/ui/toast";
import {
  Compass,
  MessageCircle,
  Calendar,
  User,
  Trophy,
  Target,
  Map,
  LogOut,
  Menu,
  X,
  Settings,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Nearby", icon: Compass },
  { href: "/matches", label: "Matches", icon: MessageCircle },
  { href: "/hangouts/upcoming", label: "Hangouts", icon: Calendar },
  { href: "/discover", label: "Discover", icon: Map },
  { href: "/quests", label: "Quests", icon: Target },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDemoMode, currentDemoUser, setDemoUserId } = useDemo();

  return (
    <div className="flex min-h-screen">
      {isDemoMode && (
        <DemoBar
          currentUserId={currentDemoUser?.id ?? null}
          onSwitchUser={setDemoUserId}
        />
      )}
      <header className="fixed top-0 left-0 right-0 z-40 flex h-14 items-center justify-between border-b border-border-default bg-bg-primary px-4 md:hidden">
        <Link href="/dashboard" className="text-lg font-bold text-brand-500">
          Roam
        </Link>
        <div className="flex items-center gap-1">
          <NotificationBell />
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-md p-2 text-text-secondary hover:bg-bg-secondary"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <aside
        className={cn(
          "hidden w-64 flex-col border-r border-border-default bg-bg-primary md:flex",
          isDemoMode && "pt-10"
        )}
      >
        <div className="flex h-14 items-center border-b border-border-default px-6">
          <Link href="/dashboard" className="text-xl font-bold text-brand-500">
            Roam
          </Link>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-200"
                    : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border-default p-3 space-y-1">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-xs text-text-tertiary">Theme</span>
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-xs text-text-tertiary">Notifications</span>
            <NotificationBell />
          </div>
          <button
            onClick={async () => {
              const { createClient } = await import("@/lib/supabase/client");
              const supabase = createClient();
              await supabase.auth.signOut();
              window.location.href = "/login";
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 transform border-r border-border-default bg-bg-primary transition-transform duration-200 md:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-14 items-center border-b border-border-default px-6">
          <Link href="/dashboard" className="text-xl font-bold text-brand-500">
            Roam
          </Link>
        </div>
        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-200"
                    : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main
        id="main-content"
        className={cn(
          "flex-1 overflow-y-auto pb-16 pt-14 md:pb-0",
          isDemoMode ? "md:pt-10" : "md:pt-0"
        )}
      >
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border-default bg-bg-primary md:hidden">
        <div className="flex justify-around py-2">
          {navItems.slice(0, 5).map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-3 py-1 text-xs transition-colors",
                  isActive ? "text-brand-500" : "text-text-tertiary hover:text-text-primary"
                )}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function InnerShell({ children }: { children: ReactNode }) {
  const { isDemoMode } = useDemo();
  return (
    <NotificationsProvider demo={isDemoMode}>
      <ToastProvider>
        <Shell>{children}</Shell>
      </ToastProvider>
    </NotificationsProvider>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <DemoProvider>
      <UserProvider>
        <InnerShell>{children}</InnerShell>
      </UserProvider>
    </DemoProvider>
  );
}
