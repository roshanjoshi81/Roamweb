export interface User {
  id: string;
  authUserId: string;
  phone: string;
  firstName: string;
  hangoutStyle: "targeted" | "open" | "broadcast";
  trustScore: number;
  totalHangouts: number;
  totalFriends: number;
  currentStreak: number;
  longestStreak: number;
  seasonPoints: number;
  seasonRank: number | null;
  isOnline: boolean;
  isVerified: boolean;
  onboardingStep: number;
  photos: string[];
  interests: Interest[];
  theme: string | null;
  createdAt: string;
}

export interface Interest {
  id: string;
  label: string;
  icon: string;
  category: string;
}

export interface UserPublic {
  id: string;
  firstName: string;
  username?: string | null;
  photos: string[];
  interests: Interest[];
  distanceMeters: number;
  distanceLabel: string;
  isOnline: boolean;
  trustScore: number;
  hangoutCount: number;
}

export interface Match {
  id: string;
  initiatorId: string;
  recipientId: string;
  mode: "targeted" | "open" | "broadcast";
  status: "pending" | "matched" | "meeting_scheduled" | "verified" | "completed" | "cancelled";
  otherUser: UserPublic;
  createdAt: string;
}

export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  content: string;
  messageNum: number;
  createdAt: string;
}

export interface Hangout {
  id: string;
  matchId: string;
  placeId: string | null;
  place: Place | null;
  scheduledAt: string;
  verifiedAt: string | null;
  durationMinutes: number | null;
  status: "scheduled" | "selfie_pending" | "selfie_verified" | "in_progress" | "verified" | "cancelled" | "no_show";
  participants: HangoutParticipant[];
  createdAt: string;
}

export interface HangoutParticipant {
  userId: string;
  selfieUrl: string | null;
  checkInAt: string | null;
  confirmed: boolean;
}

export interface Place {
  id: string;
  name: string;
  description: string | null;
  category: string;
  latitude: number;
  longitude: number;
  address: string;
  skinRarity: string | null;
  distanceMeters?: number;
}

export interface Broadcast {
  id: string;
  userId: string;
  user: Pick<UserPublic, "id" | "firstName" | "photos">;
  content: string;
  tags: string[];
  interestedCount: number;
  createdAt: string;
}

export interface PointsRecord {
  id: string;
  userId: string;
  hangoutId: string | null;
  points: number;
  whoMultiplier: number;
  whereMultiplier: number;
  durationMultiplier: number;
  streakBonus: number;
  createdAt: string;
}

export interface Skin {
  id: string;
  name: string;
  description: string | null;
  placeId: string | null;
  placeName?: string;
  rarity: "common" | "uncommon" | "rare" | "ultra_rare";
  imageUrl: string | null;
}

export interface SkinCollection {
  id: string;
  userId: string;
  skinId: string;
  skin: Skin;
  level: "discovered" | "upgraded" | "mastered";
  discoveredAt: string;
  upgradedAt: string | null;
  masteredAt: string | null;
  reviewCount: number;
  friendCount: number;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  objectiveType: string;
  objectiveCount: number;
  progress: number;
  isComplete: boolean;
  rewardPoints: number;
  rewardSkin: Skin | null;
}

export interface Streak {
  currentStreak: number;
  longestStreak: number;
  weekNumber: number;
  lastHangoutWeek: number;
  atRisk: boolean;
}

export interface LevelInfo {
  level: number;
  xp: number;
  points: number;
  progress: number;
  nextLevelXP: number | null;
  currentLevelXP: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requiredCount: number;
  currentCount: number;
  earned: boolean;
  earnedAt?: string;
}

export interface Reward {
  id: string;
  points: number;
  type: "points" | "badge" | "skin";
  description: string;
  multiplierBreakdown?: string;
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  firstName: string;
  photoUrl: string | null;
  points: number;
  hangoutCount: number;
  topSkin: Skin | null;
  level?: number;
  xp?: number;
  streak?: number;
  badgesCount?: number;
}

export type NotificationType = "new_match" | "new_message" | "quest_complete" | "streak_reminder" | "badge_earned" | "meetup_reminder";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  icon: string;
  link?: string;
  read: boolean;
  createdAt: string;
}
