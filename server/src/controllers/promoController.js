import PromoCode from "../models/PromoCode.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const normalizeCode = (code = "") => code.trim().toUpperCase();

const validatePromo = (promo, orderTotal) => {
  if (!promo) {
    return "Promo code not found";
  }

  if (!promo.active) {
    return "Promo code is inactive";
  }

  if (promo.expiresAt && promo.expiresAt.getTime() < Date.now()) {
    return "Promo code has expired";
  }

  if (promo.maxRedemptions && promo.timesRedeemed >= promo.maxRedemptions) {
    return "Promo code has reached its redemption limit";
  }

  if (promo.minSpend && orderTotal !== undefined && orderTotal < promo.minSpend) {
    return `Minimum spend is ${promo.minSpend}`;
  }

  if (promo.type === "percent" && promo.amount > 100) {
    return "Promo code percent value is invalid";
  }

  return null;
};

export const listPromosAdmin = asyncHandler(async (req, res) => {
  const promos = await PromoCode.find({}).sort({ createdAt: -1 });
  res.json({ promos });
});

export const createPromo = asyncHandler(async (req, res) => {
  const payload = { ...req.body, code: normalizeCode(req.body.code) };
  const promo = await PromoCode.create(payload);
  res.status(201).json({ promo });
});

export const updatePromo = asyncHandler(async (req, res) => {
  if (req.body.code) {
    req.body.code = normalizeCode(req.body.code);
  }

  const promo = await PromoCode.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!promo) {
    return res.status(404).json({ error: "Promo code not found" });
  }

  return res.json({ promo });
});

export const deletePromo = asyncHandler(async (req, res) => {
  const promo = await PromoCode.findByIdAndDelete(req.params.id);
  if (!promo) {
    return res.status(404).json({ error: "Promo code not found" });
  }

  return res.json({ success: true });
});

export const validatePromoPublic = asyncHandler(async (req, res) => {
  const code = normalizeCode(req.body.code);
  const orderTotal = req.body.orderTotal;

  const promo = await PromoCode.findOne({ code });
  const error = validatePromo(promo, orderTotal);

  if (error) {
    return res.status(400).json({ valid: false, error });
  }

  return res.json({
    valid: true,
    promo: {
      code: promo.code,
      type: promo.type,
      amount: promo.amount,
      currency: promo.currency,
      minSpend: promo.minSpend,
      expiresAt: promo.expiresAt,
    },
  });
});

export const redeemPromoPublic = asyncHandler(async (req, res) => {
  const code = normalizeCode(req.body.code);
  const orderTotal = req.body.orderTotal;

  const promo = await PromoCode.findOne({ code });
  const error = validatePromo(promo, orderTotal);

  if (error) {
    return res.status(400).json({ valid: false, error });
  }

  promo.timesRedeemed += 1;
  await promo.save();

  return res.json({ success: true });
});

