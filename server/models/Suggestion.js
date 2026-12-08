import mongoose from "mongoose";

const suggestionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 500 },
  normalizedTitle: { type: String, required: true, index: true },
  status: { type: String, enum: ["new", "reviewed", "dismissed"], default: "new", index: true },
  requestHash: { type: String, select: false },
}, { timestamps: true });

export default mongoose.model("Suggestion", suggestionSchema);
