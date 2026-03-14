import { z } from "zod";

const emptyToUndefined = (value) => {
  if (value === "" || value === null || value === undefined) {
    return undefined;
  }
  return value;
};

const emptyToNull = (value) => {
  if (value === "" || value === null || value === undefined) {
    return null;
  }
  return value;
};

const numberFromString = (value) => {
  if (value === "" || value === null || value === undefined) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? value : parsed;
  }
  return value;
};

const dateFromString = (value) => {
  if (value === "" || value === null || value === undefined) {
    return value;
  }
  if (typeof value === "string") {
    return new Date(value);
  }
  return value;
};

const trimToMax = (value, max) => {
  if (typeof value !== "string") {
    return value;
  }
  return value.trim().slice(0, max);
};

const requiredTrimmedString = (min, max) =>
  z.preprocess((value) => trimToMax(value, max), z.string().min(min).max(max));

const optionalTrimmedString = (max) =>
  z
    .preprocess(
      (value) => {
        if (value === "" || value === null || value === undefined) {
          return undefined;
        }
        return trimToMax(value, max);
      },
      z.string().max(max)
    )
    .optional();

const currencySchema = z
  .string()
  .length(3)
  .default("INR")
  .transform((value) => value.toUpperCase());

export const pricingSchema = z
  .object({
    title: z.string().trim().min(2).max(80),
    summary: z.string().trim().min(8).max(220),
    price: z.preprocess(emptyToNull, z.preprocess(numberFromString, z.number().nonnegative()).nullable()),
    currency: currencySchema,
    billingInterval: z.enum(["one-time", "monthly", "annual"]).default("one-time"),
    features: z.array(z.string().trim().min(1)).min(1),
    highlight: z.boolean().default(false),
    active: z.boolean().default(true),
    sortOrder: z.preprocess(numberFromString, z.number().int().min(0)).default(0),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().email().max(120),
    password: z.string().min(8).max(200),
  })
  .strict();

const promoSchemaBase = z
  .object({
    code: z
      .string()
      .trim()
      .min(4)
      .max(20)
      .transform((value) => value.toUpperCase()),
    type: z.enum(["percent", "fixed"]),
    amount: z.preprocess(numberFromString, z.number().positive()),
    currency: currencySchema,
    minSpend: z
      .preprocess(emptyToNull, z.preprocess(numberFromString, z.number().nonnegative()).nullable())
      .optional(),
    maxRedemptions: z
      .preprocess(emptyToNull, z.preprocess(numberFromString, z.number().int().positive()).nullable())
      .optional(),
    expiresAt: z.preprocess(emptyToNull, z.preprocess(dateFromString, z.date()).nullable()).optional(),
    active: z.boolean().default(true),
    notes: z.preprocess(emptyToUndefined, z.string().trim().max(200)).optional(),
  })
  .strict();

export const promoSchema = promoSchemaBase.superRefine((value, ctx) => {
  if (value.type === "percent" && value.amount > 100) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Percent promo codes cannot exceed 100.",
      path: ["amount"],
    });
  }
});

export const promoRedeemSchema = z
  .object({
    code: z.string().trim().min(4).max(20),
    orderTotal: z.preprocess(emptyToUndefined, z.preprocess(numberFromString, z.number().nonnegative())).optional(),
  })
  .strict();

export const visitorSchema = z
  .object({
    sessionId: requiredTrimmedString(6, 120),
    path: requiredTrimmedString(1, 200),
    referrer: optionalTrimmedString(200),
    title: optionalTrimmedString(160),
    userAgent: optionalTrimmedString(220),
  })
  .strict();

export const contactSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(120),
    phone: z.preprocess(emptyToUndefined, z.string().trim().max(30)).optional(),
    message: z.string().trim().min(8).max(2000),
    plan: z.preprocess(emptyToUndefined, z.string().trim().max(80)).optional(),
    price: z.preprocess(emptyToUndefined, z.string().trim().max(40)).optional(),
    source: z.preprocess(emptyToUndefined, z.string().trim().max(200)).optional(),
  })
  .strict();

export const contactStatusSchema = z
  .object({
    status: z.enum(["new", "in_progress", "closed"]),
    notes: z.preprocess(emptyToUndefined, z.string().trim().max(500)).optional(),
  })
  .strict();

