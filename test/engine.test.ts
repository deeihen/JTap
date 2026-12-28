import { test } from "node:test";
import assert from "node:assert/strict";
import * as e from "../lib/engine.ts";
import { demo } from "../lib/demo.ts";

test("point tiers", () => {
  const { tiers } = e.seed().settings;
  assert.deepEqual([1, 2, 3, 4, 5, 8, 10].map((n) => e.pointsFor(n, tiers)), [0, 0, 1, 1, 2, 3, 4]);
});

test("deposit, redeem and rejections", () => {
  const db = e.seed(), u = e.register(db, "A"), item = db.items[0];
  assert.throws(() => e.redeem(db, u.uid, item.id), e.Rejected); // out of stock
  e.restock(db, item.id, 1);
  assert.throws(() => e.redeem(db, u.uid, item.id), /Needs 8/);
  assert.equal(e.deposit(db, u.uid, 20).balance, 8);
  assert.equal(e.redeem(db, u.uid, item.id).balance, 0);
  assert.equal(item.stock, 0);
  assert.throws(() => e.deposit(db, u.uid, -5), e.Rejected);
  assert.throws(() => e.deposit(db, u.uid, 81), /room for 80/);
  assert.throws(() => e.deposit(db, "NOPE", 3), /not registered/);
  assert.throws(() => e.register(db, "B", u.uid), /already/);
});

test("demo data obeys the rules", () => {
  const db = e.seed();
  demo(db);
  assert.ok(db.tx.length > 20 && db.bin <= db.settings.binCapacity);
  assert.ok(db.users.every((u) => u.points >= 0) && db.items.every((i) => i.stock >= 0));
});
