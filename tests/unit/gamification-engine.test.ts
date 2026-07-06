import { describe, it, expect } from "vitest";
import { calculatePoints, getCurrentWeekNumber, getSeasonDates } from "@/lib/gamification/engine";

describe("calculatePoints", () => {
  it("returns 0 for hangouts under 5 minutes", () => {
    const result = calculatePoints({
      isNewPerson: true,
      timesMetPrevious: 0,
      isNewPlace: true,
      durationMinutes: 3,
      currentStreakWeeks: 0,
    });
    expect(result.totalPoints).toBe(0);
    expect(result.durationMultiplier).toBe(0);
  });

  it("awards max points for meeting new person at new place", () => {
    const result = calculatePoints({
      isNewPerson: true,
      timesMetPrevious: 0,
      isNewPlace: true,
      durationMinutes: 60,
      currentStreakWeeks: 0,
    });
    // BASE(100) * WHO(3) * WHERE(2) * DURATION(2) = 1200, no streak bonus
    expect(result.totalPoints).toBe(1200);
    expect(result.whoMultiplier).toBe(3);
    expect(result.whereMultiplier).toBe(2);
    expect(result.durationMultiplier).toBe(2);
    expect(result.streakBonus).toBe(0);
  });

  it("applies streak multiplier at 4 weeks", () => {
    const result = calculatePoints({
      isNewPerson: true,
      timesMetPrevious: 0,
      isNewPlace: true,
      durationMinutes: 60,
      currentStreakWeeks: 4,
    });
    // raw = 1200, streak 1.5x = 1800
    expect(result.totalPoints).toBe(1800);
    expect(result.streakMultiplier).toBe(1.5);
    expect(result.streakBonus).toBe(600);
  });

  it("applies streak multiplier at 8 weeks", () => {
    const result = calculatePoints({
      isNewPerson: true,
      timesMetPrevious: 0,
      isNewPlace: true,
      durationMinutes: 60,
      currentStreakWeeks: 8,
    });
    expect(result.totalPoints).toBe(2400);
    expect(result.streakMultiplier).toBe(2);
  });

  it("applies streak multiplier at 12 weeks", () => {
    const result = calculatePoints({
      isNewPerson: true,
      timesMetPrevious: 0,
      isNewPlace: true,
      durationMinutes: 60,
      currentStreakWeeks: 12,
    });
    expect(result.totalPoints).toBe(3600);
    expect(result.streakMultiplier).toBe(3);
  });

  it("reduces points for familiar people", () => {
    const result = calculatePoints({
      isNewPerson: false,
      timesMetPrevious: 3,
      isNewPlace: true,
      durationMinutes: 60,
      currentStreakWeeks: 0,
    });
    // BASE(100) * WHO(2) * WHERE(2) * DURATION(2) = 800
    expect(result.totalPoints).toBe(800);
    expect(result.whoMultiplier).toBe(2);
  });

  it("reduces points for frequently met people", () => {
    const result = calculatePoints({
      isNewPerson: false,
      timesMetPrevious: 10,
      isNewPlace: true,
      durationMinutes: 60,
      currentStreakWeeks: 0,
    });
    // BASE(100) * WHO(0.5) * WHERE(2) * DURATION(2) = 200
    expect(result.totalPoints).toBe(200);
    expect(result.whoMultiplier).toBe(0.5);
  });

  it("reduces points for familiar places", () => {
    const result = calculatePoints({
      isNewPerson: true,
      timesMetPrevious: 0,
      isNewPlace: false,
      durationMinutes: 60,
      currentStreakWeeks: 0,
    });
    // BASE(100) * WHO(3) * WHERE(1) * DURATION(2) = 600
    expect(result.totalPoints).toBe(600);
    expect(result.whereMultiplier).toBe(1);
  });

  it("scales points with short hangout (5-30 min)", () => {
    const result = calculatePoints({
      isNewPerson: true,
      timesMetPrevious: 0,
      isNewPlace: true,
      durationMinutes: 15,
      currentStreakWeeks: 0,
    });
    // BASE(100) * WHO(3) * WHERE(2) * DURATION(1) = 600
    expect(result.totalPoints).toBe(600);
    expect(result.durationMultiplier).toBe(1);
  });

  it("scales points with long hangout (over 120 min)", () => {
    const result = calculatePoints({
      isNewPerson: true,
      timesMetPrevious: 0,
      isNewPlace: true,
      durationMinutes: 150,
      currentStreakWeeks: 0,
    });
    // BASE(100) * WHO(3) * WHERE(2) * DURATION(3) = 1800
    expect(result.totalPoints).toBe(1800);
    expect(result.durationMultiplier).toBe(3);
  });
});

describe("getCurrentWeekNumber", () => {
  it("returns a positive integer", () => {
    const week = getCurrentWeekNumber();
    expect(Number.isInteger(week)).toBe(true);
    expect(week).toBeGreaterThanOrEqual(1);
    expect(week).toBeLessThanOrEqual(53);
  });
});

describe("getSeasonDates", () => {
  it("returns an object with start, end dates and name", () => {
    const season = getSeasonDates();
    expect(season.start).toBeInstanceOf(Date);
    expect(season.end).toBeInstanceOf(Date);
    expect(typeof season.name).toBe("string");
    expect(season.start < season.end).toBe(true);
  });

  it("returns a 3-month season", () => {
    const season = getSeasonDates();
    const diffMs = season.end.getTime() - season.start.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    expect(diffDays).toBeGreaterThanOrEqual(89);
    expect(diffDays).toBeLessThanOrEqual(92);
  });
});
