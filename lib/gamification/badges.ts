export type BadgeId =
  | "STREAK_4"
  | "STREAK_8"
  | "STREAK_12"
  | "FIRST_HANGOUT"
  | "FIFTH_HANGOUT"
  | "TENTH_HANGOUT"
  | "FIRST_VERIFICATION"
  | "FIRST_RATING"
  | "PHOTO_UPLOADED"
  | "SOCIAL_BUTTERFLY"
  | "EXPLORER";

export interface BadgeDefinition {
  id: BadgeId;
  name: string;
  description: string;
  icon: string;
  requiredCount: number;
  currentCount: number;
  earned: boolean;
  earnedAt?: string;
}

export interface BadgeCheckResult {
  id: BadgeId;
  name: string;
  description: string;
  icon: string;
  requiredCount: number;
  currentCount: number;
  earned: boolean;
}

export interface UserBadgeStats {
  currentStreak: number;
  totalHangouts: number;
  isVerified: boolean;
  trustScore: number;
  photosCount: number;
  distinctPlacesCount: number;
}

export function getBadgeDefinitions(
  stats: UserBadgeStats,
  earnedBadgeIds?: BadgeId[],
  earnedDates?: Record<string, string>
): BadgeDefinition[] {
  const badges: BadgeDefinition[] = [
    {
      id: "STREAK_4",
      name: "4-Week Streak",
      description: "Maintain a 4-week hangout streak",
      icon: "🔥",
      requiredCount: 4,
      currentCount: Math.min(stats.currentStreak, 4),
      earned: (earnedBadgeIds ?? []).includes("STREAK_4") || stats.currentStreak >= 4,
      earnedAt: earnedDates?.["STREAK_4"],
    },
    {
      id: "STREAK_8",
      name: "8-Week Streak",
      description: "Maintain an 8-week hangout streak",
      icon: "⚡",
      requiredCount: 8,
      currentCount: Math.min(stats.currentStreak, 8),
      earned: (earnedBadgeIds ?? []).includes("STREAK_8") || stats.currentStreak >= 8,
      earnedAt: earnedDates?.["STREAK_8"],
    },
    {
      id: "STREAK_12",
      name: "12-Week Streak",
      description: "Maintain a 12-week hangout streak",
      icon: "💎",
      requiredCount: 12,
      currentCount: Math.min(stats.currentStreak, 12),
      earned: (earnedBadgeIds ?? []).includes("STREAK_12") || stats.currentStreak >= 12,
      earnedAt: earnedDates?.["STREAK_12"],
    },
    {
      id: "FIRST_HANGOUT",
      name: "First Hangout",
      description: "Complete your first hangout",
      icon: "🎉",
      requiredCount: 1,
      currentCount: Math.min(stats.totalHangouts, 1),
      earned: (earnedBadgeIds ?? []).includes("FIRST_HANGOUT") || stats.totalHangouts >= 1,
      earnedAt: earnedDates?.["FIRST_HANGOUT"],
    },
    {
      id: "FIFTH_HANGOUT",
      name: "Fifth Hangout",
      description: "Complete 5 hangouts",
      icon: "⭐",
      requiredCount: 5,
      currentCount: Math.min(stats.totalHangouts, 5),
      earned: (earnedBadgeIds ?? []).includes("FIFTH_HANGOUT") || stats.totalHangouts >= 5,
      earnedAt: earnedDates?.["FIFTH_HANGOUT"],
    },
    {
      id: "TENTH_HANGOUT",
      name: "Tenth Hangout",
      description: "Complete 10 hangouts",
      icon: "🏆",
      requiredCount: 10,
      currentCount: Math.min(stats.totalHangouts, 10),
      earned: (earnedBadgeIds ?? []).includes("TENTH_HANGOUT") || stats.totalHangouts >= 10,
      earnedAt: earnedDates?.["TENTH_HANGOUT"],
    },
    {
      id: "FIRST_VERIFICATION",
      name: "Verified User",
      description: "Get your profile verified",
      icon: "✅",
      requiredCount: 1,
      currentCount: stats.isVerified ? 1 : 0,
      earned: (earnedBadgeIds ?? []).includes("FIRST_VERIFICATION") || stats.isVerified,
      earnedAt: earnedDates?.["FIRST_VERIFICATION"],
    },
    {
      id: "FIRST_RATING",
      name: "First Rating",
      description: "Rate your first hangout",
      icon: "📝",
      requiredCount: 1,
      currentCount: Math.min(stats.totalHangouts, 1),
      earned: (earnedBadgeIds ?? []).includes("FIRST_RATING") || stats.totalHangouts >= 1,
      earnedAt: earnedDates?.["FIRST_RATING"],
    },
    {
      id: "PHOTO_UPLOADED",
      name: "Photo Uploaded",
      description: "Upload a profile photo",
      icon: "📸",
      requiredCount: 1,
      currentCount: Math.min(stats.photosCount, 1),
      earned: (earnedBadgeIds ?? []).includes("PHOTO_UPLOADED") || stats.photosCount > 0,
      earnedAt: earnedDates?.["PHOTO_UPLOADED"],
    },
    {
      id: "SOCIAL_BUTTERFLY",
      name: "Social Butterfly",
      description: "Complete 5+ hangouts",
      icon: "🦋",
      requiredCount: 5,
      currentCount: Math.min(stats.totalHangouts, 5),
      earned: (earnedBadgeIds ?? []).includes("SOCIAL_BUTTERFLY") || stats.totalHangouts >= 5,
      earnedAt: earnedDates?.["SOCIAL_BUTTERFLY"],
    },
    {
      id: "EXPLORER",
      name: "Explorer",
      description: "Visit 3+ different places",
      icon: "🗺️",
      requiredCount: 3,
      currentCount: Math.min(stats.distinctPlacesCount, 3),
      earned: (earnedBadgeIds ?? []).includes("EXPLORER") || stats.distinctPlacesCount >= 3,
      earnedAt: earnedDates?.["EXPLORER"],
    },
  ];
  return badges;
}

export function checkEarnedBadges(stats: UserBadgeStats): BadgeCheckResult[] {
  return getBadgeDefinitions(stats).map((b) => {
    const newlyEarned = checkBadgeEarned(b.id, stats);
    return {
      id: b.id,
      name: b.name,
      description: b.description,
      icon: b.icon,
      requiredCount: b.requiredCount,
      currentCount: b.currentCount,
      earned: newlyEarned,
    };
  });
}

function checkBadgeEarned(id: BadgeId, stats: UserBadgeStats): boolean {
  switch (id) {
    case "STREAK_4": return stats.currentStreak >= 4;
    case "STREAK_8": return stats.currentStreak >= 8;
    case "STREAK_12": return stats.currentStreak >= 12;
    case "FIRST_HANGOUT": return stats.totalHangouts >= 1;
    case "FIFTH_HANGOUT": return stats.totalHangouts >= 5;
    case "TENTH_HANGOUT": return stats.totalHangouts >= 10;
    case "FIRST_VERIFICATION": return stats.isVerified;
    case "FIRST_RATING": return stats.totalHangouts >= 1;
    case "PHOTO_UPLOADED": return stats.photosCount > 0;
    case "SOCIAL_BUTTERFLY": return stats.totalHangouts >= 5;
    case "EXPLORER": return stats.distinctPlacesCount >= 3;
  }
}

export function getRecentlyEarnedBadges(
  badges: BadgeDefinition[],
  count = 3
): BadgeDefinition[] {
  return badges
    .filter((b) => b.earned && b.earnedAt)
    .sort((a, b) => {
      if (!a.earnedAt || !b.earnedAt) return 0;
      return new Date(b.earnedAt).getTime() - new Date(a.earnedAt).getTime();
    })
    .slice(0, count);
}
