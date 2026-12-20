import { LuxuryHairDryerLandingPage } from "@/components/LuxuryHairDryerLandingPage";
import { getHairGuide, hairGuideMetadata } from "@/data/hairGuides";

const slug = "muuhu-vs-dyson-supersonic-nural-uk";
const guide = getHairGuide(slug);

export const metadata = hairGuideMetadata(slug);

export default function Page() {
  return <LuxuryHairDryerLandingPage guide={guide} />;
}
