import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";
import { Shell } from "@/components/Shell";

export const metadata = { title: "JTap Dashboard", description: "Reverse vending machine admin" };

// Lets the bottom tab bar sit above the phone's home indicator.
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
