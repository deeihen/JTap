import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { register, Rejected } from "../lib/engine.ts";

process.env.SUPABASE_URL = "http://stand-in";
process.env.SUPABASE_SECRET_KEY = "sb_secret_test";
process.chdir(mkdtempSync(join(tmpdir(), "jtap-"))); // never seed from the real data/db.json
const { read, update } = await import("../lib/store.ts");

// Minimal stand-in for the one Supabase table.
let saved: { version: number; data: any } | null = null;
let stealNextWrite = false;
globalThis.fetch = async (url: any, init: any = {}) => {
  assert.equal(init.headers.apikey, "sb_secret_test");
  assert.equal(init.headers.authorization, undefined);
  const q = new URL(url).searchParams;
  if (init.method === "POST") { saved ??= JSON.parse(init.body); return new Response(null, { status: 201 }); }
  if (init.method === "PATCH") {
    if (stealNextWrite) { stealNextWrite = false; saved!.version++; }
    if (q.get("version") !== `eq.${saved!.version}`) return Response.json([]);
    saved = JSON.parse(init.body);
    return Response.json([saved]);
  }
  return Response.json(saved ? [structuredClone(saved)] : []);
};

test("saves to the table, retries a lost write, keeps rejects out", async () => {
  assert.ok((await read()).items.length);
  stealNextWrite = true;
  await update((db) => register(db, "A", "C1"));
  assert.equal((await read()).users.length, 1);
  const version = saved!.version;
  await assert.rejects(update((db) => register(db, "B", "C1")), Rejected);
  assert.equal(saved!.version, version);
});
