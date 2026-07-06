export const MAX_LEVEL = 100;
export const XP_PER_POINT = 10;

export function getLevelForXP(xp: number): number {
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  return Math.min(level, MAX_LEVEL);
}

export function getXPRangeForLevel(level: number): { min: number; max: number } {
  const min = (level - 1) ** 2 * 100;
  const max = level ** 2 * 100 - 1;
  return { min, max };
}

export function getNextLevelXPRequirement(level: number): number {
  return level ** 2 * 100;
}

export function getProgressToNextLevel(xp: number): number {
  const level = getLevelForXP(xp);
  if (level >= MAX_LEVEL) return 100;
  const { min, max } = getXPRangeForLevel(level);
  const progress = ((xp - min) / (max - min + 1)) * 100;
  return Math.min(100, Math.max(0, Math.round(progress)));
}

export function calculateXP(points: number): number {
  return points * XP_PER_POINT;
}
