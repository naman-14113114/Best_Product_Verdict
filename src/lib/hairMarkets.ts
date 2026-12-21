import type { Metadata } from "next";

export type HairMarket = "uk" | "us";

export function hairMarketPath(path: string, market: HairMarket) {
  return path.replace(/-(uk|us)(?=-2026$|$)/, `-${market}`);
}

export function hairStoreUrl(market: HairMarket, path = "/products/muuhu-hair-dryer") {
  return `https://www.muuhu.com${path}?market=${market}`;
}

export function hairMoney(market: HairMarket, amount: number) {
  return `${market === "us" ? "$" : "£"}${amount}`;
}

export const US_HAIR_PRODUCTS: Record<number, { price: string; originalPrice?: string; link: string }> = {
  2: { price: "$299.99", originalPrice: "$429.99", link: "https://www.dyson.com/hair-care/hair-dryers/supersonic-nural/ceramic-khaki" },
  3: { price: "$249.99", link: "https://www.sharkninja.com/shark-speedstyle-pro-flex-hair-dryer-system-mocha-silver/HD542.html" },
  4: { price: "220–240V only", link: "https://www.cloudninehair.com/products/the-airshot-pro" },
  5: { price: "$263", originalPrice: "$329", link: "https://www.ghdhair.com/us/hair-dryers/ghd-navy-helios-p-500" },
};

// Legacy guide copy contains older offer prices. Keep all displayed Muuhu values
// consistent with the live store and use separately checked US competitor offers.
export function hairCopy(text: string, market: HairMarket): string {
  const current = text
    .replace(/£129 gift bundle/gi, "£99 gift bundle")
    .replace(/£129(?!\d)/g, "£149")
    .replace(/£259(?!\d)/g, "£299")
    .replace(/£100 more/gi, "£80 more");
  if (market === "uk") return current;
  return current
    .replace(/£399\.99\+?/g, "$299.99")
    .replace(/£189(?!\d)/g, "$263")
    .replace(/£169\.99|£199\+?/g, "$249.99")
    .replace(/£(\d+(?:\.\d+)?)/g, (_, value) => `$${value}`)
    .replace(/UK 220[-–]240V/g, "US 110–120V")
    .replace(/UK 3-pin/g, "US 2-pin")
    .replace(/HD542UK/g, "HD542")
    .replace(/United Kingdom/g, "United States")
    .replace(/\bUK\b/g, "US")
    .replace(/volumising/g, "volumizing")
    .replace(/colour/g, "color")
    .replace(/familiarise/g, "familiarize");
}

export function hairAlternates(path: string, market: HairMarket, site: string) {
  const uk = `${site}${hairMarketPath(path, "uk")}`;
  const us = `${site}${hairMarketPath(path, "us")}`;
  return { canonical: market === "us" ? us : uk, languages: { "en-GB": uk, "en-US": us, "x-default": uk } };
}

export function hairLandingMetadata(path: string, market: HairMarket, site: string, name: string): Metadata {
  const country = market.toUpperCase();
  const title = `Best Hair Dryers ${country} (2026) | Top 5 Best Hair Dryer Reviews`;
  const description = `Compare the top 5 best hair dryers in the ${country} for 2026. Ranked for fast drying speed, heat control, attachments, hair protection and value.`;
  const image = "/img/hair/top-5-hair-dryer-green-hero.png";
  return {
    title: { absolute: title }, description,
    keywords: ["best hair dryers", "best hair dryer", `best hair dryer ${country}`, `best hair dryers ${country} 2026`, "top 5 hair dryers", "7 in 1 hair styler"],
    alternates: hairAlternates(path, market, site),
    openGraph: { title, description, type: "article", url: `${site}${path}`, siteName: name, locale: market === "us" ? "en_US" : "en_GB", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
