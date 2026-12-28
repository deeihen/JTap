import { connection } from "next/server";
import { TxTable } from "@/components/TxTable";
import { read } from "@/lib/store";

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  await connection();
  const { type = "" } = await searchParams;
  const rows = (await read()).tx.filter((t) => !type || t.type === type).reverse();
  return <>
    <header className="title"><h1>Activity</h1><p className="sub">{rows.length} records{rows.length > 200 && ", newest 200 shown"}</p></header>
    <section className="panel">
      <div className="row">
        <form className="row">
          <label>Type<select name="type" defaultValue={type} key={type}>
            <option value="">All</option><option value="deposit">Deposit</option><option value="redeem">Redeem</option>
            <option value="restock">Restock</option><option value="empty">Bin emptied</option>
          </select></label>
          <button className="btn ghost">Filter</button>
        </form>
        <a className="btn" href="/api/export" download>Export CSV</a>
      </div>
      <TxTable rows={rows.slice(0, 200)} />
    </section>
  </>;
}
