import mongoose from "mongoose";

const movieListSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 500 },
  color: { type: String, trim: true, maxlength: 30, default: "violet" },
  movieIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Movie" }],
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model("MovieList", movieListSchema);
