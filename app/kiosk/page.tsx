import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isKiosk, KIOSK_COOKIE } from "@/lib/auth.ts";
import { read } from "@/lib/store";
import { Screen } from "./Screen";

export default async function Page() {
  if (!isKiosk(await read(), (await cookies()).get(KIOSK_COOKIE)?.value)) redirect("/login");
  return <Screen />;
}
