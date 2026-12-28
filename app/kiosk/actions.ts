"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import * as auth from "@/lib/auth.ts";
import * as e from "@/lib/engine.ts";
import { read, update } from "@/lib/store";

// Turns this browser into the machine screen and signs the admin out of it.
export async function startKiosk() {
  const jar = await cookies();
  const session = jar.get(auth.COOKIE)?.value;
  if (!auth.signedIn(await read(), session)) redirect("/login");
  const token = await update((db) => { auth.endSession(db, session!); return auth.kioskToken(db); });
  const secure = (await headers()).get("x-forwarded-proto") === "https";
  jar.set(auth.KIOSK_COOKIE, token, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 365 * 24 * 60 * 60 });
  jar.delete(auth.COOKIE);
  redirect("/kiosk");
}

export type Card = { uid: string; name: string; points: number; tiers: e.Tier[]; items: e.Item[] };
export type Reply = { card?: Card; msg?: string; error?: string };
export type Request = { uid: string } & ({ type: "tap" } | { type: "deposit"; bottles: number } | { type: "redeem"; itemId: string });

export async function kiosk(req: Request): Promise<Reply> {
  if (!auth.isKiosk(await read(), (await cookies()).get(auth.KIOSK_COOKIE)?.value)) return { error: "This screen is not set up. Ask the admin." };
  const uid = String(req.uid).trim().toUpperCase();
  let msg: string | undefined;
  try {
    if (req.type === "deposit") {
      const r = await update((db) => e.deposit(db, uid, req.bottles));
      msg = `You earned ${r.points} point${r.points === 1 ? "" : "s"}.`;
    } else if (req.type === "redeem") {
      const r = await update((db) => e.redeem(db, uid, req.itemId));
      msg = `${r.item} claimed. Collect it below.`;
    }
  } catch (err) {
    if (!(err instanceof e.Rejected)) throw err;
    return { error: err.message, card: await card(uid) };
  }
  const found = await card(uid);
  return found ? { card: found, msg } : { error: "Card is not registered. Ask the admin." };
}

// Only what the screen shows: never the whole database.
async function card(uid: string): Promise<Card | undefined> {
  const db = await read();
  const u = db.users.find((x) => x.uid === uid);
  return u && { uid: u.uid, name: u.name, points: u.points, tiers: db.settings.tiers, items: db.items };
}
