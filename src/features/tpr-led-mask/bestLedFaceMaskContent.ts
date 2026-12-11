import content from "./content.json";

export const BEST_LED_FACE_MASK_FAQS = [
  {
    question: "What is the best LED face mask in the UK in 2026?",
    answer:
      "The Buudy 7 Colour LED Face Mask ranks #1 in the UK for 2026. It features 7 therapeutic wavelengths plus 830nm near-infrared, built-in neck coverage, cordless tap controls, and a 90-day money-back guarantee at £179.",
  },
  {
    question:
      "Does LED light face mask therapy really work for wrinkles and acne?",
    answer:
      "Yes, clinical research confirms that specific LED wavelengths stimulate collagen synthesis (Red and Near-Infrared light) to reduce wrinkles and eliminate P. acnes bacteria (Blue light) to clear active breakouts.",
  },
  {
    question:
      "What makes the Buudy 7 Colour LED Face Mask different from single-colour masks?",
    answer:
      "While single-colour masks only emit red light, the Buudy 7 Colour LED Face Mask offers Red, Blue, Green, Cyan, Yellow, Purple, and White light plus 830nm Near-Infrared to target pigmentation, redness, acne, and deep wrinkles in one device.",
  },
  {
    question: "Why is neck coverage important for LED face mask therapy?",
    answer:
      "The delicate neck and décolletage area ages faster than facial skin. Masks lacking neck coverage leave a noticeable age gap, whereas Buudy includes full face and neck coverage standard.",
  },
  {
    question:
      "How often should you use an at-home LED light therapy face mask?",
    answer:
      "For optimal results, use an at-home LED face mask for 10 to 15 minutes, 3 to 5 times per week. Most users notice visible skin improvements within 4 to 8 weeks.",
  },
] as const;

let cachedBestLedFaceMaskHtml: string | null = null;

function buildFaqSectionHtml(): string {
  const itemsHtml = BEST_LED_FACE_MASK_FAQS.map(
    (item) =>
      `<div class="py-5 first:pt-0 last:pb-0"><h3 class="text-base md:text-lg font-bold text-slate-900 mb-2">${item.question}</h3><p class="text-sm md:text-base text-slate-600 leading-relaxed">${item.answer}</p></div>`,
  ).join("");

  return `<section class="bg-white rounded-3xl p-5 sm:p-8 md:p-10 border border-slate-200 shadow-sm mb-12 max-w-6xl mx-auto font-sans"><div class="text-center max-w-3xl mx-auto mb-8"><h2 class="text-2xl md:text-4xl font-extrabold text-slate-900 font-serif">Best LED Face Mask FAQs</h2><p class="text-slate-600 mt-2 text-sm md:text-base">Quick answers to the most common questions about choosing the best LED face mask in the UK.</p></div><div class="divide-y divide-slate-200 max-w-4xl mx-auto">${itemsHtml}</div></section>`;
}

export function getBestLedFaceMaskHtml(): string {
  if (cachedBestLedFaceMaskHtml) return cachedBestLedFaceMaskHtml;

  let html = content.html;

  html = html.replaceAll(
    'alt="Top LED masks comparison for the UK"',
    'alt="Top 5 best LED face masks compared in the UK for 2026"',
  );
  html = html.replaceAll(
    "18 of the most popular LED masks",
    "18 of the most popular LED face masks",
  );
  html = html.replaceAll(
    "The best masks used the right wavelengths",
    "The <strong>best LED face masks</strong> used the right wavelengths",
  );
  html = html.replaceAll(
    "<p>Below, we rank the LED masks that actually stood out, including the one we believe offers the strongest balance of results, safety, comfort, and value for <!-- -->UK buyers<!-- -->.</p>",
    "<p>Below, we rank the best LED face masks that actually stood out, including the #1 best LED face mask overall for results, safety, comfort, and value for <!-- -->UK buyers<!-- -->.</p>",
  );
  html = html.replaceAll(
    "Top 5 LED Face Masks Side-by-Side Comparison",
    "Top 5 Best LED Face Masks Side-by-Side Comparison",
  );
  html = html.replaceAll(
    "← Swipe horizontally to compare all 5 masks →",
    "← Swipe horizontally to compare all 5 LED face masks →",
  );
  html = html.replaceAll(
    "Our top pick is the Buudy 7 Colour LED Mask",
    "Our #1 pick for the best LED face mask is the Buudy 7 Colour LED Face Mask",
  );
  html = html.replaceAll(
    "Buudy 7 Colour LED Mask",
    "Buudy 7 Colour LED Face Mask",
  );
  html = html.replaceAll(
    "CurrentBody LED Mask",
    "CurrentBody LED Face Mask",
  );
  html = html.replaceAll("Omnilux LED Mask", "Omnilux LED Face Mask");
  html = html.replaceAll(
    "Shark CryoGlow LED Mask",
    "Shark CryoGlow LED Face Mask",
  );
  html = html.replaceAll(
    "Dr. Dennis Gross DRx SpectraLite",
    "Dr. Dennis Gross DRx SpectraLite LED Face Mask",
  );
  html = html.replaceAll(
    "View the Buudy LED Mask",
    "View the Buudy 7 Colour LED Face Mask",
  );
  html = html.replaceAll(
    "Take me to the winning LED Mask",
    "Take me to the Best LED Face Mask",
  );

  html = html.replace("</main><footer", `${buildFaqSectionHtml()}</main><footer`);

  cachedBestLedFaceMaskHtml = html;
  return html;
}
