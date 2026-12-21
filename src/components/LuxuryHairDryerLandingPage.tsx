"use client";

import Script from "next/script";
import Link from "next/link";
import React, {
  useEffect,
  createContext,
  useContext,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Play,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  MUUHU_HAIR_URL,
  type HairGuide,
  type HairGuideProduct,
} from "@/data/hairGuides";
import { bestHairDryerProductContent } from "@/data/bestHairDryerProductContent";
import { bestHairDryerLandingProductContent } from "@/data/bestHairDryerLandingProductContent";

import { hairCopy, hairMarketPath, hairMoney, hairStoreUrl, US_HAIR_PRODUCTS, type HairMarket } from "@/lib/hairMarkets";

const HairMarketContext = createContext<HairMarket>("uk");

function localizeContent(content: ReactNode, market: HairMarket): ReactNode {
  if (typeof content === "string") return hairCopy(content, market);
  if (Array.isArray(content)) return content.map((child) => localizeContent(child, market));
  if (!React.isValidElement<{ children?: ReactNode }>(content)) return content;
  if (market === "us" && content.type === "li") {
    const first = React.Children.toArray(content.props.children)[0];
    if (React.isValidElement<{ children?: ReactNode }>(first) && typeof first.props.children === "string" && /Certified for UK Safety|UK Ready/.test(first.props.children)) {
      return React.cloneElement(content, {}, <><strong>US Ready:</strong> Supplied with a US 2-pin plug rated for 110–120V.</>);
    }
  }
  return React.cloneElement(content, {}, localizeContent(content.props.children, market));
}

function localizeProduct(product: Product, market: HairMarket): Product {
  const localized = {
    ...product,
    description: product.description?.map((text) => hairCopy(text, market)),
    pros: product.pros?.map((text) => hairCopy(text, market)),
    cons: product.cons?.map((text) => hairCopy(text, market)),
    descriptionContent: localizeContent(product.descriptionContent, market),
    prosContent: localizeContent(product.prosContent, market),
    consContent: localizeContent(product.consContent, market),
  };
  if (product.isWinner) return { ...localized, price: hairMoney(market, 149), originalPrice: hairMoney(market, 299), link: hairStoreUrl(market) };
  if (market === "uk") return localized;
  const usOffer = US_HAIR_PRODUCTS[product.id];
  if (product.id === 4) {
    return { ...localized, ...usOffer, originalPrice: undefined,
      description: ["Cloud Nine's Airshot Pro is included for comparison with the UK shortlist. Its manufacturer specifies a 220–240V power supply, so this model is unsuitable for standard US household outlets."],
      pros: ["Design: Lightweight dryer with adjustable heat and a magnetic diffuser."],
      cons: ["US compatibility: The manufacturer advises against using an adapter or voltage converter.", "US pricing: No compatible US model was verified."],
      descriptionContent: undefined, prosContent: undefined, consContent: undefined,
    };
  }
  return { ...localized, ...usOffer };
}

const ATTRIBUTION_QUERY_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "msclkid",
  "gclid",
  "fbclid",
] as const;

type TrackingWindow = Window & {
  dataLayer?: Array<Record<string, unknown>>;
  uetq?: {
    push: (...args: unknown[]) => unknown;
  };
};

type Product = {
  id: number;
  rank: string;
  rankNumber: number;
  name: string;
  shortName: string;
  image: string;
  heroImage?: string;
  price: string;
  originalPrice?: string;
  rating: string;
  ratingValue: number;
  link: string;
  isWinner: boolean;
  description?: string[];
  pros?: string[];
  cons?: string[];
  descriptionContent?: ReactNode;
  prosContent?: ReactNode;
  consContent?: ReactNode;
  metrics: Array<{ label: string; value: number }>;
};

const defaultCriteria = [
  "Real drying speed and airflow confidence",
  "Heat protection and temperature control",
  "Frizz reduction and smooth finish",
  "Weight, balance and arm fatigue",
  "Included dryer attachments and diffuser support",
  "Fit for fine, thick, curly and damaged hair",
  "Ease of daily blow-dry routine",
  "Warranty, returns and buyer reassurance",
  "Current UK price and offer clarity",
  "Total value beyond basic drying",
];

const defaultGuideCriteria = [
  "Current UK price and total value",
  "Included attachment count",
  "Drying speed and airflow confidence",
  "Styling versatility across daily routines",
  "Curling and wave creation",
  "Smoothing and flyaway control",
  "Diffuser and textured-hair support",
  "Heat protection and intelligent control",
  "Warranty and guarantee strength",
  "Free gifts and offer clarity",
];

function getUkFormattedDate(market: HairMarket): string {
  try {
    return new Intl.DateTimeFormat(market === "us" ? "en-US" : "en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: market === "us" ? "America/New_York" : "Europe/London",
    }).format(new Date());
  } catch {
    const d = new Date();
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }
}

function normalizeMuuhuPriceCopy(text: string): string {
  return text
    .replace(/Dyson Airwrap/g, "Dyson Supersonic Nural")
    .replace(/Shark FlexStyle/g, "Shark SpeedStyle Pro");
}

function UKFlag({ className = "h-5 w-8 md:h-6 md:w-9" }: { className?: string }) {
  return (
    <svg
      aria-label="United Kingdom flag"
      className={`${className} overflow-hidden rounded-[3px] border border-white/40 shadow-xs inline-block shrink-0`}
      role="img"
      viewBox="0 0 38 24"
    >
      <rect fill="#012169" height="24" width="38" />
      <path d="M0 0 38 24M38 0 0 24" stroke="#fff" strokeWidth="5" />
      <path d="M0 0 38 24M38 0 0 24" stroke="#c8102e" strokeWidth="2" />
      <path d="M19 0v24M0 12h38" stroke="#fff" strokeWidth="8" />
      <path d="M19 0v24M0 12h38" stroke="#c8102e" strokeWidth="4" />
    </svg>
  );
}

/* Gold/Amber Rating Stars (exact BestProductVerdict Brush theme parity) */
function RatingStarIcon({
  fill = 1,
  size = 20,
}: {
  fill?: number;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(1, fill));
  return (
    <span
      className="relative inline-block shrink-0"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="currentColor"
        className="absolute inset-0 text-slate-200"
      >
        <path d="M12 2.2l2.92 5.92 6.53.95-4.73 4.6 1.12 6.51L12 17.1l-5.84 3.08 1.12-6.51-4.73-4.6 6.53-.95L12 2.2z" />
      </svg>
      {clamped > 0 && (
        <span
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${clamped * 100}%` }}
        >
          <svg
            viewBox="0 0 24 24"
            width={size}
            height={size}
            fill="currentColor"
            className="max-w-none text-[#f59e0b]"
          >
            <path d="M12 2.2l2.92 5.92 6.53.95-4.73 4.6 1.12 6.51L12 17.1l-5.84 3.08 1.12-6.51-4.73-4.6 6.53-.95L12 2.2z" />
          </svg>
        </span>
      )}
    </span>
  );
}

function RatingStars({
  rating,
  size = 20,
  forceFull = false,
  className = "",
}: {
  rating: number;
  size?: number;
  forceFull?: boolean;
  className?: string;
}) {
  const effective = forceFull ? 5 : rating;
  return (
    <div
      className={`inline-flex items-center justify-center gap-0.5 ${className}`}
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {[0, 1, 2, 3, 4].map((index) => (
        <RatingStarIcon key={index} fill={effective - index} size={size} />
      ))}
    </div>
  );
}

const bestHairDryerProducts: Product[] = [
  {
    id: 1,
    rank: "#1",
    rankNumber: 1,
    name: "Muuhu AirPro",
    shortName: "Muuhu AirPro",
    image: "/img/hair/muuhu-product-1a-best-hair.webp",
    heroImage: "/img/hair/muuhu-product-1a-best-hair.webp",
    price: "£149",
    originalPrice: "£299",
    rating: "4.9 / 5",
    ratingValue: 4.9,
    link: MUUHU_HAIR_URL,
    isWinner: true,
    ...bestHairDryerProductContent.muuhu,
    metrics: [
      { label: "Drying Speed", value: 97 },
      { label: "Heat Protection", value: 96 },
      { label: "Frizz Control", value: 95 },
      { label: "Attachment Value", value: 98 },
      { label: "Value for Money", value: 100 },
    ],
  },
  {
    id: 2,
    rank: "#2",
    rankNumber: 2,
    name: "Dyson Supersonic Nural",
    shortName: "Dyson Nural",
    image: "/img/hair/dyson-supersonic-nural-no-attachments-card.webp",
    heroImage: "/img/hair/dyson-supersonic-nural-no-attachments-card.webp",
    price: "£299.99",
    originalPrice: "£399.99",
    rating: "4.4 / 5",
    ratingValue: 4.4,
    link: "https://amzn.to/4yH7gW5",
    isWinner: false,
    ...bestHairDryerProductContent.dysonSupersonic,
    metrics: [
      { label: "Drying Speed", value: 95 },
      { label: "Heat Protection", value: 95 },
      { label: "Frizz Control", value: 93 },
      { label: "Attachment Value", value: 86 },
      { label: "Value for Money", value: 64 },
    ],
  },
  {
    id: 4,
    rank: "#3",
    rankNumber: 3,
    name: "Cloud Nine Airshot Pro",
    shortName: "Cloud Nine",
    image: "/img/hair/cloudenine.webp",
    heroImage: "/img/hair/cloudenine.webp",
    price: "£229",
    rating: "4.5 / 5",
    ratingValue: 4.5,
    link: "https://amzn.to/4fmAX7o",
    isWinner: false,
    ...bestHairDryerProductContent.cloudNineAirshotPro,
    metrics: [
      { label: "Drying Speed", value: 91 },
      { label: "Heat Protection", value: 88 },
      { label: "Frizz Control", value: 89 },
      { label: "Attachment Value", value: 76 },
      { label: "Value for Money", value: 72 },
    ],
  },
  {
    id: 3,
    rank: "#4",
    rankNumber: 4,
    name: "Shark SpeedStyle Pro",
    shortName: "Shark Pro",
    image: "/img/hair/shark-speedstyle-pro-flat-card.webp",
    heroImage: "/img/hair/shark-speedstyle-pro-flat-card.webp",
    price: "£169.99",
    rating: "4.6 / 5",
    ratingValue: 4.6,
    link: "https://amzn.to/4htIum3",
    isWinner: false,
    ...bestHairDryerProductContent.sharkSpeedStyleProFlex,
    metrics: [
      { label: "Drying Speed", value: 89 },
      { label: "Heat Protection", value: 87 },
      { label: "Frizz Control", value: 86 },
      { label: "Attachment Value", value: 74 },
      { label: "Value for Money", value: 70 },
    ],
  },
  {
    id: 5,
    rank: "#5",
    rankNumber: 5,
    name: "ghd Helios",
    shortName: "ghd Helios",
    image: "/img/hair/ghd.jpg",
    heroImage: "/img/hair/ghd.jpg",
    price: "£189",
    rating: "4.5 / 5",
    ratingValue: 4.5,
    link: "https://amzn.to/4xmMeuD",
    isWinner: false,
    ...bestHairDryerProductContent.ghdHelios,
    metrics: [
      { label: "Drying Speed", value: 90 },
      { label: "Heat Protection", value: 82 },
      { label: "Frizz Control", value: 82 },
      { label: "Attachment Value", value: 55 },
      { label: "Value for Money", value: 60 },
    ],
  },
];

const bestHairDryerLandingProducts: Product[] = bestHairDryerProducts.map(
  (product) => {
    const content =
      product.id === 1
        ? bestHairDryerLandingProductContent.muuhu
        : product.id === 2
          ? bestHairDryerLandingProductContent.dysonSupersonic
          : product.id === 3
            ? bestHairDryerLandingProductContent.sharkSpeedStyleProFlex
            : product.id === 4
              ? bestHairDryerLandingProductContent.cloudNineAirshotPro
              : bestHairDryerLandingProductContent.ghdHelios;

    return {
      ...product,
      ...content,
      image:
        product.id === 1
          ? "/img/hair/muuhu-product-1a-best-hair.webp"
          : product.image,
    };
  },
);

type ComparisonSpec = {
  motorPower: string;
  attachments: string;
  autoWrapCurlers: boolean;
  diffuserIncluded: boolean;
  brushAttachments: boolean;
  ionicHeatControl: boolean;
  appCompanion: boolean;
  freeGifts: boolean;
  trialPeriod: string;
  freeDelivery: boolean;
};

const COMPARISON_SPECS_BY_ID: Record<number, ComparisonSpec> = {
  1: {
    motorPower: "1,600W · 110k RPM",
    attachments: "7 Included",
    autoWrapCurlers: true,
    diffuserIncluded: true,
    brushAttachments: true,
    ionicHeatControl: true,
    appCompanion: true,
    freeGifts: true,
    trialPeriod: "90-Day Money-Back",
    freeDelivery: true,
  },
  2: {
    motorPower: "110k RPM V9",
    attachments: "5 Included",
    autoWrapCurlers: false,
    diffuserIncluded: true,
    brushAttachments: false,
    ionicHeatControl: true,
    appCompanion: false,
    freeGifts: false,
    trialPeriod: "35-Day Returns",
    freeDelivery: true,
  },
  4: {
    motorPower: "1,600W",
    attachments: "3 Included",
    autoWrapCurlers: false,
    diffuserIncluded: true,
    brushAttachments: false,
    ionicHeatControl: true,
    appCompanion: false,
    freeGifts: false,
    trialPeriod: "Standard Returns",
    freeDelivery: true,
  },
  3: {
    motorPower: "High-Velocity",
    attachments: "4 Included",
    autoWrapCurlers: false,
    diffuserIncluded: true,
    brushAttachments: true,
    ionicHeatControl: true,
    appCompanion: false,
    freeGifts: false,
    trialPeriod: "30-Day Returns",
    freeDelivery: true,
  },
  5: {
    motorPower: "Salon Motor",
    attachments: "1 Included",
    autoWrapCurlers: false,
    diffuserIncluded: false,
    brushAttachments: false,
    ionicHeatControl: true,
    appCompanion: false,
    freeGifts: false,
    trialPeriod: "No Trial",
    freeDelivery: true,
  },
};

type ComparisonRowDef =
  | {
      key:
        | "autoWrapCurlers"
        | "diffuserIncluded"
        | "brushAttachments"
        | "ionicHeatControl"
        | "appCompanion"
        | "freeGifts"
        | "freeDelivery";
      label: string;
      kind: "boolean";
    }
  | {
      key: "motorPower" | "attachments" | "trialPeriod";
      label: string;
      kind: "text";
    }
  | {
      key: "price";
      label: string;
      kind: "price";
    };

const HAIR_COMPARISON_ROWS: ComparisonRowDef[] = [
  { key: "motorPower", label: "Motor & Power", kind: "text" },
  { key: "attachments", label: "Included Attachments", kind: "text" },
  { key: "autoWrapCurlers", label: "Auto-Wrap Curlers", kind: "boolean" },
  { key: "diffuserIncluded", label: "Diffuser Included", kind: "boolean" },
  { key: "brushAttachments", label: "Brush Attachments", kind: "boolean" },
  { key: "ionicHeatControl", label: "Ionic & Heat Control", kind: "boolean" },
  { key: "appCompanion", label: "Free Companion App", kind: "boolean" },
  { key: "freeGifts", label: "Free Gift Bundle (£99)", kind: "boolean" },
  { key: "trialPeriod", label: "Risk-Free Trial", kind: "text" },
  { key: "freeDelivery", label: "Free UK Delivery", kind: "boolean" },
  { key: "price", label: "Price", kind: "price" },
];

const prosLabels = [
  "Best fit",
  "Styling range",
  "Value case",
  "Confidence",
  "Daily use",
  "Buyer advantage",
];

const consLabels = [
  "Watchout",
  "Bundle note",
  "Buyer note",
  "Value note",
  "Fit note",
];

function ensureLabel(point: string, labels: string[], index: number) {
  if (point.includes(":")) return point;
  return `${labels[index] ?? "Point"}: ${point}`;
}

function normalizeGuideCriteria(guide: HairGuide) {
  const seen = new Set<string>();
  const merged = [...guide.criteria, ...defaultGuideCriteria].filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return merged.slice(0, 10);
}

function guideHeadlineTitle(guide: HairGuide) {
  return guide.headline.replace(/\s+UK\s+2026$/i, "").replace(/\s+UK$/i, "");
}

function isDirectVsGuide(guide: HairGuide) {
  return (
    guide.slug === "muuhu-vs-dyson-supersonic-nural-uk" ||
    guide.slug === "muuhu-vs-shark-speedstyle-pro-uk" ||
    guide.slug === "muuhu-vs-ghd-helios-uk"
  );
}

function shouldKeepGuideProduct(guide: HairGuide, product: HairGuideProduct) {
  if (!isDirectVsGuide(guide)) return true;

  const name = product.name.toLowerCase();
  if (product.isWinner || name.includes("muuhu")) return true;
  if (guide.slug === "muuhu-vs-dyson-supersonic-nural-uk")
    return name.includes("dyson");
  if (guide.slug === "muuhu-vs-shark-speedstyle-pro-uk")
    return name.includes("shark");
  if (guide.slug === "muuhu-vs-ghd-helios-uk")
    return name.includes("ghd") || name.includes("helios");

  return false;
}

function guideProductId(product: HairGuideProduct) {
  const name = product.name.toLowerCase();
  if (name.includes("muuhu")) return 1;
  if (name.includes("dyson")) return 2;
  if (name.includes("shark")) return 3;
  if (name.includes("cloud nine")) return 4;
  if (name.includes("ghd")) return 5;
  return Number(product.rank) || 99;
}

function guideProductDescription(product: HairGuideProduct, guide: HairGuide) {
  const comparisonFocus = normalizeGuideCriteria(guide)
    .slice(0, 4)
    .join(", ");
  const intent = guide.cardTitle.toLowerCase();

  if (product.isWinner) {
    return [
      normalizeMuuhuPriceCopy(
        `${product.summary} For ${intent}, that combination matters because buyers need a dryer that handles the specific routine without forcing them to purchase several separate tools.`,
      ),
      normalizeMuuhuPriceCopy(
        `${guide.quickTake} Muuhu is positioned as the No. 1 pick after weighting ${comparisonFocus}. Its diffuser, concentrator, brushes and left/right curlers cover drying, smoothing, volume and curl finishing in one kit.`,
      ),
      normalizeMuuhuPriceCopy(
        `The deciding points are practical: ${guide.winnerBullets.join(" ")} The £149 offer (was £299), £99 gift bundle, 2-year warranty and 90-day money-back guarantee make it the strongest overall value.`,
      ),
    ];
  }

  return [
    normalizeMuuhuPriceCopy(
      `${product.summary} On this ${intent} page, those strengths matter because ${normalizeGuideCriteria(guide)
        .slice(0, 2)
        .join(" and ")
        .toLowerCase()} directly shape the buyer's result.`,
    ),
    normalizeMuuhuPriceCopy(
      `${product.name} has a clear place in the comparison for ${product.bestFor.toLowerCase()} It remains a credible option for shoppers who prefer its dryer-first design, brand familiarity and current UK pricing.`,
    ),
    normalizeMuuhuPriceCopy(
      `Muuhu moves ahead on the combined buying case. When we weight ${comparisonFocus}, Muuhu's £149 seven-attachment kit, £99 gift bundle, 2-year warranty and 90-day guarantee make the decision easier for value-focused shoppers.`,
    ),
  ];
}

function guideProductToAdvertorialProduct(
  product: HairGuideProduct,
  guide: HairGuide,
  index: number,
): Product {
  const approvedProduct = bestHairDryerProducts.find(
    (candidate) => candidate.id === guideProductId(product),
  );
  const description = guideProductDescription(product, guide);

  if (approvedProduct) {
    return {
      ...approvedProduct,
      rank: `#${index + 1}`,
      rankNumber: index + 1,
      description,
      descriptionContent: undefined,
      isWinner: Boolean(product.isWinner),
      link: product.link ?? approvedProduct.link,
    };
  }

  const numericRating = parseFloat(product.rating) || 4.5;
  return {
    id: guideProductId(product),
    rank: `#${index + 1}`,
    rankNumber: index + 1,
    name: product.name,
    shortName: product.name,
    image: product.image,
    heroImage: product.image,
    price: normalizeMuuhuPriceCopy(product.price),
    originalPrice: product.isWinner ? "£299" : undefined,
    rating: product.rating,
    ratingValue: numericRating,
    link: product.isWinner
      ? (product.link ?? MUUHU_HAIR_URL)
      : (product.link ?? "#"),
    isWinner: Boolean(product.isWinner),
    description,
    pros: product.pros.map((point, pointIndex) =>
      normalizeMuuhuPriceCopy(ensureLabel(point, prosLabels, pointIndex)),
    ),
    cons: product.watchouts.map((point, pointIndex) =>
      normalizeMuuhuPriceCopy(ensureLabel(point, consLabels, pointIndex)),
    ),
    metrics: product.metrics,
  };
}

function getGuideProducts(guide: HairGuide) {
  return guide.products
    .filter((product) => shouldKeepGuideProduct(guide, product))
    .map((product, index) =>
      guideProductToAdvertorialProduct(product, guide, index),
    );
}

function getThreeWayProducts(products: Product[]) {
  const muuhu = products.find((product) => product.id === 1);
  const shark = products.find((product) => product.id === 3);
  const dyson = products.find((product) => product.id === 2);

  return [muuhu, shark, dyson]
    .filter((product): product is Product => Boolean(product))
    .map((product, index) => ({
      ...product,
      rank: `#${index + 1}`,
      rankNumber: index + 1,
    }));
}

function handleOutboundClick(
  event: MouseEvent<HTMLAnchorElement>,
  setLoadingTarget: (target: string) => void,
  target: string,
  pageType = "best_hair_dryer_uk_2026",
) {
  const href = event.currentTarget.getAttribute("href");
  if (!href || href === "#") {
    event.preventDefault();
    return;
  }

  try {
    const destination = new URL(event.currentTarget.href, window.location.href);
    if (["uk.muuhu.com", "www.muuhu.com", "muuhu.com"].includes(destination.hostname)) {
      const current = new URL(window.location.href);
      ATTRIBUTION_QUERY_KEYS.forEach((key) => {
        const value = current.searchParams.get(key);
        if (value && !destination.searchParams.has(key)) {
          destination.searchParams.set(key, value);
        }
      });

      if (!destination.searchParams.has("utm_source")) {
        destination.searchParams.set("utm_source", "bestproductverdict");
      }
      if (!destination.searchParams.has("utm_medium")) {
        destination.searchParams.set("utm_medium", "comparison");
      }
      if (!destination.searchParams.has("utm_campaign")) {
        destination.searchParams.set("utm_campaign", `${destination.searchParams.get("market") === "us" ? "us" : "uk"}_hair_dryer_2026`);
      }

      event.currentTarget.href = destination.toString();

      const trackingWindow = window as TrackingWindow;
      const payload = {
        event_category: "comparison",
        event_label: target,
        outbound_url: destination.toString(),
        page_type: pageType,
      };

      trackingWindow.dataLayer = trackingWindow.dataLayer ?? [];
      trackingWindow.dataLayer.push({
        event: "muuhu_outbound_click",
        ecommerce: null,
        ...payload,
      });
      trackingWindow.dataLayer.push({
        event: "affiliate_click",
        ...payload,
      });
      trackingWindow.uetq?.push("event", "muuhu_outbound_click", payload);
      trackingWindow.uetq?.push("event", "affiliate_click", payload);
    }
  } catch {
    // Keep native anchor navigation intact if attribution parsing fails.
  }

  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  ) {
    return;
  }

  setLoadingTarget(target);
}

/* Amber/Gold Action Button (exact BestProductVerdict Brush & Mask theme parity) */
function OfficialButton({
  href,
  targetId,
  loadingTarget,
  setLoadingTarget,
  children,
  className = "",
  testId,
  pageType,
}: {
  href: string;
  targetId: string;
  loadingTarget: string | null;
  setLoadingTarget: (target: string) => void;
  children: ReactNode;
  className?: string;
  testId?: string;
  pageType?: string;
}) {
  const isLoading = loadingTarget === targetId;

  return (
    <a
      href={href === "#" ? undefined : href}
      target={href === "#" ? undefined : "_blank"}
      rel="noopener noreferrer sponsored"
      data-testid={testId}
      data-outbound-button="true"
      aria-busy={isLoading}
      onClick={(event) =>
        handleOutboundClick(event, setLoadingTarget, targetId, pageType)
      }
      className={`group relative inline-flex min-h-11 sm:min-h-12 w-full items-center justify-center overflow-hidden rounded-full bg-[#f9ad26] hover:bg-[#ea9602] border-2 border-[#e09819] px-6 py-2.5 sm:py-3 text-center text-lg md:text-xl font-black text-[#0e1a2f] shadow-md transition-all duration-200 active:scale-[0.99] cursor-pointer ${className}`}
    >
      {isLoading ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 rounded-full border-2 border-[#0e1a2f] border-t-transparent animate-spin" />
          <span className="text-sm uppercase tracking-wide">
            Opening Official Store...
          </span>
        </span>
      ) : (
        <>
          <span className="relative z-10 flex items-center justify-center gap-2 whitespace-nowrap">
            <span>{children}</span>
            <ChevronRight
              className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:animate-[shimmer_1.5s_infinite]" />
        </>
      )}
    </a>
  );
}

/* Metric Progress Bar (Deep Royal Blue Fill, IntersectionObserver animation) */
function MetricBar({ label, value }: { label: string; value: number }) {
  const [animatedWidth, setAnimatedWidth] = useState(0);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimatedWidth(value);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    if (barRef.current) {
      observer.observe(barRef.current);
    }

    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={barRef} className="mb-3">
      <div className="flex justify-between text-xs sm:text-sm font-semibold mb-1 text-slate-700">
        <span>{label}</span>
        <span className="font-bold text-[#1d4a93]">{value}%</span>
      </div>
      <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#1d4a93] rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${animatedWidth}%` }}
        />
      </div>
    </div>
  );
}

/* Corner Rank Ribbon (Deep Royal Blue for #1, Slate for #2-#5) */
function RankRibbon({
  rank,
  featured = false,
}: {
  rank: string;
  featured?: boolean;
}) {
  const outerSize = featured ? "h-[106px] w-[124px]" : "h-[90px] w-[106px]";
  const triangleSize = featured ? "h-[96px] w-[114px]" : "h-[80px] w-[96px]";
  const textBox = featured ? "h-[70px] w-[74px]" : "h-[58px] w-[62px]";
  const textSize = featured ? "text-[1.85rem]" : "text-[1.45rem]";

  return (
    <div
      aria-label={`Rank ${rank}`}
      className={`pointer-events-none absolute left-0 top-0 z-30 overflow-visible rounded-tl-3xl ${outerSize}`}
    >
      {featured && (
        <div
          className={`absolute left-[7px] top-[7px] rounded-tl-3xl bg-black/40 blur-[1px] [clip-path:polygon(0_0,100%_0,0_100%)] ${triangleSize}`}
        />
      )}
      <div
        className={`absolute left-0 top-0 rounded-tl-3xl [clip-path:polygon(0_0,100%_0,0_100%)] ${triangleSize} ${
          featured
            ? "bg-gradient-to-br from-[#2b5ba3] via-[#1d4a93] to-[#0e2e62] shadow-[0_18px_28px_rgba(17,57,123,0.35),inset_0_2px_0_rgba(255,255,255,0.35)]"
            : "bg-gradient-to-br from-slate-500 via-slate-600 to-slate-800 shadow-[0_10px_18px_rgba(0,0,0,0.2)]"
        }`}
      />
      {featured && (
        <div
          className={`absolute left-[2px] top-[2px] rounded-tl-3xl bg-[linear-gradient(135deg,rgba(255,255,255,0.5)_0%,rgba(255,255,255,0.16)_32%,rgba(255,255,255,0)_58%)] [clip-path:polygon(0_0,100%_0,0_100%)] ${triangleSize}`}
        />
      )}
      <span
        className={`absolute left-0 top-0 flex items-center justify-center font-serif font-black leading-none text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)] ${textBox} ${textSize}`}
      >
        {rank}
      </span>
    </div>
  );
}

/**
 * Exact 2-layer hero showcase matching TrustpilotReview hair dryer pages:
 * - 5 products: white rounded bar holding 4 competitors with #1 Muuhu AirPro floating center.
 * - 3 products: Shark left, Dyson right, #1 Muuhu AirPro floating center.
 * - 2 products (VS pages): clean side-by-side showcase with red italic VS.
 */
function TopProductsHeroShowcase({ products }: { products: Product[] }) {
  const winner = products[0];
  const competitors = products.slice(1);

  if (!winner) return null;

  if (competitors.length === 1) {
    const rival = competitors[0];
    return (
      <div className="relative w-full max-w-4xl mx-auto mb-10 md:mb-12 px-1 sm:px-2">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-5 md:gap-8">
          <div className="rounded-2xl sm:rounded-3xl bg-white border-2 border-white ring-1 ring-slate-900/10 shadow-[0_18px_40px_rgba(0,0,0,0.16)] overflow-hidden p-2 sm:p-4 flex flex-col items-center">
            <div className="w-full aspect-square flex items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl bg-white">
              <img
                src={winner.heroImage ?? winner.image}
                alt={winner.name}
                loading="eager"
                fetchPriority="high"
                decoding="sync"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="mt-2 sm:mt-3 font-bold text-slate-900 text-xs sm:text-base md:text-lg leading-tight">
              {winner.shortName}
            </p>
            <div className="flex items-baseline justify-center gap-1.5 mt-0.5">
              <span className="text-base sm:text-2xl font-black text-slate-900">
                {winner.price}
              </span>
              {winner.originalPrice ? (
                <span className="text-[10px] sm:text-sm text-slate-400 line-through font-medium">
                  {winner.originalPrice}
                </span>
              ) : null}
            </div>
          </div>

          <span
            aria-label="versus"
            className="font-serif italic font-black text-red-500 text-2xl sm:text-4xl md:text-5xl tracking-[0.06em] leading-none select-none"
          >
            VS
          </span>

          <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-[0_10px_28px_rgba(15,23,42,0.08)] overflow-hidden p-2 sm:p-4 flex flex-col items-center">
            <div className="w-full aspect-square flex items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl bg-white p-1 sm:p-2">
              <img
                src={rival.heroImage ?? rival.image}
                alt={rival.name}
                loading="eager"
                decoding="sync"
                className="w-full h-full object-contain mix-blend-multiply brightness-[1.08] contrast-[1.06]"
              />
            </div>
            <p className="mt-2 sm:mt-3 font-bold text-slate-900 text-xs sm:text-base md:text-lg leading-tight">
              {rival.shortName}
            </p>
            <div className="flex items-baseline justify-center gap-1.5 mt-0.5">
              <span className="text-base sm:text-2xl font-black text-slate-900">
                {rival.price}
              </span>
              {rival.originalPrice ? (
                <span className="text-[10px] sm:text-sm text-slate-400 line-through font-medium">
                  {rival.originalPrice}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (competitors.length === 2) {
    return (
      <div className="relative w-full max-w-5xl mx-auto mt-3 mb-12 md:mt-5 md:mb-16 py-4 sm:py-6 md:py-8">
        <div className="w-full rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.07)] px-3 py-4 sm:px-8 sm:py-6 md:px-12 md:py-8">
          <div className="grid grid-cols-[1fr_minmax(120px,30%)_1fr] items-center gap-2 sm:gap-6">
            <div className="flex items-center justify-center">
              <img
                src={competitors[0].heroImage ?? competitors[0].image}
                alt={competitors[0].name}
                loading="eager"
                decoding="sync"
                className="w-24 h-24 sm:w-36 sm:h-36 md:w-44 md:h-44 object-contain mix-blend-multiply brightness-[1.08] contrast-[1.06] pointer-events-none"
              />
            </div>
            <div aria-hidden="true" />
            <div className="flex items-center justify-center">
              <img
                src={competitors[1].heroImage ?? competitors[1].image}
                alt={competitors[1].name}
                loading="eager"
                decoding="sync"
                className="w-24 h-24 sm:w-36 sm:h-36 md:w-44 md:h-44 object-contain mix-blend-multiply brightness-[1.08] contrast-[1.06] pointer-events-none"
              />
            </div>
          </div>
        </div>

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[30%] min-w-[126px] max-w-[270px]">
          <img
            src={winner.heroImage ?? winner.image}
            alt={winner.name}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="w-full aspect-square rounded-xl sm:rounded-2xl md:rounded-3xl object-cover bg-white shadow-[0_18px_45px_rgba(0,0,0,0.30),0_8px_20px_rgba(0,0,0,0.16)] border-2 border-white ring-1 ring-slate-900/10 pointer-events-none"
          />
        </div>
      </div>
    );
  }

  const leftCompetitors = competitors.slice(0, 2);
  const rightCompetitors = competitors.slice(2, 4);

  return (
    <div className="relative w-full max-w-6xl mx-auto mt-3 mb-12 md:mt-5 md:mb-16 py-4 sm:py-6 md:py-9">
      <div className="w-full rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.07)] px-1.5 py-4 sm:px-6 sm:py-6 md:px-10 md:py-8">
        <div className="grid grid-cols-[1fr_1fr_84px_1fr_1fr] sm:grid-cols-[1fr_1fr_minmax(130px,24%)_1fr_1fr] items-center gap-0.5 sm:gap-3 md:gap-6">
          {leftCompetitors.map((comp) => (
            <div key={comp.id} className="flex items-center justify-center min-w-0">
              <img
                src={comp.heroImage ?? comp.image}
                alt={comp.name}
                loading="eager"
                decoding="sync"
                className="w-12 h-12 min-[410px]:w-14 min-[410px]:h-14 sm:w-28 sm:h-28 md:w-36 md:h-36 lg:w-40 lg:h-40 object-contain mix-blend-multiply brightness-[1.08] contrast-[1.06] pointer-events-none"
              />
            </div>
          ))}

          <div aria-hidden="true" />

          {rightCompetitors.map((comp) => (
            <div key={comp.id} className="flex items-center justify-center min-w-0">
              <img
                src={comp.heroImage ?? comp.image}
                alt={comp.name}
                loading="eager"
                decoding="sync"
                className="w-12 h-12 min-[410px]:w-14 min-[410px]:h-14 sm:w-28 sm:h-28 md:w-36 md:h-36 lg:w-40 lg:h-40 object-contain mix-blend-multiply brightness-[1.08] contrast-[1.06] pointer-events-none"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[92px] sm:w-[23%] sm:max-w-[265px]">
        <img
          src={winner.heroImage ?? winner.image}
          alt={winner.name}
          loading="eager"
          fetchPriority="high"
          decoding="sync"
          className="w-full aspect-square rounded-xl sm:rounded-2xl md:rounded-3xl object-cover bg-white shadow-[0_18px_45px_rgba(0,0,0,0.32),0_8px_20px_rgba(0,0,0,0.18)] border-2 border-white ring-1 ring-slate-900/10 pointer-events-none"
        />
      </div>
    </div>
  );
}

function EvaluationCriteria({
  criteria,
  headline,
  guide,
  productCount,
}: {
  criteria: string[];
  headline: string;
  guide?: HairGuide;
  productCount: number;
}) {
  const hairMarket = useContext(HairMarketContext);
  return (
    <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-10 shadow-sm border border-slate-200 mb-10 md:mb-16 w-full">
      <h2 className="text-[1.35rem] md:text-3xl font-bold text-slate-900 mb-5 md:mb-8 text-center font-serif leading-tight">
        {headline}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-4 mb-5 md:mb-8">
        {criteria.map((criterion, idx) => (
          <div key={idx} className="flex items-start gap-2.5 md:gap-3">
            <ShieldCheck className="text-[#1d4a93] shrink-0 mt-0.5 h-[18px] w-[18px] md:h-5 md:w-5" />
            <span className="font-semibold text-slate-700 text-[15px] md:text-base leading-snug">
              {criterion}
            </span>
          </div>
        ))}
      </div>
      <p className="text-center text-slate-600 bg-slate-50 p-3 md:p-4 rounded-xl border border-slate-200 text-[14px] md:text-base leading-snug md:leading-relaxed">
        {guide ? (
          <>
            For this guide, we evaluated{" "}
            <strong>{productCount} shortlisted {hairMarket.toUpperCase()} hair dryers</strong> around{" "}
            <strong>{hairCopy(guide.cardTitle, hairMarket).toLowerCase()}</strong>. Based on{" "}
            <strong>airflow &amp; heat control</strong>,{" "}
            <strong>included styling attachments</strong>,{" "}
            <strong>warranty &amp; trial terms</strong>, and{" "}
            <strong>overall value</strong>, Muuhu AirPro ranked #1 for {hairMarket.toUpperCase()} buyers.
          </>
        ) : (
          <>
            We thoroughly evaluated{" "}
            <strong>leading {hairMarket.toUpperCase()} hair dryers</strong> across{" "}
            <strong>240+ hours of comparative research</strong>. Based on{" "}
            <strong>published motor &amp; heat specifications</strong>,{" "}
            <strong>styling attachment coverage</strong>,{" "}
            <strong>insights from salon professionals</strong>, and{" "}
            <strong>verified consumer reviews</strong>, these five models stand
            out for{" "}
            <strong>
              drying speed, heat protection, frizz control, and overall value
            </strong>
            .
          </>
        )}
      </p>
    </div>
  );
}

/* Free Gifts Package Panel (Royal Blue palette matching Brush page) */
function PackagePanel({
  muuhuUrl,
  loadingTarget,
  setLoadingTarget,
  pageType,
}: {
  muuhuUrl: string;
  loadingTarget: string | null;
  setLoadingTarget: (target: string) => void;
  pageType: string;
}) {
  const hairMarket = useContext(HairMarketContext);
  return (
    <div className="mt-10 bg-gradient-to-br from-[#f0f5fd] to-[#e1ecfe] border-2 border-[#b8d2fb] rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-xl shadow-[#1d4a93]/10">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#b8d2fb]/40 rounded-full blur-3xl animate-pulse" />
      <div
        className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#1d4a93]/10 rounded-full blur-3xl animate-pulse"
        style={{ animationDelay: "1s" }}
      />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider mb-4 border border-[#b8d2fb]">
          <span className="text-lg">🎁</span> Free Gifts Included
        </div>

        <h4 className="font-extrabold text-2xl md:text-3xl text-slate-900 mb-4 leading-tight font-serif">
          Free Gifts Included in{" "}
          <span className="text-blue-600 bg-blue-100 px-2 rounded-md inline-block font-sans transform -rotate-1">
            Your Package ({hairMoney(hairMarket, 99)} Value)
          </span>
        </h4>

        <p className="text-slate-700 text-base md:text-lg leading-relaxed mb-8">
          While doing our research, we found that Muuhu is currently running a{" "}
          <strong className="font-extrabold bg-[#fef3c7] text-slate-900 px-2 py-0.5 rounded border border-amber-300 inline-block">
            Biggest Christmas Sale
          </strong>{" "}
          where you can get these premium accessories bundled for free with
          every Muuhu AirPro order.
        </p>

        <div className="grid grid-cols-3 gap-2 sm:gap-6 mb-8">
          {/* Premium Packaging */}
          <div className="bg-white rounded-xl sm:rounded-2xl p-1 sm:p-4 border border-[#b8d2fb] shadow-sm text-center transform hover:-translate-y-1 transition-transform relative flex flex-col justify-between">
            <div className="absolute -top-2 sm:-top-4 -right-1 sm:-right-2 bg-blue-600 text-white font-black text-[10px] sm:text-base px-2 sm:px-4 py-0.5 sm:py-1.5 rounded-full shadow-lg z-20 animate-bounce">
              FREE
            </div>
            <a
              href={hairStoreUrl(hairMarket, "/pages/premium-packaging")}
              target="_blank"
              rel="noopener noreferrer sponsored"
              data-outbound="muuhu-hair-gift"
              aria-label="View Muuhu Premium Packaging"
              onClick={(event) =>
                handleOutboundClick(
                  event,
                  setLoadingTarget,
                  "muuhu-package-packaging",
                  pageType,
                )
              }
              className="block relative mb-1.5 sm:mb-3 rounded-lg sm:rounded-xl overflow-hidden bg-slate-50 border border-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4a93] focus-visible:ring-offset-2"
            >
              <img
                src="/img/hair/muuhu-luxury-case.webp"
                alt="Muuhu Premium Packaging"
                loading="lazy"
                decoding="async"
                className="w-full aspect-square object-cover"
              />
            </a>
            <div>
              <p className="font-extrabold text-slate-900 text-[10px] sm:text-lg leading-tight">
                Premium Packaging
              </p>
              <p className="text-[9px] sm:text-xs text-slate-500 line-through mt-0.5">
                {hairMoney(hairMarket, 25)} value
              </p>
            </div>
          </div>

          {/* Muuhu ScalpPro */}
          <div className="bg-white rounded-xl sm:rounded-2xl p-1 sm:p-4 border border-[#b8d2fb] shadow-sm text-center transform hover:-translate-y-1 transition-transform relative flex flex-col justify-between">
            <div
              className="absolute -top-2 sm:-top-4 -right-1 sm:-right-2 bg-blue-600 text-white font-black text-[10px] sm:text-base px-2 sm:px-4 py-0.5 sm:py-1.5 rounded-full shadow-lg z-20 animate-bounce"
              style={{ animationDelay: "0.2s" }}
            >
              FREE
            </div>
            <a
              href={hairStoreUrl(hairMarket, "/products/muuhu-comb")}
              target="_blank"
              rel="noopener noreferrer sponsored"
              data-outbound="muuhu-hair-gift"
              aria-label="View Muuhu ScalpPro"
              onClick={(event) =>
                handleOutboundClick(
                  event,
                  setLoadingTarget,
                  "muuhu-package-comb",
                  pageType,
                )
              }
              className="block relative mb-1.5 sm:mb-3 rounded-lg sm:rounded-xl overflow-hidden bg-slate-50 border border-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4a93] focus-visible:ring-offset-2"
            >
              <img
                src="/img/hair/muuhu-comb.webp"
                alt="Muuhu ScalpPro"
                loading="lazy"
                decoding="async"
                className="w-full aspect-square object-cover"
              />
            </a>
            <div>
              <p className="font-extrabold text-slate-900 text-[10px] sm:text-lg leading-tight">
                Muuhu ScalpPro
              </p>
              <p className="text-[9px] sm:text-xs text-slate-500 line-through mt-0.5">
                {hairMoney(hairMarket, 59)} value
              </p>
            </div>
          </div>

          {/* Haircare E-book */}
          <div className="bg-white rounded-xl sm:rounded-2xl p-1 sm:p-4 border border-[#b8d2fb] shadow-sm text-center transform hover:-translate-y-1 transition-transform relative flex flex-col justify-between">
            <div
              className="absolute -top-2 sm:-top-4 -right-1 sm:-right-2 bg-blue-600 text-white font-black text-[10px] sm:text-base px-2 sm:px-4 py-0.5 sm:py-1.5 rounded-full shadow-lg z-20 animate-bounce"
              style={{ animationDelay: "0.4s" }}
            >
              FREE
            </div>
            <a
              href={hairStoreUrl(hairMarket, "/pages/haircare-ebook")}
              target="_blank"
              rel="noopener noreferrer sponsored"
              data-outbound="muuhu-hair-gift"
              aria-label="View Muuhu Haircare E-book"
              onClick={(event) =>
                handleOutboundClick(
                  event,
                  setLoadingTarget,
                  "muuhu-package-ebook",
                  pageType,
                )
              }
              className="block relative mb-1.5 sm:mb-3 rounded-lg sm:rounded-xl overflow-hidden bg-slate-50 border border-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4a93] focus-visible:ring-offset-2"
            >
              <img
                src="/img/hair/muuhu-expert-hair-ebook.webp"
                alt="Muuhu Haircare E-book"
                loading="lazy"
                decoding="async"
                className="w-full aspect-square object-cover"
              />
            </a>
            <div>
              <p className="font-extrabold text-slate-900 text-[10px] sm:text-lg leading-tight">
                Haircare E-book
              </p>
              <p className="text-[9px] sm:text-xs text-slate-500 line-through mt-0.5">
                {hairMoney(hairMarket, 15)} value
              </p>
            </div>
          </div>
        </div>

        <OfficialButton
          href={muuhuUrl}
          targetId="muuhu-package-panel"
          loadingTarget={loadingTarget}
          setLoadingTarget={setLoadingTarget}
          testId="muuhu-cta-package"
          pageType={pageType}
          className="w-full"
        >
          Check Availability
        </OfficialButton>
      </div>
    </div>
  );
}

function flattenReactChildren(children: ReactNode): ReactNode[] {
  const flattened: ReactNode[] = [];
  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child) && child.type === React.Fragment) {
      flattened.push(
        ...flattenReactChildren(
          (child.props as { children?: ReactNode }).children,
        ),
      );
      return;
    }
    flattened.push(child);
  });
  return flattened;
}

function renderEditableProductList(
  content: ReactNode,
  variant: "pros" | "cons",
) {
  const Icon = variant === "pros" ? Check : XCircle;
  const iconClass =
    variant === "pros" ? "text-[#1d4a93] stroke-[3]" : "text-red-500";

  return flattenReactChildren(content).map((child, idx) => {
    const key = React.isValidElement(child) ? (child.key ?? idx) : idx;
    if (React.isValidElement(child) && child.type === "li") {
      const props = child.props as {
        children?: ReactNode;
        className?: string;
      };
      return (
        <li
          key={key}
          className={`text-sm sm:text-base text-slate-700 flex items-start gap-3 leading-relaxed ${props.className ?? ""}`}
        >
          <Icon size={20} className={`${iconClass} shrink-0 mt-0.5`} />
          <span>{props.children}</span>
        </li>
      );
    }
    return (
      <li
        key={key}
        className="text-sm sm:text-base text-slate-700 flex items-start gap-3 leading-relaxed"
      >
        <Icon size={20} className={`${iconClass} shrink-0 mt-0.5`} />
        <span>{child}</span>
      </li>
    );
  });
}

function ProductCard({
  product,
  muuhuUrl,
  loadingTarget,
  setLoadingTarget,
  pageType,
}: {
  product: Product;
  muuhuUrl: string;
  loadingTarget: string | null;
  setLoadingTarget: (target: string) => void;
  pageType: string;
}) {
  const isMuuhu = product.isWinner || product.rankNumber === 1;
  const hairMarket = useContext(HairMarketContext);
  const ctaLabel = isMuuhu ? "Official Website" : hairMarket === "us" && product.id === 4 ? "View specifications" : "Shop Now";

  return (
    <article
      id={`rank-${product.rankNumber}`}
      data-testid="hair-dryer-card"
      data-product-rank={product.rankNumber}
      data-product-name={product.name}
      className={`relative bg-white rounded-3xl shadow-sm border ${
        isMuuhu
          ? "border-[#1d4a93] ring-4 ring-[#e1ecfe] pt-5 md:pt-6"
          : "border-slate-200 pt-5 md:pt-6"
      } px-6 md:px-10 pb-6 md:pb-10 scroll-mt-28`}
    >
      <RankRibbon rank={product.rank} featured={isMuuhu} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-16">
        {/* Left Column: Sticky Image, Price, Stars & CTA */}
        <aside className="lg:col-span-4 flex flex-col items-center">
          <div className="lg:sticky lg:top-2 xl:top-3 w-full flex flex-col items-center">
            <h2
              className={`text-2xl font-bold text-slate-900 mb-6 text-center lg:hidden font-serif ${
                isMuuhu ? "mt-3" : "mt-2 sm:mt-0"
              }`}
            >
              {product.name}
            </h2>

            <div
              className={`relative w-full mb-2.5 ${
                isMuuhu ? "lg:pt-10" : "lg:pt-6"
              }`}
            >
              <a
                href={product.link === "#" ? undefined : product.link}
                target={product.link === "#" ? undefined : "_blank"}
                rel="noopener noreferrer sponsored"
                onClick={(event) =>
                  handleOutboundClick(
                    event,
                    setLoadingTarget,
                    `product-img-${product.rankNumber}`,
                    pageType,
                  )
                }
                className="block w-full group"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  loading={isMuuhu ? "eager" : "lazy"}
                  decoding="async"
                  className="w-full aspect-square object-cover rounded-2xl shadow-md border border-slate-100 group-hover:shadow-xl transition-shadow duration-300 bg-white"
                />
              </a>
            </div>

            <div className="text-center mb-2 lg:mb-2 w-full">
              <div className="flex items-center justify-center gap-2 sm:gap-2.5 mb-1 flex-wrap">
                <span className="text-3xl font-extrabold text-slate-900">
                  {product.price}
                </span>
                {product.originalPrice ? (
                  <span className="text-lg text-slate-400 line-through font-medium">
                    {product.originalPrice}
                  </span>
                ) : null}
                {isMuuhu ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 text-[#f9ad26] border border-[#f9ad26]/40 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider shadow-xs whitespace-nowrap">
                    BIGGEST CHRISTMAS SALE
                  </span>
                ) : null}
              </div>
              <RatingStars
                rating={product.ratingValue}
                forceFull={isMuuhu}
                size={22}
                className="mb-0.5"
              />
              <p className="text-xs sm:text-sm font-medium text-slate-500">
                Overall rating {product.ratingValue.toFixed(1)} / 5
              </p>
            </div>

            <div className="w-full hidden lg:block">
              <OfficialButton
                href={product.link}
                targetId={`product-desktop-${product.rankNumber}`}
                loadingTarget={loadingTarget}
                setLoadingTarget={setLoadingTarget}
                testId={`hair-dryer-cta-${product.rankNumber}`}
                pageType={pageType}
                className="w-full"
              >
                {ctaLabel}
              </OfficialButton>
            </div>
          </div>
        </aside>

        {/* Right Column: Review Copy, Metrics, Pros/Cons & Winner Gift Bundle */}
        <div className="lg:col-span-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-6 hidden lg:block font-serif">
            <a
              href={product.link === "#" ? undefined : product.link}
              target={product.link === "#" ? undefined : "_blank"}
              rel="noopener noreferrer sponsored"
              onClick={(event) =>
                handleOutboundClick(
                  event,
                  setLoadingTarget,
                  `product-title-${product.rankNumber}`,
                  pageType,
                )
              }
              className="hover:text-[#1d4a93] transition-colors"
            >
              {product.name}
            </a>
          </h2>

          <div className="prose prose-slate prose-lg max-w-none mb-8 space-y-4">
            {product.descriptionContent
              ? product.descriptionContent
              : (product.description ?? []).map((paragraph, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-slate-600 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: paragraph }}
                  />
                ))}
          </div>

          {/* Performance Metrics */}
          <div className="bg-slate-50 rounded-2xl p-5 md:p-6 border border-slate-200 mb-8">
            <h4 className="font-bold text-slate-900 mb-6 text-lg">
              Performance Metrics
            </h4>
            <div className="space-y-3">
              {product.metrics.map((metric) => (
                <MetricBar
                  key={`${product.rankNumber}-${metric.label}`}
                  label={metric.label}
                  value={metric.value}
                />
              ))}
            </div>
          </div>

          {/* Stacked Pros & Cons (Royal Blue Pros, Red Cons — exact Brush parity) */}
          <div className="flex flex-col gap-6 mb-8">
            <div className="bg-[#f0f5fd] rounded-2xl px-3 py-5 md:p-6 border border-[#b8d2fb]">
              <h4 className="bg-[#1d4a93] text-white font-bold text-center text-2xl py-3 px-3 md:px-6 -mt-5 -mx-3 md:-mt-6 md:-mx-6 mb-5 md:mb-6 rounded-t-2xl">
                Pros
              </h4>
              <ul className="space-y-4">
                {product.prosContent
                  ? renderEditableProductList(product.prosContent, "pros")
                  : (product.pros ?? []).map((pro, idx) => {
                      const [bold, ...rest] = pro.split(":");
                      return (
                        <li
                          key={idx}
                          className="text-sm sm:text-base text-slate-700 flex items-start gap-3 leading-relaxed"
                        >
                          <Check
                            size={20}
                            className="text-[#1d4a93] shrink-0 mt-0.5 stroke-[3]"
                          />
                          <span>
                            {rest.length > 0 ? (
                              <>
                                <strong className="text-slate-900">
                                  {bold}:
                                </strong>{" "}
                                {rest.join(":")}
                              </>
                            ) : (
                              pro
                            )}
                          </span>
                        </li>
                      );
                    })}
              </ul>
            </div>

            <div className="bg-red-50/50 rounded-2xl px-3 py-5 md:p-6 border border-red-100">
              <h4 className="bg-red-500 text-white font-bold text-center text-2xl py-3 px-3 md:px-6 -mt-5 -mx-3 md:-mt-6 md:-mx-6 mb-5 md:mb-6 rounded-t-2xl">
                Cons
              </h4>
              <ul className="space-y-4">
                {product.consContent
                  ? renderEditableProductList(product.consContent, "cons")
                  : (product.cons ?? []).map((con, idx) => {
                      const [bold, ...rest] = con.split(":");
                      return (
                        <li
                          key={idx}
                          className="text-sm sm:text-base text-slate-700 flex items-start gap-3 leading-relaxed"
                        >
                          <XCircle
                            size={20}
                            className="text-red-500 shrink-0 mt-0.5"
                          />
                          <span>
                            {rest.length > 0 ? (
                              <>
                                <strong className="text-slate-900">
                                  {bold}:
                                </strong>{" "}
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: rest.join(":"),
                                  }}
                                />
                              </>
                            ) : (
                              <span dangerouslySetInnerHTML={{ __html: con }} />
                            )}
                          </span>
                        </li>
                      );
                    })}
              </ul>
            </div>
          </div>

          {isMuuhu ? (
            <PackagePanel
              muuhuUrl={muuhuUrl}
              loadingTarget={loadingTarget}
              setLoadingTarget={setLoadingTarget}
              pageType={pageType}
            />
          ) : null}

          <div className="w-full mt-8 lg:hidden">
            <OfficialButton
              href={product.link}
              targetId={`product-mobile-${product.rankNumber}`}
              loadingTarget={loadingTarget}
              setLoadingTarget={setLoadingTarget}
              testId={`hair-dryer-cta-mobile-${product.rankNumber}`}
              pageType={pageType}
              className="w-full"
            >
              {ctaLabel}
            </OfficialButton>
          </div>
        </div>
      </div>
    </article>
  );
}

function ComparisonMatrix({ guide }: { guide: HairGuide }) {
  const hairMarket = useContext(HairMarketContext);
  if (!guide.comparisonRows || guide.comparisonRows.length === 0) return null;

  return (
    <section className="bg-white rounded-3xl p-6 md:p-10 border border-slate-200 shadow-sm my-16">
      <div className="text-center max-w-3xl mx-auto mb-8 md:mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e1ecfe] text-[#1d4a93] text-xs font-bold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Specification Breakdown
        </span>
        <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 font-serif">
          Side-by-Side Comparison Matrix
        </h2>
        <p className="text-slate-600 mt-2 text-base md:text-lg">
          How the Muuhu AirPro compares against competing {hairMarket.toUpperCase()} models on key
          drying, styling and value benchmarks.
        </p>
      </div>

      <div className="block md:hidden text-center text-xs text-slate-500 font-medium mb-4 bg-slate-50 py-2 px-3 rounded-lg border border-slate-100 font-sans">
        ← Swipe horizontally to compare all columns →
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[620px]">
          <thead>
            <tr className="border-b-2 border-slate-200">
              <th className="py-4 px-4 font-bold text-slate-900 text-base md:text-lg w-1/4">
                Feature / Metric
              </th>
              <th className="py-4 px-4 font-bold text-[#1d4a93] bg-[#f0f5fd] text-base md:text-lg w-2/5 rounded-t-xl border-t-2 border-l-2 border-r-2 border-[#b8d2fb]">
                Muuhu AirPro ({hairMoney(hairMarket, 149)})
              </th>
              <th className="py-4 px-4 font-bold text-slate-700 text-base md:text-lg w-1/3">
                Competitor Standard
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {guide.comparisonRows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-4 px-4 font-semibold text-slate-900 align-top">
                  <div>{hairCopy(normalizeMuuhuPriceCopy(row.feature), hairMarket)}</div>
                  <div className="text-xs font-normal text-slate-500 mt-1">
                    {hairCopy(normalizeMuuhuPriceCopy(row.whyItMatters), hairMarket)}
                  </div>
                </td>
                <td className="py-4 px-4 font-bold text-slate-900 bg-[#f0f5fd]/60 border-l-2 border-r-2 border-[#b8d2fb] align-top">
                  <span className="inline-flex items-center gap-1.5 text-[#1d4a93] mr-1.5">
                    <Check className="w-4 h-4 shrink-0 stroke-[3]" />
                  </span>
                  {hairCopy(normalizeMuuhuPriceCopy(row.muuhu), hairMarket)}
                </td>
                <td className="py-4 px-4 text-slate-600 align-top">
                  {hairCopy(normalizeMuuhuPriceCopy(row.competitor), hairMarket)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function BuyerBlocksSection({ guide }: { guide: HairGuide }) {
  const hairMarket = useContext(HairMarketContext);
  if (!guide.buyerBlocks || guide.buyerBlocks.length === 0) return null;

  return (
    <section className="my-16 space-y-6">
      <h2 className="text-2xl md:text-3xl font-bold text-slate-900 font-serif text-center mb-8">
        Buying Advice &amp; Decision Summary
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {guide.buyerBlocks.map((block, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm"
          >
            <h3 className="text-xl font-bold text-slate-900 mb-3 font-serif flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#1d4a93] inline-block shrink-0" />
              {hairCopy(normalizeMuuhuPriceCopy(block.title), hairMarket)}
            </h3>
            <p className="text-slate-600 text-base leading-relaxed">
              {hairCopy(normalizeMuuhuPriceCopy(block.body), hairMarket)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CompetitorComparisonTable({ products }: { products: Product[] }) {
  const hairMarket = useContext(HairMarketContext);
  const count = products.length;
  const isTwo = count === 2;
  const isThree = count === 3;
  const featureWidthClass = isTwo
    ? "w-[30%] md:w-[28%]"
    : isThree
      ? "w-[25%]"
      : "w-[18%]";
  const colWidthClass = isTwo
    ? "w-[35%] md:w-[36%]"
    : isThree
      ? "w-[25%]"
      : "w-[16.4%]";
  const headingText = isTwo
    ? `${products[0]?.shortName} vs ${products[1]?.shortName} Side-by-Side Comparison`
    : isThree
      ? "Top 3 Hair Dryers Side-by-Side Comparison"
      : "Top 5 Hair Dryers Side-by-Side Comparison";

  return (
    <section className="bg-white rounded-3xl p-5 sm:p-8 md:p-10 border border-slate-200 shadow-sm mt-16 mb-12 max-w-6xl mx-auto font-sans">
      <div className="text-center max-w-3xl mx-auto mb-8 md:mb-10">
        <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 font-serif">
          {headingText}
        </h2>
        <p className="text-slate-600 mt-2 text-sm md:text-base font-sans">
          Detailed specifications, included attachments, trial terms, and
          ownership value compared across the leading {hairMarket.toUpperCase()} models for 2026.
        </p>
      </div>

      {!isTwo ? (
        <div className="block lg:hidden text-center text-xs text-slate-500 font-medium mb-4 bg-slate-50 py-2 px-3 rounded-lg border border-slate-100 font-sans">
          ← Swipe horizontally to compare all {count} hair dryers →
        </div>
      ) : null}

      <div className="overflow-x-auto -mx-2 sm:mx-0">
        <table
          className={`w-full text-left border-collapse ${
            isTwo
              ? "min-w-full"
              : isThree
                ? "min-w-[560px] lg:min-w-full"
                : "min-w-[720px] lg:min-w-full"
          } table-fixed font-sans`}
        >
          <thead>
            <tr className="border-b-2 border-slate-200">
              <th
                className={`py-4 px-3 sm:px-4 font-bold text-slate-900 text-xs sm:text-sm md:text-base ${featureWidthClass} bg-slate-50/50 rounded-tl-xl align-bottom font-sans`}
              >
                Feature / Metric
              </th>
              {products.map((prod) => (
                <th
                  key={prod.id}
                  className={`py-4 px-2 text-center ${colWidthClass} align-bottom border-l border-slate-200 bg-white`}
                >
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 font-sans">
                      {prod.rank} Ranked
                    </span>
                    <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mb-2.5 overflow-hidden rounded-xl border border-slate-200/80 bg-white">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full ${
                          prod.isWinner
                            ? "object-cover"
                            : "object-contain mix-blend-multiply brightness-[1.06] contrast-[1.04]"
                        }`}
                      />
                    </div>
                    <span className="font-bold text-slate-900 text-sm sm:text-base md:text-lg line-clamp-1 mb-1 font-sans">
                      {prod.shortName}
                    </span>
                    <div className="mb-2 scale-90 sm:scale-100">
                      <RatingStars rating={prod.ratingValue} size={14} />
                    </div>
                    <div className="flex items-baseline justify-center gap-1.5 font-sans">
                      <span className="text-base sm:text-xl md:text-2xl font-black text-slate-900">
                        {prod.price}
                      </span>
                      {prod.originalPrice ? (
                        <span className="text-xs sm:text-sm text-slate-400 line-through font-medium">
                          {prod.originalPrice}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm font-sans">
            {HAIR_COMPARISON_ROWS.map((row, idx) => (
              <tr
                key={row.key}
                className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"}
              >
                <td className="py-3.5 px-3 sm:px-4 font-semibold text-slate-800 align-middle text-xs sm:text-sm font-sans">
                  {hairCopy(row.label, hairMarket)}
                </td>
                {products.map((prod) => {
                  const spec = COMPARISON_SPECS_BY_ID[prod.id];
                  if (row.kind === "boolean") {
                    const unavailableDelivery = hairMarket === "us" && prod.id === 4 && row.key === "freeDelivery";
                    const isPassed = !unavailableDelivery && Boolean(spec?.[row.key]);
                    return (
                      <td
                        key={`${prod.id}-${row.key}`}
                        className="py-3.5 px-2 text-center align-middle border-l border-slate-100"
                      >
                        <div className="flex items-center justify-center">
                          {isPassed ? (
                            <Check className="w-5 h-5 text-[#1d4a93] shrink-0 stroke-[3]" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                          )}
                        </div>
                      </td>
                    );
                  }

                  if (row.kind === "price") {
                    return (
                      <td
                        key={`${prod.id}-price-row`}
                        className="py-3.5 px-2 text-center align-middle border-l border-slate-100"
                      >
                        <div className="flex flex-col items-center justify-center gap-1 font-sans">
                          <div className="flex items-baseline justify-center gap-1.5">
                            <span className="font-extrabold text-slate-900 text-sm sm:text-base md:text-lg">
                              {prod.price}
                            </span>
                            {prod.originalPrice ? (
                              <span className="text-[11px] sm:text-xs text-slate-400 line-through font-medium">
                                {prod.originalPrice}
                              </span>
                            ) : null}
                          </div>
                          {prod.isWinner ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 text-[#f9ad26] border border-[#f9ad26]/40 px-2 py-0.5 text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider shadow-xs whitespace-nowrap">
                              BIGGEST CHRISTMAS SALE
                            </span>
                          ) : null}
                        </div>
                      </td>
                    );
                  }

                  const textVal = spec ? spec[row.key] : "—";
                  return (
                    <td
                      key={`${prod.id}-${row.key}`}
                      className="py-3.5 px-2 text-center align-middle border-l border-slate-100"
                    >
                      <span className="text-xs sm:text-sm font-medium text-slate-800 font-sans">
                        {textVal}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export interface LuxuryHairDryerLandingPageProps {
  guide?: HairGuide;
  mode?: "best" | "three-way";
  market?: HairMarket;
  pagePath?: string;
}

export function LuxuryHairDryerLandingPage({
  guide,
  mode = "best",
  market: hairMarket = "uk",
  pagePath,
}: LuxuryHairDryerLandingPageProps = {}) {
  const [updatedDate, setUpdatedDate] = useState("");
  const [loadingTarget, setLoadingTarget] = useState<string | null>(null);
  const [isVerdictVideoPlaying, setIsVerdictVideoPlaying] = useState(false);
  const verdictVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setUpdatedDate(getUkFormattedDate(hairMarket));
  }, [hairMarket]);

  const isThreeWay = mode === "three-way";
  const isBestHairLanding = !guide && !isThreeWay;
  const muuhuUrl = hairStoreUrl(hairMarket);
  const route = pagePath ?? hairMarketPath(`/${guide?.slug ?? (isThreeWay ? "dyson-vs-shark-vs-muuhu-uk" : "best-hair-dryer-uk-2026")}`, hairMarket);
  const pageTypeBase = guide
    ? guide.slug
    : isThreeWay
      ? "dyson_vs_shark_vs_muuhu_uk"
      : "best_hair_dryer_uk_2026";

  const pageType = hairMarket === "us" ? pageTypeBase.replace(/uk(?=(_2026|-2026)?$)/, "us") : pageTypeBase;
  const baseProducts = guide
    ? getGuideProducts(guide).map((product) =>
        product.isWinner ? { ...product, link: muuhuUrl } : product,
      )
    : isThreeWay
      ? getThreeWayProducts(
          bestHairDryerProducts.map((product) =>
            product.isWinner ? { ...product, link: muuhuUrl } : product,
          ),
        )
      : bestHairDryerLandingProducts.map((product) =>
          product.isWinner ? { ...product, link: muuhuUrl } : product,
        );

  const products = baseProducts.map((product) => localizeProduct(product, hairMarket));
  const activeCriteria = (guide ? normalizeGuideCriteria(guide) : defaultCriteria).map((criterion) => hairCopy(criterion, hairMarket));

  const headlineTitle = guide
    ? guideHeadlineTitle(guide)
    : isThreeWay
      ? "Dyson vs Shark vs Muuhu"
      : "Best Hair Dryers";

  const playVerdictVideo = () => {
    const video = verdictVideoRef.current;
    if (!video) return;
    video.play().catch(() => {
      setIsVerdictVideoPlaying(false);
    });
  };

  const hairDryerJsonLd = isBestHairLanding
    ? {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": "https://www.bestproductverdict.com/#organization",
            name: hairMarket === "us" ? "Best Product Verdict" : "Best Product Verdict UK",
            url: "https://www.bestproductverdict.com/",
            description:
              "Best Product Verdict publishes beauty technology comparisons, buyer guides, and specification reviews.",
            areaServed: {
              "@type": "Country",
              name: hairMarket === "us" ? "United States" : "United Kingdom",
            },
          },
          {
            "@type": "WebSite",
            "@id": "https://www.bestproductverdict.com/#website",
            name: hairMarket === "us" ? "Best Product Verdict" : "Best Product Verdict UK",
            url: "https://www.bestproductverdict.com/",
            publisher: {
              "@id": "https://www.bestproductverdict.com/#organization",
            },
            inLanguage: hairMarket === "us" ? "en-US" : "en-GB",
          },
          {
            "@type": "Person",
            "@id": "https://www.bestproductverdict.com/#author-amara-wright",
            name: "Amara Wright",
            jobTitle: "Professional Hairdresser & Stylist",
            worksFor: {
              "@id": "https://www.bestproductverdict.com/#organization",
            },
          },
          {
            "@type": "WebPage",
            "@id":
              `https://www.bestproductverdict.com${route}#webpage`,
            url: `https://www.bestproductverdict.com${route}`,
            name: `Best Hair Dryers ${hairMarket.toUpperCase()} (2026) | Top 5 Best Hair Dryer Reviews`,
            isPartOf: {
              "@id": "https://www.bestproductverdict.com/#website",
            },
            inLanguage: hairMarket === "us" ? "en-US" : "en-GB",
          },
          {
            "@type": "Product",
            "@id":
              `https://www.bestproductverdict.com${route}#product-muuhu`,
            name: "Muuhu AirPro 7-in-1 High-Speed Hair Dryer & Multi-Styler",
            image:
              "https://www.bestproductverdict.com/img/hair/muuhu-product-1a-best-hair.webp",
            description:
              "1,600W, 110,000 RPM high-speed hair dryer and 7-in-1 multi-styler with auto-wrap curling barrels, smoothing brush, round volumising brush, concentrator, and diffuser.",
            brand: {
              "@type": "Brand",
              name: "Muuhu",
            },
            offers: {
              "@type": "Offer",
              url: muuhuUrl,
              priceCurrency: hairMarket === "us" ? "USD" : "GBP",
              price: "149.00",
              priceValidUntil: "2027-12-31",
              itemCondition: "https://schema.org/NewCondition",
              availability: "https://schema.org/InStock",
              seller: {
                "@type": "Organization",
                name: `Muuhu ${hairMarket.toUpperCase()}`,
              },
            },
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: "4.9",
              reviewCount: "16200",
              bestRating: "5",
              worstRating: "1",
            },
          },
          {
            "@type": "ItemList",
            "@id":
              `https://www.bestproductverdict.com${route}#ranking`,
            name: `Top 5 Best Hair Dryers ${hairMarket.toUpperCase()} 2026`,
            numberOfItems: 5,
            itemListOrder: "https://schema.org/ItemListOrderAscending",
            itemListElement: products.map((product) => ({
              "@type": "ListItem",
              position: product.rankNumber,
              name: product.name,
            })),
          },
        ],
      }
    : null;

  return (
    <HairMarketContext.Provider value={hairMarket}>
    <div lang={hairMarket === "us" ? "en-US" : "en-GB"}
      className="hair-dryer-landing-page min-h-screen bg-slate-50 font-sans text-slate-800 pb-24 md:pb-0 antialiased selection:bg-[#e1ecfe] selection:text-[#0e1a2f]"
      style={{
        fontFamily:
          "'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        ["--color-emerald-50" as string]: "oklch(97% 0.012 260)",
        ["--color-emerald-100" as string]: "oklch(94% 0.027 260)",
        ["--color-emerald-200" as string]: "oklch(88% 0.05 260)",
        ["--color-emerald-300" as string]: "oklch(78% 0.08 260)",
        ["--color-emerald-400" as string]: "oklch(62% 0.14 260)",
        ["--color-emerald-500" as string]: "oklch(42% 0.13 260)",
        ["--color-emerald-600" as string]: "oklch(36% 0.12 260)",
        ["--color-emerald-700" as string]: "oklch(31% 0.10 260)",
        ["--color-emerald-800" as string]: "oklch(26% 0.08 260)",
        ["--color-emerald-900" as string]: "oklch(22% 0.06 260)",
        ["--color-emerald-950" as string]: "oklch(17% 0.04 260)",
        ["--led-action" as string]: "oklch(80% 0.16 75)",
        ["--led-action-hover" as string]: "oklch(74% 0.16 70)",
        ["--led-action-ink" as string]: "oklch(22% 0.045 260)",
      }}
    >
      {hairDryerJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(hairDryerJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
      <Script
        src="/assets/muuhu-hair-dryer-exit-popup.js?v=20261221-bpv1"
        strategy="afterInteractive"
      />

      {/* Deep Royal Blue Masthead (exact Brush & Mask blue theme) */}
      <div className="bg-[#1d4a93] border-b border-[#11397b] pt-5 pb-6 px-4 md:pt-6 md:pb-8">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="mx-[-0.25rem] text-[clamp(1.3rem,6.6vw,2.5rem)] md:mx-0 md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08] mb-4 md:mb-6 font-serif text-center">
            <span className="block">{headlineTitle}</span>
            <span className="mt-2 flex items-center justify-center gap-2 text-[0.72em] md:gap-3 font-sans">
              {hairMarket === "us" ? (
                <svg role="img" aria-label="United States flag" viewBox="0 0 38 24" className="h-5 w-8 md:h-6 md:w-9 rounded-[3px] border border-white/40 shrink-0">
                  <rect width="38" height="24" fill="#fff" />
                  {[0, 4, 8, 12, 16, 20].map((y) => <rect key={y} y={y} width="38" height="2" fill="#b22234" />)}
                  <rect width="16" height="13" fill="#3c3b6e" />
                  {[2, 6, 10].flatMap((y) => [2, 6, 10, 14].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".65" fill="#fff" />))}
                </svg>
              ) : <UKFlag />}
              <span>
                {guide?.eyebrow
                  ? `${hairCopy(guide.eyebrow, hairMarket)} · ${hairMarket.toUpperCase()} 2026`
                  : `${hairMarket === "us" ? "United States" : "United Kingdom"} - 2026`}
              </span>
            </span>
          </h1>

          <div className="flex items-center justify-center gap-2 md:gap-2.5 text-base md:text-lg font-bold text-white">
            <CheckCircle2 size={20} className="text-white shrink-0" />
            <span>
              Last updated –{" "}
              <span suppressHydrationWarning>
                {updatedDate || "20 December 2026"}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Header: Top Products Showcase + Amara Wright Card Directly Below */}
      <header className="bg-white border-b border-slate-200 pt-6 pb-12 px-4 md:pt-8 md:pb-16">
        <div className="max-w-6xl mx-auto text-center">
          <TopProductsHeroShowcase products={products} />

          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-[0_4px_12px_rgba(0,0,0,0.1)] max-w-5xl mx-auto border border-slate-100 text-slate-800">
            <div className="flex flex-col md:block items-center text-center md:text-left w-full">
              <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
                <img
                  src="/img/hair/amara-wright-hairdresser.webp"
                  alt="Amara Wright - Professional Hairdresser & Haircare Specialist"
                  width={96}
                  height={96}
                  className="w-24 h-24 md:w-24 md:h-24 rounded-full object-cover mb-2 md:mb-0 border border-slate-200 shrink-0"
                />
                <div>
                  <h3 className="font-bold text-xl md:text-2xl underline text-slate-900 font-serif">
                    Amara Wright
                  </h3>
                  <p className="text-xs md:text-sm text-slate-500 uppercase tracking-wider font-semibold mt-1">
                    Professional Hairdresser &amp; Haircare Specialist
                  </p>
                </div>
              </div>

              <div className="text-sm md:text-base text-slate-700 leading-relaxed mb-6">
                {guide?.quickTake ? (
                  <p className="italic font-medium text-slate-800 mb-3 border-l-4 border-[#1d4a93] pl-4">
                    &ldquo;{hairCopy(normalizeMuuhuPriceCopy(guide.quickTake), hairMarket)}&rdquo;
                  </p>
                ) : null}

                {guide ? (
                  <p>
                    With <strong>12 years</strong> of hands-on salon styling
                    experience in the UK,{" "}
                    <strong className="text-slate-900">Amara Wright</strong>{" "}
                    reviewed this guide for{" "}
                    <strong>{hairCopy(guide.cardTitle, hairMarket).toLowerCase()}</strong>, comparing{" "}
                    {activeCriteria.slice(0, 4).join(", ").toLowerCase()},
                    current {hairMarket.toUpperCase()} pricing and guarantee strength.
                  </p>
                ) : (
                  <p>
                    With <strong>over 12 years</strong> of hands-on UK salon
                    experience,{" "}
                    <strong className="text-slate-900">Amara Wright</strong>{" "}
                    evaluated the leading hair dryers for 2026 across{" "}
                    <strong>240+ hours of comparative research</strong>. Her
                    conclusion was simple: fast drying shouldn&apos;t require
                    extreme heat or a {hairMoney(hairMarket, 300)}+ price tag. The best everyday dryer
                    pairs high-velocity airflow, intelligent heat control, ionic
                    frizz care, and useful styling attachments at a fair price.
                  </p>
                )}
              </div>

              <hr className="border-slate-200 w-full mb-4" />

              <div className="text-xs md:text-sm italic text-slate-600 md:text-right">
                * Evaluated across salon styling standards &amp; published
                specifications.
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* Intro (guide/VS pages only) */}
        {guide?.intro && guide.intro.length > 0 ? (
          <div className="prose prose-lg prose-slate w-full max-w-none mb-16 space-y-6">
            {guide.intro.map((paragraph, idx) => (
              <p key={idx} className="leading-relaxed text-slate-600">
                {hairCopy(normalizeMuuhuPriceCopy(paragraph), hairMarket)}
              </p>
            ))}
          </div>
        ) : null}

        <EvaluationCriteria
          criteria={activeCriteria}
          headline="Evaluation Criteria & Testing Methodology"
          guide={guide}
          productCount={products.length}
        />

        {/* Winner Highlights Card (guide/VS pages only) */}
        {guide?.winnerBullets && guide.winnerBullets.length > 0 ? (
          <div className="bg-[#f0f5fd] rounded-2xl md:rounded-3xl p-6 md:p-8 border-2 border-[#b8d2fb] mb-12 shadow-sm">
            <h3 className="text-xl md:text-2xl font-bold text-[#0e2e62] font-serif mb-4 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[#1d4a93] shrink-0" />
              Key Findings &amp; Why Muuhu AirPro Took #1
            </h3>
            <ul className="space-y-3">
              {guide.winnerBullets.map((bullet, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-slate-800 text-base md:text-lg"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#1d4a93] shrink-0 mt-1" />
                  <span>{hairCopy(normalizeMuuhuPriceCopy(bullet), hairMarket)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Products List */}
        <div className="space-y-16">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              muuhuUrl={muuhuUrl}
              loadingTarget={loadingTarget}
              setLoadingTarget={setLoadingTarget}
              pageType={pageType}
            />
          ))}
        </div>

        {/* Comparison Matrix Table (guide/VS pages only) */}
        {guide ? <ComparisonMatrix guide={guide} /> : null}

        {/* Decision Blocks (guide/VS pages only) */}
        {guide ? <BuyerBlocksSection guide={guide} /> : null}

        {/* Bottom Verdict Section (Cream/Gold box with Blue play button & Amber CTA) */}
        <div className="mt-20 md:mt-24 mb-10 md:mb-12 relative max-w-sm md:max-w-5xl mx-auto">
          <div className="bg-[#f8f4e6] rounded-[1.5rem] md:rounded-[2rem] p-5 md:p-12 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.1)] border border-[#e8dccb] relative z-10">
            <h2 className="text-2xl md:text-4xl font-bold text-center text-[#8b1528] mb-6 md:mb-10 font-serif tracking-wide">
              Editor&apos;s Verdict
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 lg:gap-12 items-center">
              {/* Left Video Area */}
              <div className="relative flex justify-center items-center">
                <div className="relative mx-auto w-full max-w-[240px] sm:max-w-[270px] md:max-w-[300px] overflow-hidden rounded-[1.35rem] md:rounded-[1.75rem] border border-[#dfd1bd] bg-black shadow-xl">
                  <video
                    ref={verdictVideoRef}
                    className="block w-full"
                    controls
                    playsInline
                    preload="none"
                    poster="/assets/hair-dryer-video-poster.webp"
                    aria-label="Muuhu AirPro product video"
                    onPlay={() => setIsVerdictVideoPlaying(true)}
                    onPause={() => setIsVerdictVideoPlaying(false)}
                    onEnded={() => setIsVerdictVideoPlaying(false)}
                  >
                    <source
                      src="/assets/hair-dryer-trustpilot-video.mp4"
                      type="video/mp4"
                    />
                    Your browser does not support the video tag.
                  </video>
                  <button
                    type="button"
                    aria-label="Play Muuhu AirPro product video"
                    onClick={playVerdictVideo}
                    className={`absolute left-1/2 top-1/2 z-20 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#1d4a93] text-white shadow-[0_14px_34px_rgba(29,74,147,0.4)] ring-8 ring-white/60 transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-[#f9ad26]/70 ${
                      isVerdictVideoPlaying
                        ? "pointer-events-none scale-90 opacity-0"
                        : "scale-100 opacity-100"
                    }`}
                  >
                    <Play size={30} fill="currentColor" className="ml-1" />
                  </button>
                </div>
              </div>

              {/* Right Content Area */}
              <div className="flex flex-col justify-center text-center">
                <h3 className="text-xl md:text-3xl lg:text-4xl font-bold text-black mb-3 md:mb-4 font-serif tracking-tight">
                  Muuhu AirPro
                </h3>

                <div className="w-28 md:w-32 h-[1px] bg-[#d4af37] mx-auto mb-5 md:mb-6" />

                <div className="text-2xl md:text-4xl font-bold text-[#8b1528] mb-5 md:mb-8 font-sans">
                  Now at 50% off
                </div>

                <div className="border border-slate-200 bg-white/80 rounded-2xl p-3 md:p-4 mx-auto mb-6 md:mb-8 inline-block shadow-xs">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="font-bold text-base md:text-lg text-black font-sans">
                      Editor&apos;s top pick
                    </span>
                    <RatingStars rating={5} size={22} />
                  </div>
                  <div className="text-xs md:text-sm text-slate-600 flex items-center justify-center gap-1 font-sans">
                    Rated 4.9 / 5 <RatingStarIcon size={18} />
                  </div>
                </div>

                <OfficialButton
                  href={muuhuUrl}
                  targetId="verdict-cta"
                  loadingTarget={loadingTarget}
                  setLoadingTarget={setLoadingTarget}
                  testId="hair-dryer-verdict-cta"
                  pageType={pageType}
                  className="mx-auto w-full max-w-[260px] md:w-auto md:max-w-none"
                >
                  CHECK AVAILABILITY
                </OfficialButton>
              </div>
            </div>
          </div>
        </div>

        {/* Side-by-Side Comparison Table (strictly matching page products) */}
        <CompetitorComparisonTable products={products} />

        {/* Minimal policy + disclosure line */}
        <footer className="border-t border-slate-200/80 pt-5 pb-4 text-center text-xs text-slate-400">
          <nav aria-label="Hair dryer market" className="mb-3 flex items-center gap-2 text-sm text-slate-600">
            {(["uk", "us"] as const).map((code) => (
              <a key={code} href={hairMarketPath(route, code)} hrefLang={code === "us" ? "en-US" : "en-GB"} aria-current={code === hairMarket ? "page" : undefined} className={`rounded-full border px-3 py-1.5 ${code === hairMarket ? "border-blue-700 bg-blue-700 text-white" : "border-slate-300"}`}>
                {code === "uk" ? "UK £" : "US $"}
              </a>
            ))}
          </nav>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mb-2">
            <Link
              href="/privacy-policy"
              className="hover:text-slate-600 transition-colors"
            >
              Privacy Policy
            </Link>
            <span>·</span>
            <Link
              href="/terms-and-conditions"
              className="hover:text-slate-600 transition-colors"
            >
              Terms of Service
            </Link>
            <span>·</span>
            <Link
              href="/advertiser-disclosure"
              className="hover:text-slate-600 transition-colors"
            >
              Advertising Disclosure
            </Link>
            <span>·</span>
            <Link
              href="/contact"
              className="hover:text-slate-600 transition-colors"
            >
              Contact Us
            </Link>
          </div>
          <p>
            Affiliate disclosure: We may earn commission from links on this page
            at no extra cost to you. Individual results vary.
          </p>
        </footer>
      </main>

      {/* Sticky Mobile CTA (Amber/Gold action matching Brush & Mask theme) */}
      <div className="fixed bottom-0 left-0 right-0 p-3 bg-white border-t border-slate-200 shadow-[0_-10px_20px_rgba(0,0,0,0.05)] z-30 md:hidden flex items-center justify-center">
        <a
          href={muuhuUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          data-testid="mobile-sticky-cta"
          onClick={(event) =>
            handleOutboundClick(
              event,
              setLoadingTarget,
              "mobile-sticky-cta",
              pageType,
            )
          }
          className="w-full text-center bg-[#f9ad26] hover:bg-[#ea9602] border-2 border-[#e09819] text-[#0e1a2f] px-2 py-3.5 rounded-full font-black text-[13px] sm:text-base shadow-md whitespace-nowrap relative overflow-hidden group"
          aria-busy={loadingTarget === "mobile-sticky-cta"}
        >
          {loadingTarget === "mobile-sticky-cta" ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 rounded-full border-2 border-[#0e1a2f] border-t-transparent animate-spin" />
              <span className="text-xs uppercase tracking-wide">
                Opening Official Store...
              </span>
            </span>
          ) : (
            <>
              <span className="relative z-10">
                Take me to the winning hair dryer
              </span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent animate-[shimmer_2s_infinite]" />
            </>
          )}
        </a>
      </div>
    </div>
    </HairMarketContext.Provider>
  );
}
