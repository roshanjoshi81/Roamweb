import { z } from "zod";

export const phoneSchema = z.object({
  phone: z
    .string()
    .regex(/^\+977\d{10}$/, "Phone must be a valid Nepali number (+977XXXXXXXXXX)"),
});

export const otpSchema = z.object({
  phone: z.string(),
  code: z.string().length(6, "OTP must be 6 digits").regex(/^\d{6}$/, "OTP must be numeric"),
});

export const registerSchema = z.object({
  firstName: z
    .string()
    .max(50, "Name must be under 50 characters")
    .regex(/^[a-zA-Z\s-]*$/, "Name can only contain letters, spaces, and hyphens")
    .optional()
    .default(""),
  interests: z
    .array(z.string())
    .min(1, "Select at least 1 interest")
    .max(3, "Select up to 3 interests"),
  hangoutStyle: z.enum(["targeted", "open", "broadcast"]),
});

export const messageSchema = z.object({
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(500, "Message must be under 500 characters")
    .refine(
      (val) => !/[+\s]?(977|98|97)\d{8,10}/.test(val),
      "Sharing phone numbers is not allowed before meeting"
    )
    .refine(
      (val) => !/@\w+\.\w+/.test(val),
      "Sharing social media handles is not allowed before meeting"
    ),
});

export const reportSchema = z.object({
  category: z.enum(["fake_profile", "inappropriate", "harassment", "no_show", "other"]),
  description: z.string().max(500).optional(),
});

export const meetupSchema = z.object({
  placeId: z.string().uuid(),
  scheduledAt: z.string().datetime(),
});

export const checkInSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  qrCode: z.string().optional(),
});

export const ratingSchema = z.object({
  rateeId: z.string().uuid(),
  score: z.boolean(),
  comment: z.string().max(200).optional(),
});
