import { connection } from "next/server";
import { cookies } from "next/headers";
import { COOKIE, signedIn } from "@/lib/auth.ts";
import { read } from "@/lib/store";

// Leading =+-@ would run as a formula in Excel.
const cell = (v: unknown) => `"${String(v ?? "").replace(/^([=+@\t\r]|-(?!\d))/, "'$1").replaceAll('"', '""')}"`;

export async function GET() {
  await connection();
  if (!signedIn(await read(), (await cookies()).get(COOKIE)?.value)) return new Response("Log in first.", { status: 401 });
  const head = ["at", "type", "uid", "name", "item", "bottles", "points", "qty"] as const;
  const csv = [head.join(","), ...(await read()).tx.map((t) => head.map((k) => cell(t[k])).join(","))].join("\r\n");
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="jtap-transactions.csv"' } });
}
