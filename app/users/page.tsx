import { connection } from "next/server";
import { ActionForm } from "@/components/ActionForm";
import { IdCard } from "@/components/IdCard";
import { read } from "@/lib/store";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await connection();
  const q = ((await searchParams).q ?? "").toLowerCase();
  const db = await read();
  const rows = db.users.filter((u) => `${u.name} ${u.uid}`.toLowerCase().includes(q)).sort((a, b) => b.bottles - a.bottles);
  return <>
    <header className="title"><h1>Cards</h1><p className="sub">Ranked by bottles recycled.</p></header>
    <section className="panel">
      <h2>Register a card</h2>
      <ActionForm op="register" submit="Register">
        <label>Name<input name="name" required maxLength={60} /></label>
        <label>Card ID (blank to generate)<input name="uid" maxLength={32} /></label>
      </ActionForm>
    </section>
    <section className="panel">
      <form className="row" role="search"><label>Search<input name="q" defaultValue={q} placeholder="Name or card ID" /></label><button className="btn ghost">Search</button></form>
      {!rows.length && <p className="empty">No cards found.</p>}
    </section>
    <ul className="wallet">{rows.map((u) => <li key={u.uid}><IdCard user={u} last={db.tx.findLast((t) => t.uid === u.uid)?.at} /></li>)}</ul>
  </>;
}
