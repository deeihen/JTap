"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import { Bottle } from "@/components/Bottle";
import { pointsFor } from "@/lib/engine.ts";
import { kiosk, type Reply, type Request } from "./actions";

const IDLE_MS = 30_000;

export function Screen() {
  const [reply, setReply] = useState<Reply>({});
  const [bottles, setBottles] = useState(0);
  const [picked, setPicked] = useState<string>();
  const [busy, start] = useTransition();
  const { card, msg, error } = reply;

  const send = useCallback((req: Request) => start(async () => {
    try {
      const next = await kiosk(req);
      setReply(next); setPicked(undefined);
      if (req.type !== "deposit" || !next.error) setBottles(0);
    } catch {
      setReply((r) => ({ card: r.card, error: "No connection. Try again." }));
    }
  }), []);
  const leave = useCallback(() => { setReply({}); setBottles(0); setPicked(undefined); }, []);

  // USB and Bluetooth card readers type the card ID like a keyboard, then press Enter.
  useEffect(() => {
    let typed = "";
    const onKey = (ev: KeyboardEvent) => {
      if (ev.target instanceof HTMLInputElement) return;
      if (ev.key === "Enter" && typed) { ev.preventDefault(); send({ type: "tap", uid: typed }); typed = ""; }
      else if (ev.key.length === 1) typed += ev.key;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [send]);

  // Forget the card when the person walks away.
  useEffect(() => {
    if ((!card && !error) || busy) return;
    let t = setTimeout(leave, IDLE_MS);
    const touch = () => { clearTimeout(t); t = setTimeout(leave, IDLE_MS); };
    window.addEventListener("pointerdown", touch);
    return () => { clearTimeout(t); window.removeEventListener("pointerdown", touch); };
  }, [card, error, busy, bottles, leave]);

  // Keep the tablet awake.
  useEffect(() => {
    const wake = () => { if (document.visibilityState === "visible") navigator.wakeLock?.request("screen").catch(() => {}); };
    wake();
    document.addEventListener("visibilitychange", wake);
    return () => document.removeEventListener("visibilitychange", wake);
  }, []);

  const earn = card ? pointsFor(bottles, card.tiers) : 0;
  const chosen = card?.items.find((i) => i.id === picked);

  return (
    <div className="field tablet">
      <header>
        <span className="brand"><Bottle className="mark" />JTap</span>
        {card
          ? <button className="btn ghost" onClick={leave} disabled={busy}>Done</button>
          : <button className="btn ghost" onClick={() => document.documentElement.requestFullscreen?.()}>Full screen</button>}
      </header>
      <p className={error ? "notice error" : "notice"} role="status">{busy ? "Working…" : error ?? msg}</p>

      {!card ? (
        <section className="idle">
          <Bottle level={72} />
          <h1>Tap your card</h1>
          <p>Recycle PET bottles, earn points, claim rewards.</p>
          {/* Stand-in until the card reader arrives. */}
          <form className="row" action={(f) => { const uid = String(f.get("uid")).trim(); if (uid) send({ type: "tap", uid }); }}>
            <label>Card ID<input name="uid" maxLength={32} autoComplete="off" /></label>
            <button className="btn" disabled={busy}>Continue</button>
          </form>
          <Link href="/login" className="staff">Staff</Link>
        </section>
      ) : (
        <div className="session">
          <section>
            <h1>{card.name}</h1>
            <p className="points"><b>{card.points}</b>{card.points === 1 ? "point" : "points"}</p>
            <h2>Insert your bottles</h2>
            <p className="count" aria-live="polite"><b>{bottles}</b> {bottles === 1 ? "bottle" : "bottles"}, worth {earn} {earn === 1 ? "point" : "points"}</p>
            {/* Stand-in until the bottle sensor arrives: replace these buttons with the sensor's count. */}
            <div className="row">
              <button className="btn ghost step" aria-label="Remove a bottle" onClick={() => setBottles(Math.max(0, bottles - 1))}>−</button>
              <button className="btn step" aria-label="Add a bottle" onClick={() => setBottles(bottles + 1)}>+</button>
              <button className="btn" disabled={busy || !bottles} onClick={() => send({ type: "deposit", uid: card.uid, bottles })}>Add points</button>
            </div>
          </section>
          <section>
            <h2>Rewards</h2>
            <ul className="rewards">{card.items.map((i) => (
              <li key={i.id}>
                <button disabled={busy || i.cost === null || !i.stock || card.points < i.cost} aria-pressed={picked === i.id} onClick={() => setPicked(i.id)}>
                  <strong>{i.name}</strong>
                  <span>{!i.stock ? "Out of stock" : i.cost === null ? "Not available" : `${i.cost} points`}</span>
                </button>
              </li>
            ))}</ul>
            {chosen && <div className="row confirm">
              <button className="btn" disabled={busy} onClick={() => send({ type: "redeem", uid: card.uid, itemId: chosen.id })}>Claim {chosen.name} for {chosen.cost} points</button>
              <button className="btn ghost" onClick={() => setPicked(undefined)}>Cancel</button>
            </div>}
          </section>
        </div>
      )}
    </div>
  );
}
