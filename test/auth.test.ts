import { test } from "node:test";
import assert from "node:assert/strict";
import * as auth from "../lib/auth.ts";
import { seed } from "../lib/engine.ts";

test("account, password and sessions", () => {
  const db = seed();
  assert.equal(auth.signedIn(db, "x"), false);
  assert.throws(() => auth.createAdmin(db, "a", "short", "short"), /8 to 128/);
  assert.throws(() => auth.createAdmin(db, "a", "longenough", "different"), /match/);
  auth.createAdmin(db, "a", "longenough", "longenough");
  assert.throws(() => auth.createAdmin(db, "b", "longenough", "longenough"), /already/);
  assert.ok(!JSON.stringify(db).includes("longenough"));
  assert.ok(auth.checkPassword(db, "a", "longenough"));
  assert.ok(!auth.checkPassword(db, "a", "wrongpass") && !auth.checkPassword(db, "b", "longenough"));
  const token = auth.startSession(db);
  assert.ok(auth.signedIn(db, token));
  db.sessions![0].expires = 0;
  assert.ok(!auth.signedIn(db, token));
  const next = auth.startSession(db);
  auth.endSession(db, next);
  assert.ok(!auth.signedIn(db, next));
  // The tablet's cookie works for the kiosk only.
  assert.ok(auth.isKiosk(db, auth.kioskToken(db)) && !auth.signedIn(db, auth.kioskToken(db)));
  assert.ok(!auth.isKiosk(db, undefined) && !auth.isKiosk(db, db.deviceKey));
});
