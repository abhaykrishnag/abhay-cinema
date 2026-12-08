import { Router } from "express";
import MovieList from "../models/MovieList.js";
import { requireOwner } from "../middleware/auth.js";

const router = Router();
router.get("/", async (req, res, next) => { try { res.json({ lists: await MovieList.find().populate("movieIds").sort({ sortOrder: 1, name: 1 }) }); } catch (error) { next(error); } });
router.get("/:id", async (req, res, next) => { try { const list = await MovieList.findById(req.params.id).populate("movieIds"); if (!list) return res.status(404).json({ message: "List not found" }); res.json({ list }); } catch (error) { next(error); } });
router.post("/", requireOwner, async (req, res, next) => { try { const list = await MovieList.create(req.body); res.status(201).json({ list }); } catch (error) { next(error); } });
router.patch("/:id", requireOwner, async (req, res, next) => { try { const list = await MovieList.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!list) return res.status(404).json({ message: "List not found" }); res.json({ list }); } catch (error) { next(error); } });
router.delete("/:id", requireOwner, async (req, res, next) => { try { await MovieList.findByIdAndDelete(req.params.id); res.status(204).end(); } catch (error) { next(error); } });
router.post("/:id/movies", requireOwner, async (req, res, next) => { try { const list = await MovieList.findByIdAndUpdate(req.params.id, { $addToSet: { movieIds: req.body.movieId } }, { new: true }).populate("movieIds"); res.json({ list }); } catch (error) { next(error); } });
router.delete("/:id/movies/:movieId", requireOwner, async (req, res, next) => { try { const list = await MovieList.findByIdAndUpdate(req.params.id, { $pull: { movieIds: req.params.movieId } }, { new: true }).populate("movieIds"); res.json({ list }); } catch (error) { next(error); } });
export default router;
