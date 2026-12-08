import { Router } from "express";
import Movie from "../models/Movie.js";
import Viewing from "../models/Viewing.js";
import { requireOwner } from "../middleware/auth.js";
import { normalize } from "../utils/security.js";

const router = Router();
const publicMovie = (movie, count = 0, latestViewedAt) => ({
  ...movie.toObject(),
  id: movie.id,
  status: movie.status === "Watchlist" ? "Watchlist" : (count > 1 || movie.status === "Re-watched" ? "Re-watched" : "Watched"),
  date: latestViewedAt ? new Date(latestViewedAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : undefined,
});

router.get("/", async (req, res, next) => {
  try {
    const movies = await Movie.find().lean();
    const viewings = await Viewing.find().sort({ watchedAt: -1 }).lean();
    const history = new Map();
    for (const viewing of viewings) {
      const key = String(viewing.movieId);
      const current = history.get(key) || { count: 0, latestViewedAt: viewing.watchedAt };
      current.count += 1;
      history.set(key, current);
    }
    movies.sort((a, b) => new Date(history.get(String(b._id))?.latestViewedAt || b.updatedAt) - new Date(history.get(String(a._id))?.latestViewedAt || a.updatedAt));
    res.json({ movies: movies.map((movie) => { const viewed = history.get(String(movie._id)); return publicMovie({ toObject: () => movie, id: movie._id }, viewed?.count || 0, viewed?.latestViewedAt); }) });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: "Movie not found" });
    const viewings = await Viewing.find({ movieId: movie.id }).sort({ watchedAt: -1 });
    res.json({ movie: publicMovie(movie, viewings.length, viewings[0]?.watchedAt) });
  } catch (error) { next(error); }
});

router.post("/", requireOwner, async (req, res, next) => {
  try {
    const { title, year, genre, rating, review, posterUrl, backdropUrl, tmdbId, status = "Watched" } = req.body;
    if (!title?.trim() || !genre?.trim()) return res.status(400).json({ message: "Title and genre are required" });
    const movie = await Movie.create({ title: title.trim(), normalizedTitle: normalize(title), year, genre: genre.trim(), rating, review, posterUrl, backdropUrl, tmdbId, status });
    if (status !== "Watchlist") await Viewing.create({ movieId: movie.id, watchedAt: new Date(), rating, review });
    res.status(201).json({ movie: publicMovie(movie, status === "Watchlist" ? 0 : 1, status === "Watchlist" ? undefined : new Date()) });
  } catch (error) { next(error); }
});

router.patch("/:id", requireOwner, async (req, res, next) => {
  try {
    const updates = { ...req.body };
    delete updates.id;
    delete updates._id;
    if (updates.title) { updates.title = updates.title.trim(); updates.normalizedTitle = normalize(updates.title); }
    const existing = await Movie.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Movie not found" });
    const movie = await Movie.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    const existingViewings = await Viewing.countDocuments({ movieId: movie.id });
    if (updates.status && updates.status !== "Watchlist" && existingViewings === 0) {
      await Viewing.create({ movieId: movie.id, watchedAt: new Date(), rating: movie.rating, review: movie.review });
    }
    const viewings = await Viewing.find({ movieId: movie.id }).sort({ watchedAt: -1 });
    res.json({ movie: publicMovie(movie, viewings.length, viewings[0]?.watchedAt) });
  } catch (error) { next(error); }
});

router.delete("/:id", requireOwner, async (req, res, next) => {
  try { await Promise.all([Movie.findByIdAndDelete(req.params.id), Viewing.deleteMany({ movieId: req.params.id })]); res.status(204).end(); }
  catch (error) { next(error); }
});

router.post("/:id/viewings", requireOwner, async (req, res, next) => {
  try { const viewing = await Viewing.create({ movieId: req.params.id, ...req.body }); await Movie.findByIdAndUpdate(req.params.id, { status: "Re-watched" }, { runValidators: true }); res.status(201).json({ viewing }); }
  catch (error) { next(error); }
});

router.get("/:id/viewings", requireOwner, async (req, res, next) => {
  try { res.json({ viewings: await Viewing.find({ movieId: req.params.id }).sort({ watchedAt: -1 }) }); }
  catch (error) { next(error); }
});

export default router;
