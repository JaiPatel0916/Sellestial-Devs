import PricingPlan from "../models/PricingPlan.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listPricingPublic = asyncHandler(async (req, res) => {
  const plans = await PricingPlan.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 });
  res.json({ plans });
});

export const listPricingAdmin = asyncHandler(async (req, res) => {
  const plans = await PricingPlan.find({}).sort({ sortOrder: 1, createdAt: 1 });
  res.json({ plans });
});

export const createPricing = asyncHandler(async (req, res) => {
  const plan = await PricingPlan.create(req.body);
  res.status(201).json({ plan });
});

export const updatePricing = asyncHandler(async (req, res) => {
  const plan = await PricingPlan.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!plan) {
    return res.status(404).json({ error: "Pricing plan not found" });
  }

  return res.json({ plan });
});

export const deletePricing = asyncHandler(async (req, res) => {
  const plan = await PricingPlan.findByIdAndDelete(req.params.id);

  if (!plan) {
    return res.status(404).json({ error: "Pricing plan not found" });
  }

  return res.json({ success: true });
});
