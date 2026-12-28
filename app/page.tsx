import Link from "next/link";
import { connection } from "next/server";
import { Coins, Gift, Recycle, Users } from "lucide-react";
import { ActionForm } from "@/components/ActionForm";
import { Bottle } from "@/components/Bottle";
import { TxTable } from "@/components/TxTable";
import { read } from "@/lib/store";

const day = (d: string | number) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });

export default async function Overview() {
  await connection();
  const { tx, bin, items, settings, users } = await read();
  const sum = (type: string, f: (t: (typeof tx)[number]) => number) => tx.filter((t) => t.type === type).reduce((a, t) => a + f(t), 0);
  const fill = Math.min(100, Math.round((bin / settings.binCapacity) * 100));
  const bottles = sum("deposit", (t) => t.bottles!);
  const week = Array.from({ length: 7 }, (_, n) => {
    const at = Date.now() - (6 - n) * 86400000;
    return {
      name: n === 6 ? "Today" : new Date(at).toLocaleDateString("en-PH", { timeZone: "Asia/Manila", weekday: "short" }),
      n: tx.filter((t) => t.type === "deposit" && day(t.at) === day(at)).reduce((a, t) => a + t.bottles!, 0),
    };
  });
  const max = Math.max(1, ...week.map((d) => d.n));
  const most = Math.max(1, ...items.map((i) => i.stock));

  return <>
    <header className="title"><h1>Overview</h1></header>
    <ul className="kpis">
      {([["Bottles collected", bottles, Recycle], ["Registered cards", users.length, Users],
        ["Points earned", sum("deposit", (t) => t.points!), Coins], ["Rewards claimed", sum("redeem", () => 1), Gift]] as const).map(([name, value, Icon]) => (
        <li className="panel" key={name}><span className="sub"><Icon size={18} aria-hidden />{name}</span><b>{value.toLocaleString("en-PH")}</b></li>
      ))}
    </ul>
    {!users.length && !tx.length && (
      <section className="panel">
        <h2>Nothing here yet</h2>
        <ActionForm op="demo" submit="Generate demo data"><p className="sub">Creates a week of sample activity for presentations.</p></ActionForm>
      </section>
    )}

    <div className="split">
      <section className="panel">
        <h2>Bottles this week</h2>
        <ul className="chart">{week.map((d, i) => (
          <li key={i} aria-label={`${d.name}: ${d.n} bottles`}><strong>{d.n}</strong><i style={{ height: `${(d.n / max) * 78}%` }} />{d.name}</li>
        ))}</ul>
      </section>
      <section className="panel bin">
        <h2>Collection bin</h2>
        <Bottle level={fill} label={`Bin ${fill}% full`} />
        <p><strong>{fill}% full.</strong> {fill >= 80 ? "Empty it soon." : `Room for ${settings.binCapacity - bin} more.`}</p>
      </section>
    </div>

    <div className="split">
      <section className="panel"><h2>Latest at the machine</h2><TxTable rows={tx.slice(-8).reverse()} /></section>
      <section className="panel">
        <h2>Reward shelf</h2>
        <ul className="shelf">{items.map((i) => (
          <li key={i.id}>
            <div><span>{i.name}</span>
              <span className={!i.stock ? "bad" : i.cost === null || i.stock <= settings.lowStock ? "warn" : ""}>
                {!i.stock ? "Out of stock" : i.cost === null ? "No point cost" : `${i.stock} left`}
              </span>
            </div>
            <div className="meter"><i style={{ width: `${(i.stock / most) * 100}%` }} /></div>
          </li>
        ))}</ul>
        <p style={{ marginTop: 20 }}><Link href="/inventory" className="btn ghost">Restock rewards</Link></p>
      </section>
    </div>
  </>;
}
