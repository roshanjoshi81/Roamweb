"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { INTEREST_TAGS, MAX_INTERESTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function InterestsPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggle = (label: string) => {
    setSelected((prev) =>
      prev.includes(label)
        ? prev.filter((i) => i !== label)
        : prev.length < MAX_INTERESTS
          ? [...prev, label]
          : prev
    );
  };

  const handleContinue = async () => {
    if (selected.length === 0) {
      setError("Select at least one interest");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/interests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interests: selected }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message || "Failed to save interests");
      }

      sessionStorage.setItem("roam_interests", JSON.stringify(selected));
      router.push("/style");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save interests");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">What are you into?</CardTitle>
          <CardDescription>
            Pick up to {MAX_INTERESTS} tags so we can find your people
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {INTEREST_TAGS.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => toggle(tag.label)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-all",
                  selected.includes(tag.label)
                    ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-200"
                    : "border-border-default bg-bg-primary text-text-secondary hover:border-border-hover"
                )}
              >
                <span>{tag.icon}</span>
                <span>{tag.label}</span>
              </button>
            ))}
          </div>

          <p className="text-xs text-text-tertiary text-center">
            {selected.length}/{MAX_INTERESTS} selected
          </p>

          {error && <p className="text-xs text-error text-center">{error}</p>}

          <Button
            onClick={handleContinue}
            loading={loading}
            className="w-full"
            disabled={selected.length === 0}
          >
            Continue
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
