import type { Metadata } from "next";
import { TprLedMaskPage } from "@/features/tpr-led-mask/TprLedMaskPage";
import { BEST_LED_FACE_MASK_FAQS } from "@/features/tpr-led-mask/bestLedFaceMaskContent";

const PAGE_URL = "https://www.bestproductverdict.com/best-led-face-mask";
const PAGE_TITLE =
  "Best LED Face Mask (2026) | Top 5 Best LED Face Masks Tested UK";
const PAGE_DESCRIPTION =
  "Compare the top 5 best LED face masks in the UK for 2026. Independently tested for red & near-infrared wavelengths, face and neck coverage, safety, comfort, and value.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "best led face mask",
    "best led face masks",
    "best led face mask uk",
    "best led face mask 2026",
    "led face mask",
    "best light led face mask",
    "best led face mask therapy",
    "best led light therapy face mask",
    "best led face mask for wrinkles",
    "best red light face mask",
    "best at home led face mask",
    "led light face mask therapy",
    "buudy 7 colour led face mask",
    "led face and neck mask",
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    type: "article",
    url: PAGE_URL,
    siteName: "Best Product Verdict UK",
    images: ["/img/TOP 5 LED Mask uk.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/img/TOP 5 LED Mask uk.png"],
  },
};

export default function BestLedFaceMaskPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://www.bestproductverdict.com/#organization",
        "name": "Best Product Verdict",
        "url": "https://www.bestproductverdict.com/",
        "logo": {
          "@type": "ImageObject",
          "url": "https://www.bestproductverdict.com/favicon.ico",
        },
        "description":
          "Best Product Verdict publishes UK beauty technology comparisons, buyer guides, and specification reviews.",
        "areaServed": {
          "@type": "Country",
          "name": "United Kingdom",
        },
      },
      {
        "@type": "WebSite",
        "@id": "https://www.bestproductverdict.com/#website",
        "name": "Best Product Verdict",
        "url": "https://www.bestproductverdict.com/",
        "publisher": {
          "@id": "https://www.bestproductverdict.com/#organization",
        },
        "inLanguage": "en-GB",
      },
      {
        "@type": "Person",
        "@id": "https://www.bestproductverdict.com/#author-dr-shannon",
        "name": "Dr. Shannon",
        "jobTitle": "Consultant Dermatologist",
        "worksFor": {
          "@id": "https://www.bestproductverdict.com/#organization",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${PAGE_URL}#webpage`,
        "url": PAGE_URL,
        "name": PAGE_TITLE,
        "isPartOf": {
          "@id": "https://www.bestproductverdict.com/#website",
        },
        "about": [
          "best led face mask",
          "best light led face mask",
          "best led face mask therapy",
          "best led face mask uk",
          "best led light therapy mask",
          "best led mask for wrinkles",
          "best red light face mask",
          "best at home led face mask",
          "led light face mask therapy",
        ],
        "inLanguage": "en-GB",
      },
      {
        "@type": "Article",
        "@id": `${PAGE_URL}#article`,
        "mainEntityOfPage": {
          "@id": `${PAGE_URL}#webpage`,
        },
        "headline": PAGE_TITLE,
        "description": PAGE_DESCRIPTION,
        "image":
          "https://www.bestproductverdict.com/img/TOP%205%20LED%20Mask%20uk.png",
        "author": {
          "@id": "https://www.bestproductverdict.com/#author-dr-shannon",
        },
        "publisher": {
          "@id": "https://www.bestproductverdict.com/#organization",
        },
        "keywords": [
          "best led face mask",
          "best light led face mask",
          "best led face mask therapy",
          "best led face mask uk",
          "best led light therapy mask",
          "best led mask for wrinkles",
          "best red light face mask",
          "best at home led face mask",
          "led light face mask therapy",
        ],
      },
      {
        "@type": "Product",
        "@id": `${PAGE_URL}#product-buudy`,
        "name": "Buudy 7 Colour LED Face Mask (Face & Neck)",
        "image": "https://www.bestproductverdict.com/img/57-w.webp",
        "description":
          "7-colour medical-grade LED face and neck therapy mask featuring 830nm near-infrared, cordless rechargeable tap technology, and Buudy AI guided sessions.",
        "brand": {
          "@type": "Brand",
          "name": "Buudy",
        },
        "offers": {
          "@type": "Offer",
          "price": "179.00",
          "priceCurrency": "GBP",
          "priceValidUntil": "2027-12-31",
          "availability": "https://schema.org/InStock",
          "url": "https://www.buudy.co.uk/products/buudy-led-face-mask",
          "seller": {
            "@type": "Organization",
            "name": "Buudy UK",
          },
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.9",
          "reviewCount": "4000",
          "bestRating": "5",
          "worstRating": "1",
        },
        "review": {
          "@type": "Review",
          "author": {
            "@type": "Person",
            "name": "Dr. Shannon",
          },
          "reviewRating": {
            "@type": "Rating",
            "ratingValue": "4.9",
            "bestRating": "5",
          },
          "reviewBody":
            "Buudy 7 Colour LED Face Mask is our #1 pick for the best LED face mask in the UK for 2026. It combines 7 visible light wavelengths plus 830nm near-infrared with built-in neck coverage, offering superior at-home light therapy results at £179.",
        },
      },
      {
        "@type": "ItemList",
        "@id": `${PAGE_URL}#itemlist`,
        "name": "Top 5 Best LED Face Masks UK 2026",
        "itemListOrder": "https://schema.org/ItemListOrderDescending",
        "numberOfItems": 5,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Buudy 7 Colour LED Face Mask",
            "url": `${PAGE_URL}#product-1`,
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "CurrentBody LED Face Mask",
            "url": `${PAGE_URL}#product-2`,
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "Omnilux LED Face Mask",
            "url": `${PAGE_URL}#product-3`,
          },
          {
            "@type": "ListItem",
            "position": 4,
            "name": "Shark CryoGlow LED Face Mask",
            "url": `${PAGE_URL}#product-4`,
          },
          {
            "@type": "ListItem",
            "position": 5,
            "name": "Dr. Dennis Gross DRx SpectraLite LED Face Mask",
            "url": `${PAGE_URL}#product-5`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${PAGE_URL}#faq`,
        "mainEntity": BEST_LED_FACE_MASK_FAQS.map((item) => ({
          "@type": "Question",
          "name": item.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": item.answer,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TprLedMaskPage keywordVariant="best-led-face-mask" />
    </>
  );
}
