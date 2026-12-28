import { connection } from "next/server";
import { Kiosk } from "@/components/Kiosk";
import { read } from "@/lib/store";

export default async function Page() {
  await connection();
  const { users, items, settings, tx } = await read();
  const lastUsed = Object.fromEntries(tx.map((t) => [t.uid, t.at])); // later entries win
  return <>
    <header className="title"><h1>Drop a bottle</h1><p className="sub">Stands in for the card reader, bottle sensor and dispenser until the hardware arrives.</p></header>
    {!users.length && <p className="panel">Register a card on the Cards page first.</p>}
    <Kiosk users={users} items={items} tiers={settings.tiers} lastUsed={lastUsed} />
  </>;
}
