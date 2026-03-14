import mongoose from "mongoose";

const retentionDaysRaw = Number(process.env.VISITOR_RETENTION_DAYS || 3);
const retentionDays = Number.isFinite(retentionDaysRaw) && retentionDaysRaw > 0 ? retentionDaysRaw : 3;
const visitorRetentionSeconds = Math.floor(retentionDays * 24 * 60 * 60);

const visitorSchema = new mongoose.Schema(
  {
    sessionId: { type: String, index: true },
    path: { type: String, required: true },
    referrer: { type: String, default: "" },
    title: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    ipHash: { type: String, index: true },
    ipRaw: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

visitorSchema.index({ sessionId: 1, path: 1, createdAt: -1 });
visitorSchema.index({ createdAt: 1 }, { expireAfterSeconds: visitorRetentionSeconds, name: "visitor_ttl_createdAt" });

visitorSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("Visitor", visitorSchema);

