export const DEMO_MODE_ENABLED = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export function isDemoMode(): boolean {
  if (typeof window !== "undefined") {
    return window.location.search.includes("demo=true") || DEMO_MODE_ENABLED;
  }
  return DEMO_MODE_ENABLED;
}

export {
  DEMO_USERS,
  DEMO_USER_INTERESTS,
  getDemoUserById,
  getDemoUserByAuthId,
  getOtherDemoUsers,
} from "./users";
export type { DemoUser } from "./users";

export {
  generateDemoMatches,
  getPersonalityPrompt,
} from "./matches";
export type { DemoMessage, DemoMatch } from "./matches";

export {
  getDemoSkinsForUser,
  getDemoPointsHistory,
  getDemoQuests,
  getDemoDailyQuests,
  getLeaderboard,
} from "./gamification";
export type { DemoPointsHistory, DemoSkin, DemoQuest } from "./gamification";

export {
  PERSONALITIES,
  getPersonality,
  categorizeMessage,
  pickResponse,
} from "./personalities";
export type { PersonalityConfig, PersonalityResponses } from "./personalities";

export {
  getCurrentPosition,
  getDistanceBetween,
  getAllPositions,
} from "./locations";

export {
  DEMO_CONVERSATIONS,
  getConversationStarter,
  getConversationStartersForUser,
} from "./conversations";
export type { ConversationThread } from "./conversations";
