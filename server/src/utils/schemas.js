import { z } from "zod";

const isBlank = (value) => value === "" || value === null || value === undefined;

const emptyToNull = (value) => (isBlank(value) ? null : value);

const numberFromString = (value) => {
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? value : parsed;
  }
  return value;
};

// A date-only value such as "2027-03-31" should stay valid through that whole day.
const dateFromString = (value) => {
  if (typeof value !== "string" || value === "") {
    return value;
  }
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T23:59:59.999Z` : value);
};

const trimToMax = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : value);

const requiredTrimmedString = (min, max) =>
  z.preprocess((value) => trimToMax(value, max), z.string().min(min).max(max));

/** Optional field where a blank string from a form means "not provided". */
const optionalText = (max) =>
  z.preprocess((value) => {
    const next = typeof value === "string" ? value.trim() : value;
    return isBlank(next) ? undefined : next;
  }, z.string().max(max).optional());

/** Optional metadata that is shortened, never rejected, when it runs long. */
const truncatedText = (max) =>
  z.preprocess((value) => {
    const next = trimToMax(value, max);
    return isBlank(next) ? undefined : next;
  }, z.string().max(max).optional());

const currencySchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{3}$/, "Use a three-letter currency code.")
  .default("INR")
  .transform((value) => value.toUpperCase());

export const pricingSchema = z
  .object({
    title: z.string().trim().min(2).max(80),
    summary: z.string().trim().min(8).max(220),
    price: z.preprocess(
      (value) => emptyToNull(numberFromString(value)),
      z.number().nonnegative().max(1_000_000_000).nullable()
    ),
    currency: currencySchema,
    billingInterval: z.enum(["one-time", "monthly", "annual"]).default("one-time"),
    features: z.array(z.string().trim().min(1).max(160)).min(1).max(40),
    highlight: z.boolean().default(false),
    active: z.boolean().default(true),
    sortOrder: z.preprocess(numberFromString, z.number().int().min(0).max(10000).default(0)),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().max(120).email(),
    password: z.string().min(8).max(200),
  })
  .strict();

const optionalNumber = (schema) =>
  z.preprocess((value) => emptyToNull(numberFromString(value)), schema.nullable().optional());

export const promoSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(4)
      .max(20)
      .regex(/^[A-Za-z0-9_-]+$/, "Use letters, numbers, hyphens, or underscores.")
      .transform((value) => value.toUpperCase()),
    type: z.enum(["percent", "fixed"]),
    amount: z.preprocess(numberFromString, z.number().positive()),
    currency: currencySchema,
    minSpend: optionalNumber(z.number().nonnegative()),
    maxRedemptions: optionalNumber(z.number().int().positive()),
    expiresAt: z.preprocess(
      (value) => emptyToNull(dateFromString(value)),
      z.date().nullable().optional()
    ),
    active: z.boolean().default(true),
    // Blank is kept so that an admin can clear existing notes.
    notes: z.string().trim().max(200).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.type === "percent" && value.amount > 100) {
      ctx.addIssue({ code: "custom", message: "Percent promo codes cannot exceed 100.", path: ["amount"] });
    }
  });

export const promoRedeemSchema = z
  .object({
    code: z.string().trim().min(4).max(20),
    orderTotal: z.preprocess(
      (value) => (isBlank(value) ? undefined : numberFromString(value)),
      z.number().nonnegative().optional()
    ),
  })
  .strict();

export const visitorSchema = z
  .object({
    sessionId: requiredTrimmedString(6, 120),
    path: requiredTrimmedString(1, 200),
    referrer: truncatedText(200),
    title: truncatedText(160),
    userAgent: truncatedText(220),
  })
  .strict();

export const contactSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().max(120).email(),
    phone: optionalText(30),
    message: z.string().trim().min(8).max(2000),
    plan: optionalText(80),
    price: optionalText(40),
    source: truncatedText(200),
    // Honeypot: hidden from people, so any value indicates an automated submission.
    website: z.string().max(200).optional(),
  })
  .strict();

export const CONTACT_STATUSES = ["new", "in_progress", "closed"];

export const contactStatusSchema = z
  .object({
    status: z.enum(CONTACT_STATUSES),
    notes: z.string().trim().max(500).optional(),
  })
  .strict();
