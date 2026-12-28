import { Nfc } from "lucide-react";
import type { User } from "@/lib/engine.ts";
import { Bottle } from "./Bottle";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Manila" });

export function IdCard({ user: u, last }: { user: User; last?: string }) {
  return <div className="idcard">
    <div><span className="brand"><Bottle className="mark" />JTap</span><Nfc size={28} aria-hidden /></div>
    <code>{u.uid.replace(/(.{4})(?=.)/g, "$1 ")}</code>
    <div><h3>{u.name}</h3><p><b>{u.points}</b> {u.points === 1 ? "point" : "points"}</p></div>
    <dl>
      <div><dt>Bottles</dt><dd>{u.bottles}</dd></div>
      <div><dt>Member since</dt><dd>{day(u.createdAt)}</dd></div>
      <div><dt>Last used</dt><dd>{last ? day(last) : "Never"}</dd></div>
    </dl>
  </div>;
}
