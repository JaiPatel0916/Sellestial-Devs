import mongoose from "mongoose";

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

