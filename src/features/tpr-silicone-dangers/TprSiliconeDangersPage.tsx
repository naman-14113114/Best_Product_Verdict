import content from "./content.json";
import Script from "next/script";
import { TprLedMaskControls } from "../tpr-led-mask/TprLedMaskControls";
import "../tpr-led-mask/tpr-mask.css";
import "./silicone-extra.css";

/**
 * Green Trustpilot-style silicone LED mask warning page updated with Dr. Shannon
 * (Dr. Priya Sharma container removed) for Best Product Verdict.
 */
export function TprSiliconeDangersPage() {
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
