import type { Metadata } from "next";
import { hairAlternates } from "@/lib/hairMarkets";
import { LuxuryHairDryerLandingPage } from "@/components/LuxuryHairDryerLandingPage";

export const metadata: Metadata = {
  title: "Best Hair Dryers UK (2026) | Top 5 Best Hair Dryer Reviews",
  description:
    "Compare the top 5 best hair dryers in the UK for 2026. Ranked for fast drying speed, heat control, attachments, hair protection and value.",
  alternates: hairAlternates("/best-hair-dryer-in-uk-2026", "uk", "https://www.bestproductverdict.com"),
  openGraph: {
    title: "Best Hair Dryers UK (2026) | Top 5 Best Hair Dryer Reviews",
    description:
      "Compare the top 5 best hair dryers in the UK for 2026. Ranked for fast drying speed, heat control, attachments, hair protection and value.",
    type: "article",
    url: "https://www.bestproductverdict.com/best-hair-dryer-in-uk-2026",
    siteName: "Best Product Verdict UK",
    images: ["/img/hair/top-5-hair-dryer-green-hero.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Best Hair Dryers UK (2026) | Top 5 Best Hair Dryer Reviews",
    description:
      "Compare the top 5 best hair dryers in the UK for 2026. Ranked for fast drying speed, heat control, attachments, hair protection and value.",
    images: ["/img/hair/top-5-hair-dryer-green-hero.png"],
  },
};

export default function BestHairDryerInUK2026() {
  return <LuxuryHairDryerLandingPage pagePath="/best-hair-dryer-in-uk-2026" />;
}
