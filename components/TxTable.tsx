import type { Tx } from "@/lib/engine.ts";

export const when = (iso: string) =>
  new Date(iso).toLocaleString("en-PH", { timeZone: "Asia/Manila", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

const label = { deposit: "Deposit", redeem: "Redeem", restock: "Restock", empty: "Bin emptied" };

export const detail = (t: Tx) =>
  t.type === "deposit" ? `${t.bottles} bottles` : t.type === "redeem" ? t.item! :
  t.type === "restock" ? `${t.item} +${t.qty}` : `${t.bottles} bottles removed`;

export function TxTable({ rows }: { rows: Tx[] }) {
  if (!rows.length) return <p className="empty">No activity yet. Use the Simulator to insert bottles.</p>;
  return (
    <div className="scroll"><table className="cards">
      <thead><tr><th>Time</th><th>Type</th><th>Card holder</th><th>Detail</th><th className="num">Points</th></tr></thead>
      <tbody>{rows.map((t) => (
        <tr key={t.id}>
          <td>{when(t.at)}</td>
          <td>{label[t.type]}</td>
          <td>{t.name ?? "Admin"}</td><td>{detail(t)}</td>
          <td className="num">{t.points === undefined ? "–" : t.points > 0 ? <span className="gain">+{t.points}</span> : t.points}</td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}
