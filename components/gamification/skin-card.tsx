"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star } from "lucide-react";
import { cn } from "@/lib/utils";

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

interface SkinCardProps {
  name: string;
  rarity: string;
  level: string;
  placeName?: string;
}

export function SkinCard({ name, rarity, level, placeName }: SkinCardProps) {
  const levelColor = level === "mastered" ? "success" : level === "upgraded" ? "brand" : "default";

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className={cn("rounded-lg border p-3", rarityColors[rarity] ?? "")}>
          <Star className="h-6 w-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-text-primary">{name}</h3>
          {placeName && (
            <div className="mt-1 flex items-center gap-1 text-xs text-text-secondary">
              <MapPin className="h-3 w-3" />
              <span>{placeName}</span>
            </div>
          )}
          <div className="mt-2 flex gap-1">
            <Badge
              variant={rarity === "ultra_rare" ? "warning" : rarity === "rare" ? "brand" : "default"}
              className="text-xs"
            >
              {rarityLabels[rarity] ?? rarity}
            </Badge>
            <Badge variant={levelColor as "success" | "brand" | "default"} className="text-xs">
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
