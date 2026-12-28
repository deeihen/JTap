import { type DB, deposit, emptyBin, redeem, register, restock } from "./engine.ts";

const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

// Generates a week of activity through the real rules, only on an empty system.
export function demo(db: DB) {
  if (db.tx.length || db.users.length) throw new Error("not empty");
  for (let n = 1; n <= 8; n++) register(db, `Demo student ${n}`);
  for (const i of db.items) restock(db, i.id, between(2, 15));
  for (let day = 6; day >= 0; day--) {
    const from = db.tx.length;
    for (let s = between(5, 12); s > 0; s--) {
      const u = pick(db.users), n = between(3, 12);
      if (db.bin + n > db.settings.binCapacity) emptyBin(db);
      deposit(db, u.uid, n);
      const can = db.items.filter((i) => i.cost !== null && i.stock > 0 && i.cost <= u.points);
      if (can.length) redeem(db, u.uid, pick(can).id);
    }
    for (const t of db.tx.slice(from)) t.at = new Date(Date.now() - day * 86400000).toISOString();
  }
}
