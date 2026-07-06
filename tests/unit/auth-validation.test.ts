import { describe, it, expect } from "vitest";
import { phoneSchema, otpSchema, registerSchema } from "@/lib/validations/auth";

describe("phoneSchema", () => {
  it("accepts valid Nepali phone numbers", () => {
    const result = phoneSchema.safeParse({ phone: "+9779812345678" });
    expect(result.success).toBe(true);
  });

  it("rejects numbers without +977", () => {
    const result = phoneSchema.safeParse({ phone: "9812345678" });
    expect(result.success).toBe(false);
  });

  it("rejects empty numbers", () => {
    const result = phoneSchema.safeParse({ phone: "" });
    expect(result.success).toBe(false);
  });

  it("rejects short numbers", () => {
    const result = phoneSchema.safeParse({ phone: "+977123456" });
    expect(result.success).toBe(false);
  });
});

describe("otpSchema", () => {
  it("accepts 6-digit codes", () => {
    const result = otpSchema.safeParse({ phone: "+9779812345678", code: "123456" });
    expect(result.success).toBe(true);
  });

  it("rejects non-numeric codes", () => {
    const result = otpSchema.safeParse({ phone: "+9779812345678", code: "abc123" });
    expect(result.success).toBe(false);
  });

  it("rejects codes shorter than 6 digits", () => {
    const result = otpSchema.safeParse({ phone: "+9779812345678", code: "12345" });
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  it("accepts valid registration data", () => {
    const result = registerSchema.safeParse({
      firstName: "Raj",
      hangoutStyle: "targeted",
      interests: ["Coffee Chat", "Music"],
    });
    expect(result.success).toBe(true);
  });

  it("allows empty first name (server uses DB fallback)", () => {
    const result = registerSchema.safeParse({
      firstName: "",
      hangoutStyle: "targeted",
      interests: ["Coffee Chat"],
    });
    expect(result.success).toBe(true);
  });

  it("rejects more than 3 interests", () => {
    const result = registerSchema.safeParse({
      firstName: "Raj",
      hangoutStyle: "targeted",
      interests: ["A", "B", "C", "D"],
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid hangout styles", () => {
    const result = registerSchema.safeParse({
      firstName: "Raj",
      hangoutStyle: "invalid",
      interests: [],
    });
    expect(result.success).toBe(false);
  });
});
