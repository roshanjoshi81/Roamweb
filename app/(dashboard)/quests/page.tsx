"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { QuestCard } from "@/components/gamification/quest-card";
import { getActiveQuests } from "@/actions/gamification";
import { getDemoQuests, getDemoDailyQuests } from "@/lib/demo";
import { useDemo } from "@/hooks/use-demo";
import { Target, Sun, Calendar, Sparkles } from "lucide-react";

interface Quest {
  id: string;
  title: string;
  description: string;
  objectiveType: string;
  objectiveCount: number;
  progress: number;
  isComplete: boolean;
  rewardPoints: number;
  rewardSkin: string | null;
}

export default function QuestsPage() {
  const [weeklyQuests, setWeeklyQuests] = useState<Quest[]>([]);
  const [dailyQuests, setDailyQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const { isDemoMode, currentDemoUser } = useDemo();

  useEffect(() => {
    async function load() {
      try {
        if (isDemoMode && currentDemoUser) {
          const weekly = getDemoQuests(currentDemoUser.id);
          const daily = getDemoDailyQuests(currentDemoUser.id);
          const mapQuest = (q: { id: string; title: string; description: string; objectiveCount: number; progress: number; isComplete: boolean; rewardPoints: number }) => ({
            id: q.id,
            title: q.title,
            description: q.description,
            objectiveType: "count" as const,
            objectiveCount: q.objectiveCount,
            progress: q.progress,
            isComplete: q.isComplete,
            rewardPoints: q.rewardPoints,
            rewardSkin: null,
          });
          setWeeklyQuests(weekly.map(mapQuest));
          setDailyQuests(daily.map(mapQuest));
          setLoading(false);
          return;
        }
        const data = await getActiveQuests();
        setWeeklyQuests(data);
        setDailyQuests([]);
      } catch {
        // empty
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [isDemoMode, currentDemoUser]);

  const weeklyTotal = weeklyQuests.filter((q) => q.isComplete).reduce((s, q) => s + q.rewardPoints, 0);
  const dailyTotal = dailyQuests.filter((q) => q.isComplete).reduce((s, q) => s + q.rewardPoints, 0);
  const totalEarned = weeklyTotal + dailyTotal;

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Quests</h1>
        <p className="text-sm text-text-secondary">
          Complete quests to earn bonus points and rare rewards
        </p>
      </div>

      {totalEarned > 0 && (
        <Card className="mb-6 border-success/50 bg-success/5">
          <CardContent className="p-4 flex items-center justify-between">
            <span className="flex items-center gap-2 font-semibold text-success">
              <Sparkles className="h-4 w-4" />
              Total earned this week
            </span>
            <span className="font-bold text-success">+{totalEarned.toLocaleString()}</span>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-bg-secondary" />
          ))}
        </div>
      ) : (
        <>
          {dailyQuests.length > 0 && (
            <div className="mb-8">
              <div className="mb-3 flex items-center gap-2">
                <Sun className="h-5 w-5 text-yellow-500" />
                <h2 className="text-lg font-semibold text-text-primary">Daily Quests</h2>
                <span className="text-xs text-text-tertiary">Reset every 24h</span>
              </div>
              <div className="space-y-3">
                {dailyQuests.map((quest) => (
                  <div key={quest.id} className="animate-in fade-in slide-in-from-bottom-2" style={{ animationDuration: "300ms" }}>
                    <QuestCard
                      title={quest.title}
                      description={quest.description}
                      progress={quest.progress}
                      objectiveCount={quest.objectiveCount}
                      rewardPoints={quest.rewardPoints}
                      isComplete={quest.isComplete}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-brand-500" />
              <h2 className="text-lg font-semibold text-text-primary">Weekly Quests</h2>
              <span className="text-xs text-text-tertiary">Reset every Monday</span>
            </div>
            {weeklyQuests.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Target className="mx-auto h-12 w-12 text-text-tertiary mb-3" />
                  <h3 className="font-semibold text-text-primary mb-1">No active quests</h3>
                  <p className="text-sm text-text-secondary">
                    Check back next week for new quests and challenges!
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {weeklyQuests.map((quest) => (
                  <div key={quest.id} className="animate-in fade-in slide-in-from-bottom-2" style={{ animationDuration: "300ms" }}>
                    <QuestCard
                      title={quest.title}
                      description={quest.description}
                      progress={quest.progress}
                      objectiveCount={quest.objectiveCount}
                      rewardPoints={quest.rewardPoints}
                      isComplete={quest.isComplete}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
