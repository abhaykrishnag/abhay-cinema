import mongoose from "mongoose";

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  normalizedTitle: { type: String, required: true, index: true },
  year: { type: Number, min: 1888, max: 3000 },
  genre: { type: String, required: true, trim: true, maxlength: 60 },
  status: { type: String, enum: ["Watchlist", "Watched", "Re-watched"], default: "Watched" },
  rating: { type: Number, min: 0, max: 10 },
  review: { type: String, trim: true, maxlength: 2000 },
  posterUrl: { type: String, trim: true },
  backdropUrl: { type: String, trim: true },
  tmdbId: { type: Number },
}, { timestamps: true });

export default mongoose.model("Movie", movieSchema);
