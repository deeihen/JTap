import { deposit, redeem, Rejected } from "@/lib/engine.ts";
import { read, update } from "@/lib/store";

export async function POST(req: Request) {
  if (req.headers.get("x-device-key") !== (await read()).deviceKey) return Response.json({ error: "Bad device key." }, { status: 401 });
  const body = await req.json().catch(() => null);
  try {
    if (body?.type === "deposit") return Response.json(await update((db) => deposit(db, body.uid, body.bottles)));
    if (body?.type === "redeem") return Response.json(await update((db) => redeem(db, body.uid, body.itemId)));
    if (body?.type === "balance") {
      const db = await read();
      const u = db.users.find((x) => x.uid === body.uid);
      if (!u) throw new Rejected("Card is not registered.");
      return Response.json({ name: u.name, balance: u.points, items: db.items });
    }
    throw new Rejected("Unknown type.");
  } catch (e) {
    if (e instanceof Rejected) return Response.json({ error: e.message }, { status: 400 });
    throw e;
  }
}
