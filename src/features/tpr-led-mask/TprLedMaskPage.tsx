import content from "./content.json";
import Script from "next/script";
import { TprLedMaskControls } from "./TprLedMaskControls";
import "./tpr-mask.css";

/**
 * Pixel-perfect replica of https://www.trustpilotreview.shop/best-led-face-mask-uk-2026
 * Line-to-line, word-for-word, colors, images, video, and responsiveness intact.
 */
export function TprLedMaskPage() {
  return (
    <div id="tpr-led-mask" className="tpr-led-mask">
      <div dangerouslySetInnerHTML={{ __html: content.html }} />
      <TprLedMaskControls />
      <Script
        id="buudy-exit-popup"
        src="/assets/buudy-exit-popup-20261104.js"
        data-popup-site="bestproductverdict"
        strategy="afterInteractive"
      />
    </div>
  );
}
