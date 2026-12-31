import { liveReels, realReels } from "@/lib/reels";
import { Landing } from "@/components/landing";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <Landing live={liveReels()} realMoney={realReels().length > 0} />
      <SiteFooter />
    </>
  );
}
