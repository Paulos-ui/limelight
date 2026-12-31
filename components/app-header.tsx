"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ARCHIVE } from "@/lib/catalogue";
import { WalletButton } from "./wallet-button";

const LINKS = [
  { href: "/app", label: "Films" },
  { href: `/app/watch/${ARCHIVE[0]!.slug}`, label: "Watch" },
  { href: "/app/profile", label: "Profile" },
];

export function AppHeader() {
  const path = usePathname();
  const dark = path === "/app" || path.startsWith("/app/watch");
  return (
    <header className={dark ? "site-header in-app dark" : "site-header in-app"}>
      <Link href="/" className="home-link"><img src={dark ? "/brand/icon-on-dark.svg" : "/brand/icon-black.svg"} alt="Limelight home" /></Link>
      <nav aria-label="App">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={path === href || (href === "/app" && (path.startsWith("/app/film") || path.startsWith("/app/watch"))) ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
      <WalletButton />
    </header>
  );
}
