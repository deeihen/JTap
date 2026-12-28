// Machine rules. Pure functions over the database object: the dashboard and the hardware API both go through here.
export type Tier = { bottles: number; points: number };
export type User = { uid: string; name: string; points: number; bottles: number; createdAt: string };
export type Item = { id: string; name: string; cost: number | null; stock: number };
export type Tx = {
  id: string; at: string; type: "deposit" | "redeem" | "restock" | "empty";
  uid?: string; name?: string; item?: string; bottles?: number; points?: number; qty?: number;
};
export type Settings = { tiers: Tier[]; binCapacity: number; lowStock: number };
export type DB = {
  settings: Settings; users: User[]; items: Item[]; tx: Tx[]; bin: number; deviceKey: string;
  admin?: { username: string; salt: string; hash: string }; sessions?: { hash: string; expires: number }[];
};

// Starting values come from the written report. All are editable in the dashboard.
export function seed(): DB {
  const item = (name: string, cost: number | null) => ({ id: crypto.randomUUID(), name, cost, stock: 0 });
  return {
    settings: { tiers: [{ bottles: 3, points: 1 }, { bottles: 5, points: 2 }], binCapacity: 100, lowStock: 3 },
    users: [],
    items: [
      item("Sanitary napkin", 8), item("Tissue", 8), item("Wet wipes", 10), item("Pencil and ballpen", 15),
      item("Bottled water", null), item("Juice", null),
    ],
    tx: [], bin: 0, deviceKey: crypto.randomUUID().replaceAll("-", ""),
  };
}

export class Rejected extends Error {}
const fail = (m: string): never => { throw new Rejected(m); };

function int(v: unknown, label: string, min = 1, max = 100000): number {
  const n = typeof v === "string" && v.trim() === "" ? NaN : Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : fail(`${label} must be a whole number from ${min} to ${max}.`);
}
function text(v: unknown, label: string): string {
  const s = String(v ?? "").trim();
  return s && s.length <= 60 ? s : fail(`${label} is required (60 characters or fewer).`);
}
const user = (db: DB, uid: unknown) => db.users.find((u) => u.uid === uid) ?? fail("Card is not registered.");
const itemById = (db: DB, id: unknown) => db.items.find((i) => i.id === id) ?? fail("Item not found.");
const log = (db: DB, t: Omit<Tx, "id" | "at">) => db.tx.push({ id: crypto.randomUUID(), at: new Date().toISOString(), ...t });

// Largest tier first; bottles below the smallest tier earn nothing.
export function pointsFor(bottles: number, tiers: Tier[]): number {
  let left = bottles, total = 0;
  for (const t of [...tiers].sort((a, b) => b.bottles - a.bottles)) {
    total += Math.floor(left / t.bottles) * t.points;
    left %= t.bottles;
  }
  return total;
}

export function register(db: DB, name: unknown, uid?: unknown): User {
  const id = String(uid ?? "").trim().toUpperCase() || crypto.randomUUID().slice(0, 8).toUpperCase();
  if (id.length > 32) fail("Card ID is too long.");
  if (db.users.some((u) => u.uid === id)) fail("Card is already registered.");
  const u = { uid: id, name: text(name, "Name"), points: 0, bottles: 0, createdAt: new Date().toISOString() };
  db.users.push(u);
  return u;
}

export function deposit(db: DB, uid: unknown, count: unknown) {
  const u = user(db, uid);
  const bottles = int(count, "Bottle count", 1, 1000);
  const room = db.settings.binCapacity - db.bin;
  if (bottles > room) fail(`Bin has room for ${Math.max(room, 0)} more bottles.`);
  const points = pointsFor(bottles, db.settings.tiers);
  u.points += points; u.bottles += bottles; db.bin += bottles;
  log(db, { type: "deposit", uid: u.uid, name: u.name, bottles, points });
  return { points, balance: u.points };
}

export function redeem(db: DB, uid: unknown, itemId: unknown) {
  const u = user(db, uid);
  const i = itemById(db, itemId);
  if (i.cost === null) fail(`${i.name} has no point cost yet. Set one in Inventory.`);
  if (i.stock < 1) fail(`${i.name} is out of stock.`);
  if (u.points < i.cost!) fail(`Needs ${i.cost} points; card has ${u.points}.`);
  u.points -= i.cost!; i.stock -= 1;
  log(db, { type: "redeem", uid: u.uid, name: u.name, item: i.name, points: -i.cost! });
  return { item: i.name, balance: u.points };
}

export function restock(db: DB, itemId: unknown, qty: unknown) {
  const i = itemById(db, itemId);
  const n = int(qty, "Quantity", 1, 10000);
  i.stock += n;
  log(db, { type: "restock", item: i.name, qty: n });
  return i;
}

export function saveItem(db: DB, itemId: unknown, name: unknown, cost: unknown) {
  const c = String(cost ?? "").trim() === "" ? null : int(cost, "Point cost", 1, 10000);
  const n = text(name, "Item name");
  if (itemId) Object.assign(itemById(db, itemId), { name: n, cost: c });
  else db.items.push({ id: crypto.randomUUID(), name: n, cost: c, stock: 0 });
}

export function emptyBin(db: DB) {
  if (!db.bin) fail("Bin is already empty.");
  log(db, { type: "empty", bottles: db.bin });
  db.bin = 0;
}

export function saveSettings(db: DB, f: Record<string, unknown>) {
  const tiers = [0, 1, 2]
    .filter((n) => f[`bottles${n}`] || f[`points${n}`])
    .map((n) => ({ bottles: int(f[`bottles${n}`], "Tier bottles", 1, 1000), points: int(f[`points${n}`], "Tier points", 1, 1000) }));
  if (!tiers.length) fail("Add at least one point tier.");
  if (new Set(tiers.map((t) => t.bottles)).size !== tiers.length) fail("Two tiers use the same bottle count.");
  db.settings = { tiers, binCapacity: int(f.binCapacity, "Bin capacity"), lowStock: int(f.lowStock, "Low stock level", 0) };
}
