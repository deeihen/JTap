"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { logout } from "@/app/login/actions";
import { ArrowLeftRight, Gift, LayoutDashboard, LogOut, ScanLine, Settings, Users } from "lucide-react";
import { Bottle } from "./Bottle";

const nav = [
  ["/", "Overview", LayoutDashboard], ["/simulator", "Simulator", ScanLine], ["/users", "Cards", Users],
  ["/inventory", "Rewards", Gift], ["/transactions", "Activity", ArrowLeftRight], ["/settings", "Settings", Settings],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  // Polls so events sent by the machine show up without a manual reload.
  useEffect(() => {
    if (path === "/kiosk") return;
    const t = setInterval(() => document.visibilityState === "visible" && router.refresh(), 4000);
    return () => clearInterval(t);
  }, [router, path]);
  if (path === "/kiosk") return <main id="main" className="machine">{children}</main>;
  if (path === "/login") return <main id="main" className="auth">{children}</main>;
  return (
    <div className="shell">
      <a href="#main" className="skip">Skip to content</a>
      <aside>
        <Link href="/" className="brand"><Bottle className="mark" />JTap</Link>
        <Link href="/settings" className="gear" aria-label="Settings" aria-current={path === "/settings" ? "page" : undefined}><Settings size={22} aria-hidden /></Link>
        <nav aria-label="Main">
          {nav.map(([href, label, Icon]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><Icon size={20} aria-hidden />{label}</Link>
          ))}
        </nav>
        <form action={logout} className="logout"><button aria-label="Log out"><LogOut size={20} aria-hidden /><span>Log out</span></button></form>
      </aside>
      <main id="main" key={path}>{children}</main>
    </div>
  );
}
