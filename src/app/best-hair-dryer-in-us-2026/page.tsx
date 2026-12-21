import { LuxuryHairDryerLandingPage } from "@/components/LuxuryHairDryerLandingPage";
import { hairLandingMetadata } from "@/lib/hairMarkets";

const path = "/best-hair-dryer-in-us-2026";
export const metadata = hairLandingMetadata(path, "us", "https://www.bestproductverdict.com", "Best Product Verdict");

export default function Page() {
  return <LuxuryHairDryerLandingPage market="us" pagePath={path} />;
}
