"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import * as e from "@/lib/engine.ts";
import { COOKIE, signedIn } from "@/lib/auth.ts";
import { demo } from "@/lib/demo.ts";
import { read, update } from "@/lib/store";

export type State = { ok: boolean; msg: string } | null;

export async function act(_: State, form: FormData): Promise<State> {
  const f = Object.fromEntries(form) as Record<string, string>;
  if (!signedIn(await read(), (await cookies()).get(COOKIE)?.value)) return { ok: false, msg: "Signed out. Log in again." };
  try {
    const msg = await update((db): string => {
      switch (f.op) {
        case "register": { const u = e.register(db, f.name, f.uid); return `Registered ${u.name}, card ${u.uid}.`; }
        case "deposit": { const r = e.deposit(db, f.uid, f.bottles); return `Earned ${r.points} point${r.points === 1 ? "" : "s"}. Balance ${r.balance}.`; }
        case "redeem": { const r = e.redeem(db, f.uid, f.itemId); return `Dispensed ${r.item}. Balance ${r.balance}.`; }
        case "restock": { const i = e.restock(db, f.itemId, f.qty); return `${i.name} now has ${i.stock}.`; }
        case "item": e.saveItem(db, f.itemId, f.name, f.cost); return "Item saved.";
        case "empty": e.emptyBin(db); return "Bin marked as emptied.";
        case "settings": e.saveSettings(db, f); return "Settings saved.";
        case "demo": demo(db); return "Demo data generated.";
        default: throw new e.Rejected("Unknown action.");
      }
    });
    revalidatePath("/", "layout");
    return { ok: true, msg };
  } catch (err) {
    if (err instanceof e.Rejected) return { ok: false, msg: err.message };
    throw err;
  }
}
