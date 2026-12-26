import type { ReactNode } from "react";
import { AppHeader } from "@/components/app-header";
import { SiteFooter } from "@/components/site-footer";
import { Wallets } from "@/components/wallet-provider";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Wallets>
      <AppHeader />
      {children}
      <SiteFooter />
    </Wallets>
  );
}
