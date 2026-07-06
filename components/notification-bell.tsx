"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/use-notifications";
import { AnimatePresence, motion } from "framer-motion";

export function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, timeAgo } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-md p-2 text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white leading-none">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-border-default bg-bg-primary shadow-lg z-50"
          >
            <div className="flex items-center justify-between border-b border-border-default px-4 py-3">
              <h3 className="text-sm font-semibold text-text-primary">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-brand-500 hover:text-brand-600 transition-colors"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center px-4 py-8 text-center">
                  <Bell className="mb-2 h-8 w-8 text-text-tertiary" />
                  <p className="text-sm text-text-secondary">No notifications yet</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div key={notif.id} className="px-1">
                    <Link
                      href={notif.link ?? "#"}
                      onClick={() => {
                        if (!notif.read) markAsRead(notif.id);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex items-start gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                        notif.read
                          ? "hover:bg-bg-secondary"
                          : "bg-brand-50 dark:bg-brand-900/20 hover:bg-brand-100 dark:hover:bg-brand-900/30"
                      )}
                    >
                      <span className="mt-0.5 text-base leading-none">{notif.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "font-medium truncate",
                              notif.read ? "text-text-primary" : "text-text-primary"
                            )}
                          >
                            {notif.title}
                          </span>
                          <span className="shrink-0 text-xs text-text-tertiary">
                            {timeAgo(notif.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-text-secondary line-clamp-2">
                          {notif.description}
                        </p>
                      </div>
                    </Link>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
