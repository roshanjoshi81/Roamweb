"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useDemo } from "@/hooks/use-demo";
import { getDemoSkinsForUser } from "@/lib/demo";
import { EmptyState } from "@/components/ui/empty-states";

const rarityColors: Record<string, string> = {
  common: "bg-skin-common/10 text-skin-common border-skin-common/20",
  uncommon: "bg-skin-uncommon/10 text-skin-uncommon border-skin-uncommon/20",
  rare: "bg-skin-rare/10 text-skin-rare border-skin-rare/20",
  ultra_rare: "bg-skin-ultra-rare/10 text-skin-ultra-rare border-skin-ultra-rare/20",
};

const rarityLabels: Record<string, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  ultra_rare: "Ultra Rare",
};

const defaultStats = [
  { rarity: "common", label: "Common" },
  { rarity: "uncommon", label: "Uncommon" },
  { rarity: "rare", label: "Rare" },
  { rarity: "ultra_rare", label: "Ultra Rare" },
];

export default function DiscoverPage() {
  const [skins, setSkins] = useState<Array<{
    skinName: string;
    rarity: string;
    level: string;
    placeName: string;
  }>>([]);
  const [collectionStats, setCollectionStats] = useState<Record<string, { count: number; total: number }>>({});
  const [loading, setLoading] = useState(true);

  const demo = useDemo();

  useEffect(() => {
    async function load() {
      try {
        if (demo.isDemoMode && demo.currentDemoUser) {
          const demoOwned = getDemoSkinsForUser(demo.currentDemoUser.id);
          const stats: Record<string, { count: number; total: number }> = {
            common: { count: 0, total: 9 },
            uncommon: { count: 0, total: 7 },
            rare: { count: 0, total: 5 },
            ultra_rare: { count: 0, total: 3 },
          };
          const parsedSkins = demoOwned.map((skin) => {
            const stat = stats[skin.rarity];
            if (stat) stat.count++;
            return {
              skinName: skin.name,
              rarity: skin.rarity,
              level: skin.level,
              placeName: skin.placeName,
            };
          });
          setSkins(parsedSkins);
          setCollectionStats(stats);
          setLoading(false);
          return;
        }

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from("users")
          .select("id")
          .eq("auth_user_id", user.id)
          .single();
        if (!profile) return;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: owned } = await (supabase.from("skin_collections") as any)
          .select("level, skin_id")
          .eq("user_id", profile.id);

        const skinIds = [...new Set((owned ?? []).map((sc: Record<string, unknown>) => sc.skin_id as string))];

        const { data: skinData } = skinIds.length > 0
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ? await (supabase.from("skins") as any).select("id, name, rarity, place_id").in("id", skinIds)
          : { data: [] as Array<{ id: string; name: string; rarity: string; place_id: string | null }> };

        const stats: Record<string, { count: number; total: number }> = {
          common: { count: 0, total: 9 },
          uncommon: { count: 0, total: 7 },
          rare: { count: 0, total: 5 },
          ultra_rare: { count: 0, total: 3 },
        };

        const parsedSkins = (owned ?? []).map((sc: Record<string, unknown>) => {
          const s = (skinData ?? []).find((s: Record<string, unknown>) => s.id === sc.skin_id);
          const rarity = s?.rarity ?? "common";
          if (stats[rarity]) stats[rarity].count++;
          return {
            skinName: (s?.name as string) ?? "Unknown Skin",
            rarity,
            level: sc.level as string,
            placeName: "Kathmandu",
          };
        });

        setSkins(parsedSkins);
        setCollectionStats(stats);
      } catch {
        // empty state
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [demo.isDemoMode, demo.currentDemoUser]);

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Discover</h1>
        <p className="text-sm text-text-secondary">
          Find new places and collect rare skins
        </p>
      </div>

      <div className="mb-6 grid grid-cols-4 gap-3">
        {defaultStats.map((cat) => {
          const stat = collectionStats[cat.rarity] ?? { count: 0, total: 0 };
          return (
            <div key={cat.rarity} className="rounded-lg border border-border-default p-3 text-center">
              <p className="tabular-nums text-lg font-bold text-text-primary">{stat.count}</p>
              <p className="text-xs text-text-secondary">{cat.label}</p>
            </div>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-bg-secondary" />
          ))}
        </div>
      ) : skins.length === 0 ? (
        <EmptyState
          icon={<Star className="h-12 w-12" />}
          title="No skins yet"
          description="Explore new places in Kathmandu to discover and collect skins!"
        />
      ) : (
        <div className="space-y-3">
          {skins.map((skin) => (
            <Card key={skin.skinName}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className={`rounded-lg border p-3 ${rarityColors[skin.rarity] ?? ""}`}>
                  <Star className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-text-primary">{skin.skinName}</h3>
                  <div className="mt-1 flex items-center gap-2 text-xs text-text-secondary">
                    <MapPin className="h-3 w-3" />
                    <span>{skin.placeName}</span>
                  </div>
                  <div className="mt-2 flex gap-1">
                    <Badge variant={skin.rarity === "ultra_rare" ? "warning" : "default"} className="text-xs">
                      {rarityLabels[skin.rarity] ?? skin.rarity}
                    </Badge>
                    <Badge variant={skin.level === "Mastered" ? "success" : "default"} className="text-xs">
                      {skin.level}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-sm">How Skins Work</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-text-secondary">
            <p><strong className="text-text-primary">Discovered</strong> — Visit the place</p>
            <p><strong className="text-text-primary">Upgraded</strong> — Visit + leave a verified review</p>
            <p><strong className="text-text-primary">Mastered</strong> — Visit + review + bring 3 friends</p>
            <p className="mt-2 text-xs text-text-tertiary">
              Skins cannot be bought. They can only be found by exploring real places.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
