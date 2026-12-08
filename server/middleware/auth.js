import crypto from "node:crypto";
import User from "../models/User.js";

const secret = () => {
  if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is not configured");
  return process.env.SESSION_SECRET;
};

const sign = (value) => crypto.createHmac("sha256", secret()).update(value).digest("base64url");

export const createSession = (userId, sessionVersion = 0) => {
  const payload = Buffer.from(JSON.stringify({ sub: userId, ver: sessionVersion, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
};

const parseCookies = (header = "") => Object.fromEntries(header.split(";").filter(Boolean).flatMap((part) => {
  try {
    const [key, ...value] = part.trim().split("=");
    return [[key, decodeURIComponent(value.join("="))]];
  } catch {
    return [];
  }
}));

export const requireOwner = async (req, res, next) => {
  try {
    const session = readSession(req);
    if (!session) return res.status(401).json({ message: "Authentication required" });
    const user = await User.findById(session.sub).select("email role sessionVersion");
    if (!user || user.role !== "owner") return res.status(403).json({ message: "Owner access required" });
    if (session.ver !== (user.sessionVersion || 0)) return res.status(401).json({ message: "Session revoked" });
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

const cookieAttributes = () => `${process.env.NODE_ENV === "production" ? "SameSite=None; Secure" : "SameSite=Lax"}; HttpOnly; Path=/; Max-Age=604800`;
export const sessionCookie = (token) => `cinema_session=${encodeURIComponent(token)}; ${cookieAttributes()}`;
export const clearSessionCookie = `cinema_session=; HttpOnly; Path=/; ${process.env.NODE_ENV === "production" ? "SameSite=None; Secure" : "SameSite=Lax"}; Max-Age=0`;

export const readSession = (req) => {
  try {
    const token = parseCookies(req.headers.cookie).cinema_session;
    if (!token) return null;
    const [payload, signature] = token.split(".");
    const expected = Buffer.from(sign(payload || ""));
    const actual = Buffer.from(signature || "");
    if (!payload || !signature || actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
    const session = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!session.exp || session.exp < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
};
