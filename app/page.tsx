import { EXPERIMENT } from "@/lib/films";
import { readLaunch } from "@/lib/launch";
import { Landing } from "@/components/landing";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <Landing experimentLive={readLaunch(EXPERIMENT.record) !== null} realMoney={readLaunch(EXPERIMENT.record)?.cluster === "mainnet"} />
      <SiteFooter />
    </>
  );
}
