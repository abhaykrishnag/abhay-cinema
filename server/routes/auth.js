import { Router } from "express";
import User from "../models/User.js";
import { clearSessionCookie, createSession, readSession, requireOwner, sessionCookie } from "../middleware/auth.js";
import { verifyPassword } from "../utils/security.js";

const router = Router();

router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email }).select("+passwordHash email role sessionVersion");
    if (!user || !(await verifyPassword(password, user.passwordHash))) return res.status(401).json({ message: "Invalid credentials" });
    res.setHeader("Set-Cookie", sessionCookie(createSession(user.id, user.sessionVersion || 0)));
    res.json({ user: { email: user.email, role: user.role } });
  } catch (error) { next(error); }
});

router.post("/logout", async (req, res, next) => {
  try {
    const session = readSession(req);
    if (session?.sub) {
      const user = await User.findById(session.sub).select("sessionVersion");
      if (user) { user.sessionVersion = (user.sessionVersion || 0) + 1; await user.save(); }
    }
    res.setHeader("Set-Cookie", clearSessionCookie);
    res.status(204).end();
  } catch (error) { next(error); }
});
router.get("/me", requireOwner, (req, res) => res.json({ user: req.user }));

export default router;
