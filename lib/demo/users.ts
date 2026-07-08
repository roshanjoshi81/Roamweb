export interface DemoUser {
  id: string;
  authUserId: string;
  firstName: string;
  username: string | null;
  hangoutStyle: "targeted" | "open" | "broadcast";
  trustScore: number;
  totalHangouts: number;
  totalFriends: number;
  currentStreak: number;
  longestStreak: number;
  seasonPoints: number;
  seasonRank: number | null;
  isOnline: boolean;
  presence: "online" | "away" | "offline";
  isVerified: boolean;
  onboardingStep: number;
  bio: string;
  age: number;
  occupation: string;
  personality: string;
  personalityType: string;
  latitude: number;
  longitude: number;
  photos: string[];
  interests: Array<{ id: string; label: string; icon: string; category: string }>;
}

export const DEMO_USERS: DemoUser[] = [
  {
    id: "demo-user-1",
    authUserId: "demo-auth-1",
    firstName: "Aanya",
    username: "@aanya",
    hangoutStyle: "open",
    trustScore: 4.8,
    totalHangouts: 12,
    totalFriends: 8,
    currentStreak: 4,
    longestStreak: 6,
    seasonPoints: 2450,
    seasonRank: 2,
    isOnline: true,
    presence: "online",
    isVerified: true,
    onboardingStep: 5,
    bio: "Coffee addict and pastry enthusiast. Always down to explore new cafés around Pulchowk.",
    age: 20,
    occupation: "Student, Pulchowk Engineering",
    personality: "Friendly, talkative, adventurous with food",
    personalityType: "aanya",
    latitude: 27.6782,
    longitude: 85.3183,
    photos: [],
    interests: [
      { id: "interest-1", label: "Coffee Chat", icon: "☕", category: "casual" },
      { id: "interest-2", label: "Food Explorer", icon: "🍜", category: "casual" },
      { id: "interest-3", label: "Music", icon: "🎵", category: "hobby" },
    ],
  },
  {
    id: "demo-user-2",
    authUserId: "demo-auth-2",
    firstName: "Bibek",
    username: "@bibek",
    hangoutStyle: "targeted",
    trustScore: 4.5,
    totalHangouts: 8,
    totalFriends: 5,
    currentStreak: 3,
    longestStreak: 5,
    seasonPoints: 1800,
    seasonRank: 4,
    isOnline: true,
    presence: "away",
    isVerified: true,
    onboardingStep: 5,
    bio: "Football player for college team. Gym 5x a week. Looking for workout buddies.",
    age: 21,
    occupation: "Student, Sports Science",
    personality: "Energetic, disciplined, competitive but friendly",
    personalityType: "bibek",
    latitude: 27.6801,
    longitude: 85.3205,
    photos: [],
    interests: [
      { id: "interest-4", label: "Gym Partner", icon: "💪", category: "fitness" },
      { id: "interest-5", label: "Beer Buddy", icon: "🍺", category: "social" },
      { id: "interest-6", label: "Games", icon: "🎮", category: "hobby" },
    ],
  },
  {
    id: "demo-user-3",
    authUserId: "demo-auth-3",
    firstName: "Diya",
    username: "@diya",
    hangoutStyle: "broadcast",
    trustScore: 4.9,
    totalHangouts: 15,
    totalFriends: 10,
    currentStreak: 6,
    longestStreak: 8,
    seasonPoints: 3100,
    seasonRank: 1,
    isOnline: true,
    presence: "online",
    isVerified: true,
    onboardingStep: 5,
    bio: "Photography student who loves street art and hidden corners of Kathmandu.",
    age: 19,
    occupation: "Student, Fine Arts",
    personality: "Creative, observant, calm, great listener",
    personalityType: "diya",
    latitude: 27.6765,
    longitude: 85.3169,
    photos: [],
    interests: [
      { id: "interest-7", label: "Art", icon: "🎨", category: "hobby" },
      { id: "interest-8", label: "Explore the City", icon: "🏔️", category: "adventure" },
      { id: "interest-9", label: "Music", icon: "🎵", category: "hobby" },
    ],
  },
  {
    id: "demo-user-4",
    authUserId: "demo-auth-4",
    firstName: "Eeshit",
    username: "@eeshit",
    hangoutStyle: "targeted",
    trustScore: 4.2,
    totalHangouts: 5,
    totalFriends: 4,
    currentStreak: 2,
    longestStreak: 3,
    seasonPoints: 900,
    seasonRank: 7,
    isOnline: false,
    presence: "offline",
    isVerified: true,
    onboardingStep: 5,
    bio: "Building a startup. Love discussing tech, ideas, and grabbing coffee between meetings.",
    age: 23,
    occupation: "Founder, Tech Startup",
    personality: "Ambitious, curious, loves deep conversations",
    personalityType: "eeshit",
    latitude: 27.6758,
    longitude: 85.3192,
    photos: [],
    interests: [
      { id: "interest-1", label: "Coffee Chat", icon: "☕", category: "casual" },
      { id: "interest-6", label: "Games", icon: "🎮", category: "hobby" },
      { id: "interest-10", label: "Study Session", icon: "📚", category: "academic" },
    ],
  },
  {
    id: "demo-user-5",
    authUserId: "demo-auth-5",
    firstName: "Priya",
    username: "@priya",
    hangoutStyle: "open",
    trustScore: 4.6,
    totalHangouts: 10,
    totalFriends: 7,
    currentStreak: 5,
    longestStreak: 7,
    seasonPoints: 2200,
    seasonRank: 3,
    isOnline: true,
    presence: "online",
    isVerified: true,
    onboardingStep: 5,
    bio: "Book club organizer. Love quiet evenings with a good book and great conversation.",
    age: 22,
    occupation: "Student, English Literature",
    personality: "Introverted but warm, thoughtful, great conversationalist once comfortable",
    personalityType: "priya",
    latitude: 27.6795,
    longitude: 85.3177,
    photos: [],
    interests: [
      { id: "interest-10", label: "Study Session", icon: "📚", category: "academic" },
      { id: "interest-7", label: "Art", icon: "🎨", category: "hobby" },
      { id: "interest-1", label: "Coffee Chat", icon: "☕", category: "casual" },
    ],
  },
];

export const DEMO_USER_INTERESTS = [
  { id: "interest-1", label: "Coffee Chat", icon: "☕", category: "casual" },
  { id: "interest-2", label: "Food Explorer", icon: "🍜", category: "casual" },
  { id: "interest-3", label: "Music", icon: "🎵", category: "hobby" },
  { id: "interest-4", label: "Gym Partner", icon: "💪", category: "fitness" },
  { id: "interest-5", label: "Beer Buddy", icon: "🍺", category: "social" },
  { id: "interest-6", label: "Games", icon: "🎮", category: "hobby" },
  { id: "interest-7", label: "Art", icon: "🎨", category: "hobby" },
  { id: "interest-8", label: "Explore the City", icon: "🏔️", category: "adventure" },
  { id: "interest-9", label: "Music", icon: "🎵", category: "hobby" },
  { id: "interest-10", label: "Study Session", icon: "📚", category: "academic" },
];

export function getDemoUserById(id: string): DemoUser | undefined {
  return DEMO_USERS.find((u) => u.id === id);
}

export function getDemoUserByAuthId(authId: string): DemoUser | undefined {
  return DEMO_USERS.find((u) => u.authUserId === authId);
}

export function getOtherDemoUsers(currentId: string): DemoUser[] {
  return DEMO_USERS.filter((u) => u.id !== currentId);
}
