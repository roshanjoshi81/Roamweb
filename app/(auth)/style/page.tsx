"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HANGOUT_STYLES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function StylePage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [firstName] = useState(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("roam_name") ?? "";
    }
    return "";
  });
  const [interests] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("roam_interests");
      return stored ? JSON.parse(stored) as string[] : [];
    }
    return [];
  });

  const handleSubmit = async () => {
    if (!selected) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          interests,
          hangoutStyle: selected,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message ?? "Registration failed");
      }

      sessionStorage.removeItem("roam_name");
      sessionStorage.removeItem("roam_interests");
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">How do you like to meet people?</CardTitle>
          <CardDescription>
            This sets your default mode. You can always change it.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {HANGOUT_STYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setSelected(style.id)}
                className={cn(
                  "w-full rounded-lg border p-4 text-left transition-all",
                  selected === style.id
                    ? "border-brand-500 bg-brand-50 dark:bg-brand-900"
                    : "border-border-default hover:border-border-hover"
                )}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl">{style.icon}</span>
                  <div>
                    <p className="font-medium text-text-primary">{style.label}</p>
                    <p className="text-sm text-text-secondary">{style.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {error && <p className="text-xs text-error text-center">{error}</p>}

          <Button
            onClick={handleSubmit}
            loading={loading}
            className="w-full"
            disabled={!selected}
          >
            Start Roaming
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
