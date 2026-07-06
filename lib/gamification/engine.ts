import { MULTIPLIERS, BASE_POINTS, STREAK_BONUSES } from "@/lib/constants";

export interface PointsInput {
  isNewPerson: boolean;
  timesMetPrevious: number;
  isNewPlace: boolean;
  durationMinutes: number;
  currentStreakWeeks: number;
}

export interface PointsResult {
  totalPoints: number;
  whoMultiplier: number;
  whereMultiplier: number;
  durationMultiplier: number;
  streakBonus: number;
  streakMultiplier: number;
}

export function calculatePoints(input: PointsInput): PointsResult {
  const { isNewPerson, timesMetPrevious, isNewPlace, durationMinutes, currentStreakWeeks } = input;

  let whoMultiplier: number;
  if (isNewPerson) {
    whoMultiplier = MULTIPLIERS.WHO.NEW_PERSON;
  } else if (timesMetPrevious <= 5) {
    whoMultiplier = MULTIPLIERS.WHO.MET_1_5;
  } else {
    whoMultiplier = MULTIPLIERS.WHO.MET_5_PLUS;
  }

  const whereMultiplier = isNewPlace
    ? MULTIPLIERS.WHERE.NEW_PLACE
    : MULTIPLIERS.WHERE.BEEN_BEFORE;

  let durationMultiplier: number;
  if (durationMinutes < 5) {
    durationMultiplier = MULTIPLIERS.HOW_LONG.UNDER_5;
  } else if (durationMinutes <= 30) {
    durationMultiplier = MULTIPLIERS.HOW_LONG._5_TO_30;
  } else if (durationMinutes <= 120) {
    durationMultiplier = MULTIPLIERS.HOW_LONG._30_TO_120;
  } else {
    durationMultiplier = MULTIPLIERS.HOW_LONG.OVER_120;
  }

  if (durationMultiplier === 0) {
    return {
      totalPoints: 0,
      whoMultiplier,
      whereMultiplier,
      durationMultiplier,
      streakBonus: 0,
      streakMultiplier: 1,
    };
  }

  let streakMultiplier = 1;
  if (currentStreakWeeks >= 12) {
    streakMultiplier = STREAK_BONUSES.WEEK_12;
  } else if (currentStreakWeeks >= 8) {
    streakMultiplier = STREAK_BONUSES.WEEK_8;
  } else if (currentStreakWeeks >= 4) {
    streakMultiplier = STREAK_BONUSES.WEEK_4;
  }

  const rawPoints = BASE_POINTS * whoMultiplier * whereMultiplier * durationMultiplier;
  const totalPoints = Math.round(rawPoints * streakMultiplier);
  const streakBonus = totalPoints - Math.round(rawPoints);

  return {
    totalPoints,
    whoMultiplier,
    whereMultiplier,
    durationMultiplier,
    streakBonus: Math.max(0, streakBonus),
    streakMultiplier,
  };
}

export function getCurrentWeekNumber(): number {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const diff = now.getTime() - startOfYear.getTime();
  return Math.ceil(diff / (7 * 24 * 60 * 60 * 1000));
}

export function getSeasonDates(): { start: Date; end: Date; name: string } {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  let startMonth: number;
  let seasonName: string;

  if (month < 3) {
    startMonth = 0;
    seasonName = "Winter";
  } else if (month < 6) {
    startMonth = 3;
    seasonName = "Spring";
  } else if (month < 9) {
    startMonth = 6;
    seasonName = "Summer";
  } else {
    startMonth = 9;
    seasonName = "Fall";
  }

  const start = new Date(year, startMonth, 1);
  const end = new Date(year, startMonth + 3, 0);

  return { start, end, name: `${seasonName} ${year}` };
}
