import crypto from "node:crypto";

export const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await new Promise((resolve, reject) => crypto.scrypt(password, salt, 64, (error, key) => error ? reject(error) : resolve(key)));
  return `${salt}:${derived.toString("hex")}`;
};

export const verifyPassword = async (password, stored) => {
  try {
    const [salt, hash] = String(stored || "").split(":");
    if (!salt || !hash || hash.length !== 128) return false;
    const derived = await new Promise((resolve, reject) => crypto.scrypt(password, salt, 64, (error, key) => error ? reject(error) : resolve(key)));
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), derived);
  } catch {
    return false;
  }
};

export const normalize = (value) => value.trim().toLowerCase().replace(/\s+/g, " ");
