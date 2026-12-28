import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type DB, seed } from "./engine.ts";

// Uses Supabase when both settings are present, otherwise a local JSON file.
const remote = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

const dir = join(process.cwd(), "data");
const file = join(dir, "db.json");
const local = (): DB => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : seed());

function write(db: DB) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(file + ".tmp", JSON.stringify(db, null, 2));
  renameSync(file + ".tmp", file); // atomic: a crash never leaves a half-written database
}

async function api(query: string, init: RequestInit = {}, prefer?: string) {
  const key = process.env.SUPABASE_SECRET_KEY!;
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/jtap_state${query}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: key, "content-type": "application/json",
      // Only the old JWT-style keys may also go in Authorization.
      ...(key.startsWith("eyJ") && { authorization: `Bearer ${key}` }),
      ...(prefer && { prefer }),
    },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return res;
}

// shortcut: the whole database is one JSON row, fine for one machine; split into tables when history reaches thousands of records.
async function row(): Promise<{ version: number; data: DB }> {
  const get = async () => (await api("?id=eq.1&select=version,data")).json();
  let rows = await get();
  if (!rows.length) {
    // First connection: carry over whatever is already stored locally.
    await api("", { method: "POST", body: JSON.stringify({ id: 1, version: 1, data: local() }) }, "resolution=ignore-duplicates");
    rows = await get();
  }
  if (!rows.length) throw new Error("Supabase returned no data. Use the secret key, not the publishable key.");
  return rows[0];
}

export async function read(): Promise<DB> {
  if (remote()) return (await row()).data;
  if (!existsSync(file)) write(seed());
  return local();
}

// A thrown rule error skips the write, so failed actions change nothing.
export async function update<T>(fn: (db: DB) => T): Promise<T> {
  if (!remote()) {
    const db = await read();
    const out = fn(db);
    write(db);
    return out;
  }
  // The version filter rejects a write if someone else saved first; then redo on fresh data.
  for (let attempt = 0; attempt < 5; attempt++) {
    const { version, data } = await row();
    const out = fn(data);
    const res = await api(`?id=eq.1&version=eq.${version}`, { method: "PATCH", body: JSON.stringify({ version: version + 1, data }) }, "return=representation");
    if ((await res.json()).length) return out;
  }
  throw new Error("Could not save: the data kept changing. Try again.");
}
