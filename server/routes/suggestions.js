import { Router } from "express";
import crypto from "node:crypto";
import Suggestion from "../models/Suggestion.js";
import { requireOwner } from "../middleware/auth.js";
import { normalize } from "../utils/security.js";

const router = Router();
const recent = new Map();
router.post("/", async (req, res, next) => {
  try {
    const title = String(req.body.title || "").trim();
    if (!title || title.length > 500) return res.status(400).json({ message: "A suggestion up to 500 characters is required" });
    const fingerprint = crypto.createHash("sha256").update(req.ip || "anonymous").digest("hex");
    const now = Date.now();
    if (recent.get(fingerprint) > now - 60_000) return res.status(429).json({ message: "Please wait before sending another suggestion" });
    recent.set(fingerprint, now);
    await Suggestion.create({ title, normalizedTitle: normalize(title), requestHash: fingerprint });
    res.status(201).json({ message: "Suggestion received" });
  } catch (error) { next(error); }
});
router.get("/", requireOwner, async (req, res, next) => { try { res.json({ suggestions: await Suggestion.find().sort({ createdAt: -1 }) }); } catch (error) { next(error); } });
router.patch("/:id", requireOwner, async (req, res, next) => { try { const suggestion = await Suggestion.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true }); res.json({ suggestion }); } catch (error) { next(error); } });
router.delete("/:id", requireOwner, async (req, res, next) => { try { await Suggestion.findByIdAndDelete(req.params.id); res.status(204).end(); } catch (error) { next(error); } });
export default router;
