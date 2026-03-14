import mongoose from "mongoose";

const pricingPlanSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    price: { type: Number, default: null },
    currency: { type: String, default: "INR", uppercase: true },
    billingInterval: { type: String, enum: ["one-time", "monthly", "annual"], default: "one-time" },
    features: { type: [String], default: [] },
    highlight: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

pricingPlanSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("PricingPlan", pricingPlanSchema);

