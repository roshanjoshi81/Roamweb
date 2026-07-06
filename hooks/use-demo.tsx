"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { DEMO_USERS, type DemoUser } from "@/lib/demo";

const STORAGE_KEY = "roam_demo_user_id";

interface DemoContextValue {
  currentDemoUser: DemoUser | null;
  setDemoUserId: (id: string) => void;
  isDemoMode: boolean;
}

const DemoContext = createContext<DemoContextValue>({
  currentDemoUser: null,
  setDemoUserId: () => {},
  isDemoMode: false,
});

export function DemoProvider({ children }: { children: ReactNode }) {
  const [currentDemoUserId, setCurrentDemoUserId] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      const qs = new URLSearchParams(window.location.search);
      if (qs.get("demo") === "true") {
        return localStorage.getItem(STORAGE_KEY) ?? DEMO_USERS[0]?.id ?? null;
      }
    }
    return null;
  });

  const setDemoUserId = useCallback((id: string) => {
    localStorage.setItem(STORAGE_KEY, id);
    setCurrentDemoUserId(id);
  }, []);

  const currentDemoUser = currentDemoUserId
    ? DEMO_USERS.find((u) => u.id === currentDemoUserId) ?? null
    : null;

  return (
    <DemoContext.Provider
      value={{
        currentDemoUser,
        setDemoUserId,
        isDemoMode: currentDemoUserId !== null,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  return useContext(DemoContext);
}
