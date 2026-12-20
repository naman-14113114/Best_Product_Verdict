import { LuxuryHairDryerLandingPage } from "@/components/LuxuryHairDryerLandingPage";
import { getHairGuide, hairGuideMetadata } from "@/data/hairGuides";

const slug = "best-shark-speedstyle-pro-alternative-uk-2026";
const guide = getHairGuide(slug);

export const metadata = hairGuideMetadata(slug);

export default function Page() {
  return <LuxuryHairDryerLandingPage guide={guide} />;
}
