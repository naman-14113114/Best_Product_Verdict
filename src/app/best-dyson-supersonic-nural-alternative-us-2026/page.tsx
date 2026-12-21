import { LuxuryHairDryerLandingPage } from "@/components/LuxuryHairDryerLandingPage";
import { getHairGuide, hairGuideMetadata } from "@/data/hairGuides";

const slug = "best-dyson-supersonic-nural-alternative-uk-2026";
const guide = getHairGuide(slug);

export const metadata = hairGuideMetadata(slug, "us");

export default function Page() {
  return <LuxuryHairDryerLandingPage market="us" guide={guide} />;
}
