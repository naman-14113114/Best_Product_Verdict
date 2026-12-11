import content from "./content.json";
import { getBestLedFaceMaskHtml } from "./bestLedFaceMaskContent";
import Script from "next/script";
import { TprLedMaskControls } from "./TprLedMaskControls";
import "./tpr-mask.css";

export type TprLedMaskKeywordVariant = "default" | "best-led-face-mask";

/**
 * Pixel-perfect replica of https://www.trustpilotreview.shop/best-led-face-mask-uk-2026
 * Line-to-line, word-for-word, colors, images, video, and responsiveness intact.
 */
export function TprLedMaskPage({
  keywordVariant = "default",
}: {
  keywordVariant?: TprLedMaskKeywordVariant;
} = {}) {
  const isFaceMaskKeyword = keywordVariant === "best-led-face-mask";
  const html = isFaceMaskKeyword ? getBestLedFaceMaskHtml() : content.html;

  return (
    <div id="tpr-led-mask" className="tpr-led-mask">
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <TprLedMaskControls
        productTitle={
          isFaceMaskKeyword
            ? "Buudy 7 Colour LED Face Mask"
            : "Buudy 7 Colour LED Mask"
        }
      />
      <Script
        id="buudy-exit-popup"
        src="/assets/buudy-exit-popup-20261104.js"
        data-popup-site="bestproductverdict"
        strategy="afterInteractive"
      />
    </div>
  );
}
