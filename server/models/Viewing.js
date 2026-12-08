import mongoose from "mongoose";

const viewingSchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true, index: true },
  watchedAt: { type: Date, required: true, default: Date.now },
  note: { type: String, trim: true, maxlength: 2000 },
  rating: { type: Number, min: 0, max: 10 },
  review: { type: String, trim: true, maxlength: 2000 },
}, { timestamps: true });

export default mongoose.model("Viewing", viewingSchema);
