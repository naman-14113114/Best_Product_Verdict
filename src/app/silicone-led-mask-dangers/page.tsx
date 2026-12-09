import type { Metadata } from "next";
import { TprSiliconeDangersPage } from "@/features/tpr-silicone-dangers/TprSiliconeDangersPage";
import { getLedMaskGuide } from "@/data/ledMaskGuidesData";

const guide = getLedMaskGuide("silicone-led-mask-dangers");

export const metadata: Metadata = {
  title: guide.seoTitle,
  description: guide.seoDescription,
  keywords: guide.keywords,
  alternates: {
    canonical: `https://www.bestproductverdict.com/${guide.slug}`,
  },
  openGraph: {
    title: guide.seoTitle,
    description: guide.seoDescription,
    type: "article",
    url: `https://www.bestproductverdict.com/${guide.slug}`,
    siteName: "Best Product Verdict UK",
    images: ["/img/TOP 5 LED Mask uk.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: guide.seoTitle,
    description: guide.seoDescription,
    images: ["/img/TOP 5 LED Mask uk.png"],
  },
};

export default function SiliconeLedMaskDangersPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `https://www.bestproductverdict.com/${guide.slug}#webpage`,
        "url": `https://www.bestproductverdict.com/${guide.slug}`,
        "name": guide.seoTitle,
        "inLanguage": "en-GB",
      },
      {
        "@type": "Article",
        "@id": `https://www.bestproductverdict.com/${guide.slug}#article`,
        "headline": "Why Silicone LED Masks Are Damaging Your Skin",
        "description": guide.seoDescription,
        "image": "https://www.bestproductverdict.com/img/TOP%205%20LED%20Mask%20uk.png",
        "inLanguage": "en-GB",
        "author": {
          "@type": "Person",
          "name": "Dr. Shannon",
          "jobTitle": "Certified Dermatologist",
        },
        "publisher": {
          "@type": "Organization",
          "name": "Best Product Verdict",
          "url": "https://www.bestproductverdict.com",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TprSiliconeDangersPage />
    </>
  );
}
