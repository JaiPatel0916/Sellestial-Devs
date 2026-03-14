import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    message: { type: String, required: true, trim: true },
    plan: { type: String, trim: true },
    price: { type: String, trim: true },
    source: { type: String, trim: true },
    status: { type: String, enum: ["new", "in_progress", "closed"], default: "new" },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

contactSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("Contact", contactSchema);

