import { DEMO_USERS } from "./users";
import { getLevelForXP, calculateXP } from "@/lib/gamification/levels";
import { getBadgeDefinitions, type UserBadgeStats } from "@/lib/gamification/badges";

export interface DemoPointsHistory {
  id: string;
  userId: string;
  points: number;
  whoMultiplier: number;
  whereMultiplier: number;
  durationMultiplier: number;
  streakBonus: number;
  createdAt: string;
}

export interface DemoSkin {
  id: string;
  skinId: string;
  name: string;
  rarity: string;
  level: string;
  placeName: string;
  imageUrl: string | null;
  discoveredAt: string;
}

export interface DemoQuest {
  id: string;
  title: string;
  description: string;
  objectiveCount: number;
  progress: number;
  isComplete: boolean;
  rewardPoints: number;
}

export interface DemoLeaderboardEntry {
  rank: number;
  userId: string;
  firstName: string;
  photoUrl: string | null;
  points: number;
  hangoutCount: number;
  topSkin: string | null;
  level: number;
  xp: number;
  streak: number;
  badgesCount: number;
}

const DEMO_SKIN_POOL: Array<{ name: string; rarity: string; placeName: string }> = [
  { name: "Pulchowk Canteen", rarity: "common", placeName: "Pulchowk Campus" },
  { name: "Basantapur View", rarity: "uncommon", placeName: "Basantapur Durbar Square" },
  { name: "Garden Escape", rarity: "rare", placeName: "Garden of Dreams" },
  { name: "Hidden Alley", rarity: "ultra_rare", placeName: "Kathmandu Old Town" },
  { name: "Monastery Peace", rarity: "uncommon", placeName: "Boudhanath Stupa" },
  { name: "Rooftop Sunset", rarity: "rare", placeName: "Swayambhunath" },
  { name: "Lakeside Walk", rarity: "common", placeName: "Phewa Lake" },
  { name: "Café Corner", rarity: "common", placeName: "Jhamsikhel" },
];

const DEMO_SKIN_LEVELS = ["discovered", "upgraded", "mastered"];

export function getDemoSkinsForUser(userId: string): DemoSkin[] {
  const userIndex = DEMO_USERS.findIndex((u) => u.id === userId);
  if (userIndex === -1) return [];

  const count = 3 + (userIndex % 3);
  return DEMO_SKIN_POOL.slice(0, count).map((skin, i) => ({
    id: `demo-skin-${userId}-${i}`,
    skinId: `demo-skinref-${i}`,
    name: skin.name,
    rarity: skin.rarity,
    level: DEMO_SKIN_LEVELS[i % 3] ?? "discovered",
    placeName: skin.placeName,
    imageUrl: null,
    discoveredAt: new Date(Date.now() - (i + 1) * 7 * 86400000).toISOString(),
  }));
}

export function getDemoPointsHistory(userId: string): DemoPointsHistory[] {
  const user = DEMO_USERS.find((u) => u.id === userId);
  if (!user) return [];

  const entries: DemoPointsHistory[] = [];
  for (let i = 0; i < user.totalHangouts; i++) {
    const points = 200 + Math.floor(Math.random() * 800);
    entries.push({
      id: `demo-points-${userId}-${i}`,
      userId,
      points,
      whoMultiplier: i % 3 === 0 ? 3 : 2,
      whereMultiplier: i % 2 === 0 ? 2 : 1,
      durationMultiplier: i % 4 === 0 ? 3 : 2,
      streakBonus: i >= 4 ? 100 : 0,
      createdAt: new Date(Date.now() - (i + 1) * 3 * 86400000).toISOString(),
    });
  }
  return entries;
}

export function getDemoQuests(userId: string): DemoQuest[] {
  const quests: DemoQuest[] = [
    {
      id: `demo-quest-1-${userId}`,
      title: "Meet 1 New Person",
      description: "Complete a hangout with someone you've never met before",
      objectiveCount: 1,
      progress: 1,
      isComplete: true,
      rewardPoints: 500,
    },
    {
      id: `demo-quest-2-${userId}`,
      title: "Weekend Explorer",
      description: "Visit a new place this weekend",
      objectiveCount: 1,
      progress: 0,
      isComplete: false,
      rewardPoints: 300,
    },
    {
      id: `demo-quest-3-${userId}`,
      title: "Coffee Lover",
      description: "Have coffee with 2 different people",
      objectiveCount: 2,
      progress: 1,
      isComplete: false,
      rewardPoints: 400,
    },
  ];
  return quests;
}

export function getDemoDailyQuests(userId: string): DemoQuest[] {
  const quests: DemoQuest[] = [
    {
      id: `demo-daily-1-${userId}`,
      title: "Daily Check-In",
      description: "Open the app and check in",
      objectiveCount: 1,
      progress: 1,
      isComplete: true,
      rewardPoints: 50,
    },
    {
      id: `demo-daily-2-${userId}`,
      title: "Start a Conversation",
      description: "Send a message to a match",
      objectiveCount: 1,
      progress: 0,
      isComplete: false,
      rewardPoints: 75,
    },
    {
      id: `demo-daily-3-${userId}`,
      title: "Browse Places",
      description: "Explore 3 nearby places",
      objectiveCount: 3,
      progress: 1,
      isComplete: false,
      rewardPoints: 100,
    },
  ];
  return quests;
}

function getUserBadgesCount(userId: string): number {
  const user = DEMO_USERS.find((u) => u.id === userId);
  if (!user) return 0;
  const stats: UserBadgeStats = {
    currentStreak: user.currentStreak,
    totalHangouts: user.totalHangouts,
    isVerified: user.isVerified,
    trustScore: user.trustScore,
    photosCount: user.photos.length,
    distinctPlacesCount: Math.min(user.totalHangouts, 3),
  };
  return getBadgeDefinitions(stats).filter((b) => b.earned).length;
}

export function getLeaderboard(): DemoLeaderboardEntry[] {
  return DEMO_USERS.map((u, i) => ({
    rank: i + 1,
    userId: u.id,
    firstName: u.firstName,
    photoUrl: null,
    points: u.seasonPoints,
    hangoutCount: u.totalHangouts,
    topSkin: null,
    level: getLevelForXP(calculateXP(u.seasonPoints)),
    xp: calculateXP(u.seasonPoints),
    streak: u.currentStreak,
    badgesCount: getUserBadgesCount(u.id),
  }));
}
