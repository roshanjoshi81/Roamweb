"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuestCardProps {
  title: string;
  description: string;
  progress: number;
  objectiveCount: number;
  rewardPoints: number;
  isComplete: boolean;
}

export function QuestCard({
  title,
  description,
  progress,
  objectiveCount,
  rewardPoints,
  isComplete,
}: QuestCardProps) {
  const pct = Math.min(100, Math.round((progress / objectiveCount) * 100));

  return (
    <Card
      className={cn(
        "transition-colors",
        isComplete ? "border-success/50 bg-success/5" : ""
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-brand-500 shrink-0" />
              <h3 className="font-semibold text-text-primary truncate">{title}</h3>
              {isComplete && (
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
              )}
            </div>
            <p className="mt-0.5 text-xs text-text-secondary">{description}</p>
          </div>
          <Badge variant="brand" className="shrink-0">
            +{rewardPoints}
          </Badge>
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-text-tertiary mb-1">
            <span>{isComplete ? "Complete!" : `${progress} / ${objectiveCount}`}</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-bg-tertiary overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                isComplete ? "bg-success" : "bg-brand-500"
              )}
              style={{ width: `${isComplete ? 100 : pct}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
