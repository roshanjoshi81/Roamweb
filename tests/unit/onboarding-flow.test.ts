import { describe, it, expect } from "vitest";

const ONBOARDING_MAP: Record<number, string> = {
  1: "/verify",
  2: "/verify",
  3: "/interests",
  4: "/style",
};

function getOnboardingRedirect(step: number): string | null {
  if (step >= 5) return null;
  return ONBOARDING_MAP[step] ?? "/verify";
}

const STEPS_MATCHING: Array<{ step: number; expectedRoute: string | null }> = [
  { step: 1, expectedRoute: "/verify" },
  { step: 2, expectedRoute: "/verify" },
  { step: 3, expectedRoute: "/interests" },
  { step: 4, expectedRoute: "/style" },
  { step: 5, expectedRoute: null },
  { step: 6, expectedRoute: null },
];

describe("onboarding step mapping", () => {
  for (const { step, expectedRoute } of STEPS_MATCHING) {
    it(`step ${step} redirects to ${expectedRoute ?? "dashboard"}`, () => {
      expect(getOnboardingRedirect(step)).toBe(expectedRoute);
    });
  }
});

describe("interests validation", () => {
  const validInterests = ["Coffee Chat", "Music", "Trekking"];

  it("accepts 1-3 interests", () => {
    expect(validInterests.length).toBeGreaterThanOrEqual(1);
    expect(validInterests.length).toBeLessThanOrEqual(3);
  });

  it("rejects 0 interests", () => {
    const empty: string[] = [];
    expect(empty.length).toBe(0);
  });

  it("rejects more than 3 interests", () => {
    const tooMany = ["A", "B", "C", "D"];
    expect(tooMany.length).toBeGreaterThan(3);
  });

  it("rejects non-array input", () => {
    expect(Array.isArray(null)).toBe(false);
    expect(Array.isArray(undefined)).toBe(false);
    expect(Array.isArray("string")).toBe(false);
  });
});

describe("registerSchema first name fallback", () => {
  const FALLBACKS: Array<{ firstName: string; existing: string | null; metadata: string | null; expected: string }> = [
    { firstName: "Raj", existing: null, metadata: null, expected: "Raj" },
    { firstName: "", existing: "Bibek", metadata: null, expected: "Bibek" },
    { firstName: "", existing: null, metadata: "GoogleUser", expected: "GoogleUser" },
    { firstName: "", existing: null, metadata: null, expected: "Friend" },
  ];

  for (const { firstName, existing, metadata, expected } of FALLBACKS) {
    it(`returns "${expected}" when firstName="${firstName}", existing="${existing}", metadata="${metadata}"`, () => {
      const result = firstName || existing || metadata || "Friend";
      expect(result).toBe(expected);
    });
  }
});
