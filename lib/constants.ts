export const APP_NAME = "Roam";
export const APP_TAGLINE = "Find real friends, right now, near you.";
export const APP_DESCRIPTION =
  "The app that connects verified real people near you who are free right now. No swiping. No romance. Just real friendships.";

export const PHONE_COUNTRY_CODE = "+977";
export const PHONE_PATTERN = /^\+977\d{10}$/;
export const OTP_LENGTH = 6;

export const MAX_INTERESTS = 3;
export const MAX_MESSAGES_PRE_MEETUP = 10;
export const MIN_MESSAGES_FOR_MEETUP = 5;
export const MIN_HANGOUT_DURATION = 5;
export const MAX_MEETUP_DISTANCE_METERS = 2000;

export const STREAK_WINDOW_DAYS = 7;
export const SEASON_DURATION_MONTHS = 3;

export const BASE_POINTS = 100;

export const MULTIPLIERS = {
  WHO: {
    NEW_PERSON: 3,
    MET_1_5: 2,
    MET_5_PLUS: 0.5,
  },
  WHERE: {
    NEW_PLACE: 2,
    BEEN_BEFORE: 1,
  },
  HOW_LONG: {
    UNDER_5: 0,
    _5_TO_30: 1,
    _30_TO_120: 2,
    OVER_120: 3,
  },
} as const;

export const STREAK_BONUSES = {
  WEEK_4: 1.5,
  WEEK_8: 2.0,
  WEEK_12: 3.0,
} as const;

export const SKIN_RARITY = {
  COMMON: "common",
  UNCOMMON: "uncommon",
  RARE: "rare",
  ULTRA_RARE: "ultra_rare",
} as const;

export const SKIN_RARITY_COLORS: Record<string, string> = {
  common: "text-gray-400",
  uncommon: "text-green-400",
  rare: "text-blue-400",
  ultra_rare: "text-yellow-400",
};

export const SKIN_RARITY_LABELS: Record<string, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  ultra_rare: "Ultra Rare",
};

export const INTEREST_TAGS = [
  { id: "coffee-chat", label: "Coffee Chat", icon: "☕", category: "casual" },
  { id: "explore-city", label: "Explore the City", icon: "🏔️", category: "adventure" },
  { id: "beer-buddy", label: "Beer Buddy", icon: "🍺", category: "social" },
  { id: "gym-partner", label: "Gym Partner", icon: "💪", category: "fitness" },
  { id: "study-session", label: "Study Session", icon: "📚", category: "academic" },
  { id: "music", label: "Music", icon: "🎵", category: "hobby" },
  { id: "art", label: "Art", icon: "🎨", category: "hobby" },
  { id: "food-explorer", label: "Food Explorer", icon: "🍜", category: "casual" },
  { id: "games", label: "Games", icon: "🎮", category: "hobby" },
] as const;

export const HANGOUT_STYLES = [
  { id: "targeted", label: "Targeted", icon: "🎯", description: "I prefer picking one person at a time. Only they know." },
  { id: "open", label: "Open Status", icon: "🟢", description: "I'm open to requests from people nearby." },
  { id: "broadcast", label: "Broadcast", icon: "📢", description: "I want to post and see who's interested." },
] as const;

export const VERIFICATION_CATEGORIES = [
  { id: "fake_profile", label: "Fake Profile" },
  { id: "inappropriate", label: "Inappropriate Content" },
  { id: "harassment", label: "Harassment" },
  { id: "no_show", label: "No Show" },
  { id: "other", label: "Other" },
] as const;
