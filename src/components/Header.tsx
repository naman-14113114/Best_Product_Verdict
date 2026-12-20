"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Check, Search, Menu, X, ShieldCheck } from "lucide-react";
import { getAllToothbrushGuideSlugs } from "@/data/toothbrushGuidesData";
import { getAllLedMaskGuideSlugs } from "@/data/ledMaskGuidesData";
import { hairGuideSlugs } from "@/data/hairGuides";

const STANDALONE_PAGE_SLUGS = new Set([
  "best-electric-toothbrush-uk-2026",
  "best-led-face-mask-uk-2026",
  ...getAllToothbrushGuideSlugs(),
  ...getAllLedMaskGuideSlugs(),
  "best-hair-dryer-uk-2026",
  "best-hair-dryer-in-uk-2026",
  ...hairGuideSlugs,
]);

function shouldHideHeader(pathname: string | null): boolean {
  if (!pathname) return false;
  const clean = pathname.split("?")[0].replace(/^\/|\/$/g, "").toLowerCase();
  if (STANDALONE_PAGE_SLUGS.has(clean)) return true;
  return (
    clean.includes("best-led-face-mask") ||
    clean.includes("electric-toothbrush") ||
    clean.includes("miroooo") ||
    clean.includes("why-switch-from-legacy") ||
    clean.startsWith("blog/") ||
    clean.includes("-vs-buudy") ||
    clean.includes("theraface-vs") ||
    clean.includes("silicone-led-mask") ||
    clean.includes("floating-head") ||
    clean.includes("missing-colors") ||
    clean.includes("led-density") ||
    clean.includes("brand-name") ||
    clean.includes("new-advertorial") ||
    clean.includes("best-red-light") ||
    clean.includes("top-5-led-mask") ||
    clean.includes("buudy-led-mask-uk") ||
    clean.includes("hair-dryer") ||
    clean.includes("dyson-supersonic") ||
    clean.includes("shark-speedstyle") ||
    clean.includes("muuhu-vs-") ||
    clean.includes("dyson-vs-shark")
  );
}

export const Header: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDisclosureOpen, setIsDisclosureOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (shouldHideHeader(pathname)) {
    return null;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/search?query=${encodeURIComponent(trimmed)}`);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <>
      {/* Top accent gradient line bar */}
      <div className="top-line-bar" />

      {/* Main sticky navigation header */}
      <header className="header-cp">
        <div className="header-inner">
          {/* Logo on the left */}
          <Link href="/" className="brand-logo-cp group">
            <div className="brand-logo-circle">
              <Check className="w-5 h-5 text-white stroke-[3]" />
            </div>
            <div className="brand-title-text">
              Best Product <span className="brand-title-highlight">Verdict</span>
            </div>
          </Link>

          {/* Search bar in the center (shared layout classes) */}
          <div className="hidden md:flex flex-1 max-w-sm mx-4">
            <form onSubmit={handleSearchSubmit} className="search-2-6-cfddsfd">
              <Search className="w-4 h-4 text-slate-400 shrink-0 ml-3 mr-1" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products..."
                className="search-input-2-copy-co"
              />
              <button type="submit" className="search-button-2-copy-co">
                Search
              </button>
            </form>
          </div>

          {/* Right nav links */}
          <nav className="hidden lg:flex items-center gap-6">
            <ul className="nav-menu-cp">
              <li>
                <Link href="/top-10" className="nav-link-cp">
                  Buying Guides
                </Link>
              </li>
              <li>
                <Link href="/top-10/best-cordless-water-flossers" className="nav-link-cp">
                  Water Flossers
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsDisclosureOpen(true)}
                  className="nav-link-cp"
                >
                  Ad Disclosure
                </button>
              </li>
              <li>
                <Link href="/contact" className="nav-link-cp">
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          {/* Mobile Hamburger Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile responsive menu drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-5 space-y-4 shadow-lg animate-fadeIn">
            {/* Mobile Search Bar */}
            <form onSubmit={handleSearchSubmit} className="search-2-6-cfddsfd w-full max-w-none">
              <Search className="w-4 h-4 text-slate-400 shrink-0 ml-3 mr-1" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products..."
                className="search-input-2-copy-co"
              />
              <button type="submit" className="search-button-2-copy-co">
                Search
              </button>
            </form>

            <div className="pt-2 space-y-2 text-sm font-semibold text-slate-800">
              <Link
                href="/top-10"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Buying Guides
              </Link>
              <Link
                href="/top-10/best-cordless-water-flossers"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Water Flossers
              </Link>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsDisclosureOpen(true);
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-between font-semibold text-slate-800"
              >
                <span>Ad Disclosure</span>
                <ShieldCheck className="w-4 h-4 text-[#00c092]" />
              </button>
              <Link
                href="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Contact
              </Link>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <div className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">
                Top Categories
              </div>
              <div className="space-y-1">
                <Link
                  href="/top-10/best-wireless-meat-thermometers"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-50"
                >
                  Wireless Meat Thermometers
                </Link>
                <Link
                  href="/top-10/best-cordless-water-flossers"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-50"
                >
                  Cordless Water Flossers
                </Link>
                <Link
                  href="/top-10/best-mini-massage-guns"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-50"
                >
                  Mini Massage Guns
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Interactive Disclosure modal popup (shared layout classes) */}
      {isDisclosureOpen && (
        <div
          className="disclosureboxbanks popupbank1 popup"
          onClick={() => setIsDisclosureOpen(false)}
        >
          <div
            className="disclosure-card-inner"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="disclosure-card-title">Advertiser &amp; Editorial Disclosure</h3>
              <button
                type="button"
                onClick={() => setIsDisclosureOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="disclosure-card-text">
              If you buy a product after clicking one of our links, we may earn a commission where an affiliate link is used. Best Product Verdict publishes desk-research comparisons with AI-assisted drafting. Commercial relationships may influence inclusion and order. Numbered positions are not test scores or customer ratings.
            </p>
            <div className="flex items-center justify-between pt-2">
              <Link
                href="/advertiser-disclosure"
                onClick={() => setIsDisclosureOpen(false)}
                className="text-xs text-blue-600 hover:underline font-semibold"
              >
                Read Full Disclosure Policy &rarr;
              </Link>
              <button
                type="button"
                onClick={() => setIsDisclosureOpen(false)}
                className="disclosure-got-it-btn"
              >
                Okay, I Got It!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
