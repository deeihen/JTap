import { connection } from "next/server";
import { ActionForm } from "@/components/ActionForm";
import { read } from "@/lib/store";

export default async function Page() {
  await connection();
  const { items, settings } = await read();
  return <>
    <header className="title"><h1>Rewards</h1><p className="sub">Stock and point costs. A blank cost means not redeemable.</p></header>
    <div className="list">
      {items.map((i) => (
        <section className="panel reward" key={i.id}>
          <h3>{i.name}<br /><span className={!i.stock ? "bad" : i.stock <= settings.lowStock ? "warn" : "sub"}>{i.stock} in stock</span></h3>
          <ActionForm op="item" submit="Save" ghost>
            <input type="hidden" name="itemId" value={i.id} />
            <label>Name<input name="name" defaultValue={i.name} required maxLength={60} /></label>
            <label>Point cost<input className="short" name="cost" type="number" min={1} defaultValue={i.cost ?? ""} /></label>
          </ActionForm>
          <ActionForm op="restock" submit="Restock">
            <input type="hidden" name="itemId" value={i.id} />
            <label>Add quantity<input className="short" name="qty" type="number" min={1} required /></label>
          </ActionForm>
        </section>
      ))}
    </div>
    <section className="panel">
      <h2>Add a reward</h2>
      <ActionForm op="item" submit="Add item">
        <label>Name<input name="name" required maxLength={60} /></label>
        <label>Point cost<input className="short" name="cost" type="number" min={1} /></label>
      </ActionForm>
    </section>
  </>;
}
