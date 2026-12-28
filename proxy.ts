import { type NextRequest, NextResponse } from "next/server";
import { COOKIE, signedIn } from "./lib/auth.ts";
import { read } from "./lib/store.ts";

export async function proxy(req: NextRequest) {
  const ok = signedIn(await read(), req.cookies.get(COOKIE)?.value);
  const onLogin = req.nextUrl.pathname === "/login";
  if (ok === onLogin) return NextResponse.redirect(new URL(onLogin ? "/" : "/login", req.url));
  return NextResponse.next();
}

// The machine authenticates with its own device key.
export const config = { matcher: ["/((?!_next/|api/device|favicon.ico).*)"] };
