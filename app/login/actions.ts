"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import * as auth from "@/lib/auth.ts";
import { Rejected } from "@/lib/engine.ts";
import { read, update } from "@/lib/store";

// shortcut: one shared counter in memory, enough for a single admin on one server.
let failures = 0, lockedUntil = 0;

export async function login(_: string, form: FormData): Promise<string> {
  const get = (k: string) => String(form.get(k) ?? "");
  if (Date.now() < lockedUntil) return "Too many attempts. Wait one minute.";
  let token: string;
  try {
    token = await update((db) => {
      if (!db.admin) auth.createAdmin(db, get("username"), get("password"), get("confirm"));
      else if (!auth.checkPassword(db, get("username"), get("password"))) throw new Rejected("Wrong username or password.");
      return auth.startSession(db);
    });
  } catch (err) {
    if (!(err instanceof Rejected)) throw err;
    if ((await read()).admin && ++failures >= 5) { failures = 0; lockedUntil = Date.now() + 60_000; }
    return err.message;
  }
  failures = 0;
  const secure = (await headers()).get("x-forwarded-proto") === "https";
  (await cookies()).set(auth.COOKIE, token, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: auth.SESSION_SECONDS });
  redirect("/");
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(auth.COOKIE)?.value;
  if (token) await update((db) => auth.endSession(db, token));
  jar.delete(auth.COOKIE);
  redirect("/login");
}
