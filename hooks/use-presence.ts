"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useDemo } from "@/hooks/use-demo";
import { DEMO_USERS } from "@/lib/demo";

export type PresenceStatus = "online" | "away" | "offline";

const HEARTBEAT_INTERVAL = 30_000;
const AWAY_TIMEOUT = 120_000;

export function usePresence(userId: string | null) {
  const [presenceMap, setPresenceMap] = useState<Record<string, PresenceStatus>>({});
  const { isDemoMode } = useDemo();
  const statusRef = useRef<PresenceStatus>("online");
  const lastActivityRef = useRef<number>(0);
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>["channel"]> | null>(null);

  const updateActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    if (statusRef.current === "away") {
      statusRef.current = "online";
    }
  }, []);

  useEffect(() => {
    if (!userId) return;
    lastActivityRef.current = Date.now();

    const activityEvents = ["mousedown", "keydown", "touchstart", "scroll"];
    activityEvents.forEach((event) => {
      window.addEventListener(event, updateActivity);
    });

    if (isDemoMode) {
      const demoPresence: Record<string, PresenceStatus> = {};
      DEMO_USERS.forEach((u) => {
        if (u.id === userId) return;
        demoPresence[u.id] = u.isOnline ? "online" : "offline";
      });
      const onlineIds = Object.keys(demoPresence).filter((id) => demoPresence[id] === "online");
      if (onlineIds.length > 1) {
        demoPresence[onlineIds[1]!] = "away";
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPresenceMap(demoPresence);

      const interval = setInterval(() => {
        setPresenceMap((prev) => {
          const next = { ...prev };
          const ids = Object.keys(next);
          if (ids.length > 0) {
            const randomId = ids[Math.floor(Math.random() * ids.length)]!;
            const statuses: PresenceStatus[] = ["online", "away", "offline"];
            next[randomId] = statuses[Math.floor(Math.random() * statuses.length)]!;
          }
          return next;
        });
      }, 15000);

      return () => {
        clearInterval(interval);
        activityEvents.forEach((event) => {
          window.removeEventListener(event, updateActivity);
        });
      };
    }

    const supabase = createClient();
    const channel = supabase.channel("presence", {
      config: { broadcast: { self: false } },
    });

    channel.on("broadcast", { event: "presence" }, (payload) => {
      const { userId: otherId, status } = payload.payload as { userId: string; status: PresenceStatus };
      setPresenceMap((prev) => ({ ...prev, [otherId]: status }));
    });

    channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.send({
          type: "broadcast",
          event: "presence",
          payload: { userId, status: "online" },
        }).catch(() => {});
      }
    });

    channelRef.current = channel;

    const heartbeat = setInterval(async () => {
      try {
        const now = Date.now();
        const inactiveFor = now - lastActivityRef.current;
        const newStatus: PresenceStatus = inactiveFor >= AWAY_TIMEOUT ? "away" : "online";
        statusRef.current = newStatus;
        await channel.send({
          type: "broadcast",
          event: "presence",
          payload: { userId, status: newStatus },
        });
      } catch {
        // presence heartbeat failed silently
      }
    }, HEARTBEAT_INTERVAL);

    const handleBeforeUnload = () => {
      channel.send({
        type: "broadcast",
        event: "presence",
        payload: { userId, status: "offline" },
      }).catch(() => {});
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearInterval(heartbeat);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      supabase.removeChannel(channel);
      activityEvents.forEach((event) => {
        window.removeEventListener(event, updateActivity);
      });
    };
  }, [userId, isDemoMode, updateActivity]);

  return presenceMap;
}
