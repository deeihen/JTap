"use client";
import { useState } from "react";
import { type Item, pointsFor, type Tier, type User } from "@/lib/engine.ts";
import { ActionForm } from "./ActionForm";
import { Bottle } from "./Bottle";
import { IdCard } from "./IdCard";

export function Kiosk({ users, items, tiers, lastUsed }: { users: User[]; items: Item[]; tiers: Tier[]; lastUsed: Record<string, string> }) {
  const [uid, setUid] = useState("");
  const [bottles, setBottles] = useState(3);
  const user = users.find((u) => u.uid === uid);
  const earn = pointsFor(bottles, tiers);
  return <>
    <section className="field kiosk">
      <div className="stack" style={{ justifyItems: "stretch" }}>
        <label>Tap a card<select value={uid} onChange={(e) => setUid(e.target.value)}>
          <option value="">Select a card</option>
          {users.map((u) => <option key={u.uid} value={u.uid}>{u.name} ({u.uid})</option>)}
        </select></label>
        <div aria-live="polite">{user ? <IdCard user={user} last={lastUsed[user.uid]} /> : <p>Waiting for a card.</p>}</div>
      </div>
      <div className="stack" style={{ justifyItems: "stretch" }}>
        <div className="tray" aria-hidden>{Array.from({ length: Math.min(bottles, 60) }, (_, i) => <Bottle key={i} level={72} />)}</div>
        <div className="row" style={{ alignItems: "center" }}>
          <button type="button" className="btn ghost step" aria-label="Remove a bottle" onClick={() => setBottles(Math.max(1, bottles - 1))}>−</button>
          <button type="button" className="btn step" aria-label="Add a bottle" onClick={() => setBottles(Math.min(1000, bottles + 1))}>+</button>
          <output aria-live="polite"><strong>{bottles} {bottles === 1 ? "bottle" : "bottles"}</strong>, worth {earn} {earn === 1 ? "point" : "points"}</output>
        </div>
        {user ? <ActionForm op="deposit" submit="Finish and add points">
          <input type="hidden" name="uid" value={uid} /><input type="hidden" name="bottles" value={bottles} />
        </ActionForm> : <p>Tap a card to save these points.</p>}
      </div>
    </section>
    <section className="panel">
      <h2>Claim a reward, or keep the points</h2>
      {!user ? <p className="empty">Tap a card first.</p> : <div className="split" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
        {items.map((i) => (
          <ActionForm key={`${uid}-${i.id}`} op="redeem" submit="Dispense" ghost>
            <input type="hidden" name="uid" value={uid} /><input type="hidden" name="itemId" value={i.id} />
            <span style={{ flex: 1, alignSelf: "center" }}><strong>{i.name}</strong><br /><span className="sub">{i.cost === null ? "No cost set" : `${i.cost} points`}, {i.stock} left</span></span>
          </ActionForm>
        ))}
      </div>}
    </section>
  </>;
}
