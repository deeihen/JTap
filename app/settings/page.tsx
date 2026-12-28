import { connection } from "next/server";
import { startKiosk } from "@/app/kiosk/actions";
import { ActionForm } from "@/components/ActionForm";
import { read } from "@/lib/store";

export default async function Page() {
  await connection();
  const { settings: s, bin, deviceKey } = await read();
  return <>
    <header className="title"><h1>Settings</h1><p className="sub">Machine rules and hardware connection.</p></header>
    <div className="split">
      <section className="panel">
        <h2>Rules</h2>
        <ActionForm op="settings" submit="Save rules" className="stack">
          {[0, 1, 2].map((n) => (
            <div className="row" key={n}>
              <label>Bottles<input className="short" type="number" min={1} name={`bottles${n}`} defaultValue={s.tiers[n]?.bottles ?? ""} /></label>
              <label>Points<input className="short" type="number" min={1} name={`points${n}`} defaultValue={s.tiers[n]?.points ?? ""} /></label>
            </div>
          ))}
          <label>Bin capacity (bottles)<input type="number" min={1} name="binCapacity" defaultValue={s.binCapacity} required /></label>
          <label>Low stock warning at<input type="number" min={0} name="lowStock" defaultValue={s.lowStock} required /></label>
        </ActionForm>
      </section>
      <div className="stack" style={{ justifyItems: "stretch" }}>
        <section className="panel">
          <h2>Collection bin: {bin} bottles</h2>
          <ActionForm op="empty" submit="Mark bin as emptied" ghost />
        </section>
        <section className="panel stack">
          <h2>Machine screen</h2>
          <p>Open this dashboard on the tablet, log in, then press this. The tablet shows only the machine screen and you are logged out on it.</p>
          <form action={startKiosk}><button className="btn">Use this device as the machine screen</button></form>
        </section>
        <section className="panel stack">
          <h2>Hardware API</h2>
          <p><code>POST /api/device</code> with header <code>x-device-key</code></p>
          <p>Device key: <code>{deviceKey}</code></p>
          <p><code>{`{"type":"deposit","uid":"CARDID","bottles":3}`}</code></p>
          <p><code>{`{"type":"redeem","uid":"CARDID","itemId":"ID"}`}</code></p>
          <p><code>{`{"type":"balance","uid":"CARDID"}`}</code> returns balance and item list.</p>
        </section>
      </div>
    </div>
  </>;
}
