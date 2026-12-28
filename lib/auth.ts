import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { type DB, Rejected } from "./engine.ts";

export const COOKIE = "jtap_session";
export const SESSION_SECONDS = 8 * 60 * 60;

const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const scrypt = (password: string, salt: string) => scryptSync(password, salt, 64);

export function createAdmin(db: DB, username: string, password: string, confirm: string) {
  if (db.admin) throw new Rejected("An admin account already exists.");
  const name = username.trim();
  if (!name || name.length > 60) throw new Rejected("Username is required (60 characters or fewer).");
  if (password.length < 8 || password.length > 128) throw new Rejected("Password must be 8 to 128 characters.");
  if (password !== confirm) throw new Rejected("Passwords do not match.");
  const salt = randomBytes(16).toString("hex");
  db.admin = { username: name, salt, hash: scrypt(password, salt).toString("hex") };
}

export function checkPassword(db: DB, username: string, password: string): boolean {
  const a = db.admin;
  if (!a || password.length > 128) return false;
  const match = timingSafeEqual(scrypt(password, a.salt), Buffer.from(a.hash, "hex"));
  return match && username.trim() === a.username;
}

// Only the token's digest is stored, so a copied database cannot be used to log in as a live session.
export function startSession(db: DB): string {
  const token = randomBytes(32).toString("hex");
  db.sessions = [...(db.sessions ?? []).filter((s) => s.expires > Date.now()), { hash: digest(token), expires: Date.now() + SESSION_SECONDS * 1000 }];
  return token;
}

export const signedIn = (db: DB, token: string | undefined) =>
  !!token && !!db.admin && (db.sessions ?? []).some((s) => s.hash === digest(token) && s.expires > Date.now());

export function endSession(db: DB, token: string) {
  db.sessions = (db.sessions ?? []).filter((s) => s.hash !== digest(token));
}

// The machine's tablet gets its own cookie: it can serve cards but cannot open the dashboard.
// shortcut: lasts until the device key changes; store per-tablet tokens if more than one machine needs revoking.
export const KIOSK_COOKIE = "jtap_kiosk";
export const kioskToken = (db: DB) => digest(`kiosk:${db.deviceKey}`);
export const isKiosk = (db: DB, token: string | undefined) => token === kioskToken(db);
