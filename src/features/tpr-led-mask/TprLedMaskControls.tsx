"use client";

import { useEffect } from "react";
import { trackOutboundClick } from "@/lib/tracking";

const ATTRIBUTION_KEYS = [
  "msclkid", "gclid", "gbraid", "wbraid", "utm_source", "utm_medium",
  "utm_campaign", "utm_content", "utm_term", "utm_id",
];

export function TprLedMaskControls({
  productTitle = "Buudy 7 Colour LED Mask",
}: {
  productTitle?: string;
} = {}) {
  useEffect(() => {
    const root = document.getElementById("tpr-led-mask");
    if (!root) return;

    // 1. Dynamic localized UK date update
    const dateSpans = root.querySelectorAll<HTMLElement>("span");
    for (const span of Array.from(dateSpans)) {
      if (span.parentElement?.textContent?.includes("Last updated –")) {
        span.textContent = new Intl.DateTimeFormat("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "Europe/London",
        }).format(new Date());
        break;
      }
    }

    // 2. Cache incoming attribution parameters into sessionStorage
    try {
      const initialParams = new URLSearchParams(window.location.search);
      ATTRIBUTION_KEYS.forEach((k) => {
        const v = initialParams.get(k);
        if (v) {
          sessionStorage.setItem("bpv_" + k, v);
          sessionStorage.setItem("tpr_" + k, v);
        }
      });
    } catch (_) {}

    const incoming = new URLSearchParams(window.location.search);
    const getAttributionValue = (key: string): string | null => {
      const fromUrl = incoming.get(key);
      if (fromUrl) return fromUrl;
      try {
        return sessionStorage.getItem("bpv_" + key) || sessionStorage.getItem("tpr_" + key);
      } catch (_) {
        return null;
      }
    };

    // 3. Attach attribution parameters to all Buudy links
    root.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((anchor) => {
      try {
        const destination = new URL(anchor.href, window.location.href);
        if (!/^(www\.)?buudy\.(co\.uk|com)$/.test(destination.hostname)) return;
        for (const key of ATTRIBUTION_KEYS) {
          const value = getAttributionValue(key);
          if (value && !destination.searchParams.has(key)) {
            destination.searchParams.set(key, value);
          }
        }
        anchor.href = destination.toString();
      } catch (_) {}
    });

    const video = root.querySelector<HTMLVideoElement>("[data-led-verdict-video]");
    const playButton = root.querySelector<HTMLButtonElement>("[data-led-video-play]");
    const syncVideoButton = () => {
      if (!video || !playButton) return;
      const playing = !video.paused && !video.ended;
      playButton.style.opacity = playing ? "0" : "1";
      playButton.style.pointerEvents = playing ? "none" : "auto";
      playButton.tabIndex = playing ? -1 : 0;
    };
    ["play", "pause", "ended", "error"].forEach((name) => {
      video?.addEventListener(name, syncVideoButton);
    });

    // 4. Metric progress bars intersection observer & animation
    let observer: IntersectionObserver | null = null;
    const setupObserver = () => {
      if (observer) observer.disconnect();

      const animateBar = (bar: HTMLElement) => {
        if (bar.dataset.animated === "true") return;
        const metric = bar.dataset.ledMetric;
        if (!metric) return;
        bar.dataset.animated = "true";
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            bar.style.width = `${metric}%`;
          });
        });
      };

      // Fallback: auto-detect any metric bars if data-led-metric was omitted
      root.querySelectorAll<HTMLElement>(".h-2\\.5.bg-slate-100").forEach((container) => {
        const bar = container.querySelector<HTMLElement>(".bg-emerald-500");
        if (!bar) return;
        if (!bar.dataset.ledMetric) {
          const prev = container.previousElementSibling;
          const match = prev?.textContent?.match(/(\d+)%/);
          if (match && match[1]) {
            bar.dataset.ledMetric = match[1];
            bar.style.width = "0%";
          }
        }
      });

      const bars = root.querySelectorAll<HTMLElement>("[data-led-metric]");
      if (!bars.length) return;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const target = entry.target as HTMLElement;
            const bar = (
              target.matches("[data-led-metric]")
                ? target
                : target.querySelector<HTMLElement>("[data-led-metric]")
            ) || target;
            animateBar(bar);
            observer?.unobserve(target);
          }
        },
        { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
      );

      bars.forEach((bar) => {
        const observable = bar.parentElement || bar;
        const rect = observable.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          setTimeout(() => {
            animateBar(bar);
          }, 150);
        } else {
          observer?.observe(observable);
        }
      });
    };

    setupObserver();

    // 5. Click event delegation for CTA loader & outbound tracking
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      if (target.closest("[data-led-video-play]")) {
        video?.play().catch(syncVideoButton);
        return;
      }

      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (anchor) {
        try {
          const dest = new URL(anchor.href, window.location.href);
          if (/^(www\.)?buudy\.(co\.uk|com)$/.test(dest.hostname)) {
            // Apply loading state on the button
            const btn = anchor.closest<HTMLElement>("[data-outbound-button]") || anchor;
            if (btn) {
              btn.setAttribute("data-loading", "true");
              btn.setAttribute("aria-busy", "true");
            }

            // Forward attribution parameters
            let changed = false;
            for (const key of ATTRIBUTION_KEYS) {
              const value = getAttributionValue(key);
              if (value && !dest.searchParams.has(key)) {
                dest.searchParams.set(key, value);
                changed = true;
              }
            }
            if (changed) {
              anchor.href = dest.toString();
            }

            // Track outbound click
            try {
              trackOutboundClick(
                anchor.href,
                productTitle,
                1,
                "LED face masks"
              );
            } catch (_) {}

            // Fire global TPR conversion events if defined
            try {
              if (typeof window !== "undefined" && (window as any).uetq) {
                (window as any).uetq.push("event", "buudy_outbound_click", {
                  revenue_value: 660,
                  currency: "INR",
                });
                (window as any).uetq.push("event", "affiliate_click", {
                  revenue_value: 660,
                  currency: "INR",
                });
              }
            } catch (_) {}
          }
        } catch (_) {}
      }
    };

    root.addEventListener("click", handleClick);
    return () => {
      root.removeEventListener("click", handleClick);
      ["play", "pause", "ended", "error"].forEach((name) => {
        video?.removeEventListener(name, syncVideoButton);
      });
      if (observer) observer.disconnect();
    };
  }, [productTitle]);

  return null;
}
