"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Notification, NotificationType } from "@/types";

const NOTIFICATION_ICONS: Record<NotificationType, string> = {
  new_match: "🤝",
  new_message: "💬",
  quest_complete: "🎯",
  streak_reminder: "🔥",
  badge_earned: "🏆",
  meetup_reminder: "📅",
};

function generateId(): string {
  return `notif-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function createSampleNotifications(): Notification[] {
  const now = Date.now();
  return [
    {
      id: "sample-1",
      type: "new_match",
      title: "New Match!",
      description: "You matched with Priya. Say hi!",
      icon: NOTIFICATION_ICONS.new_match,
      link: "/matches/sample-1",
      read: false,
      createdAt: new Date(now - 300000).toISOString(),
    },
    {
      id: "sample-2",
      type: "new_message",
      title: "New Message",
      description: "Bibek sent you a message",
      icon: NOTIFICATION_ICONS.new_message,
      link: "/matches/sample-2",
      read: false,
      createdAt: new Date(now - 7200000).toISOString(),
    },
    {
      id: "sample-3",
      type: "quest_complete",
      title: "Quest Complete!",
      description: "You completed 'Meet 1 New Person'",
      icon: NOTIFICATION_ICONS.quest_complete,
      link: "/quests",
      read: true,
      createdAt: new Date(now - 86400000).toISOString(),
    },
    {
      id: "sample-4",
      type: "streak_reminder",
      title: "Streak at Risk",
      description: "Complete a hangout today to keep your 4-day streak!",
      icon: NOTIFICATION_ICONS.streak_reminder,
      link: "/dashboard",
      read: false,
      createdAt: new Date(now - 86400000 * 2).toISOString(),
    },
    {
      id: "sample-5",
      type: "badge_earned",
      title: "Badge Earned!",
      description: "You earned the 'Social Butterfly' badge",
      icon: NOTIFICATION_ICONS.badge_earned,
      link: "/profile",
      read: true,
      createdAt: new Date(now - 86400000 * 5).toISOString(),
    },
  ];
}

interface NotificationsContextValue {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notif: Omit<Notification, "id" | "read" | "createdAt" | "icon"> & { type: NotificationType }) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotification: (id: string) => void;
  timeAgo: (dateStr: string) => string;
}

const NotificationsContext = createContext<NotificationsContextValue>({
  notifications: [],
  unreadCount: 0,
  addNotification: () => {},
  markAsRead: () => {},
  markAllAsRead: () => {},
  clearNotification: () => {},
  timeAgo: () => "",
});

export function NotificationsProvider({ children, demo = false }: { children: ReactNode; demo?: boolean }) {
  const [notifications, setNotifications] = useState<Notification[]>(() =>
    demo ? createSampleNotifications() : []
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const addNotification = useCallback(
    (notif: Omit<Notification, "id" | "read" | "createdAt" | "icon"> & { type: NotificationType }) => {
      const newNotif: Notification = {
        id: generateId(),
        type: notif.type,
        title: notif.title,
        description: notif.description,
        icon: NOTIFICATION_ICONS[notif.type],
        link: notif.link,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [newNotif, ...prev]);
    },
    []
  );

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearNotification,
        timeAgo,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
