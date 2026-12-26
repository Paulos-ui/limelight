"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletButton } from "./wallet-button";

const LINKS = [
  { href: "/app", label: "Films" },
  { href: "/app/premiere", label: "Premiere" },
  { href: "/app/profile", label: "Profile" },
];

export function AppHeader() {
  const path = usePathname();
  return (
    <header className="site-header in-app">
      <Link href="/" className="home-link"><img src="/brand/icon-black.svg" alt="Limelight home" /></Link>
      <nav aria-label="App">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={path === href || (href === "/app" && path.startsWith("/app/film")) ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
      <WalletButton />
    </header>
  );
}
