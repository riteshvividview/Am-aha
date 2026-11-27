"use client";

import { useEffect, useState } from "react";
import Logo from "@/components/ui/Logo";

const SHOW_NEAR_TOP = 80; // always visible this close to the top
const DOWN_THRESHOLD = 6; // px of downward movement before hiding (ignores trackpad jitter)

/**
 * Hides on scroll down, reappears on even a small scroll up (or near the top, or when keyboard focus enters it).
 * Uses the CSS `translate` property, not `transform`, so it never fights the GSAP hero entrance (which tweens transform).
 */
export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setSolid(y > window.innerHeight * 0.5);
      if (y < SHOW_NEAR_TOP) setHidden(false);
      else if (y > last + DOWN_THRESHOLD) setHidden(true);
      else if (y < last) setHidden(false); // any upward scroll brings it back
      if (Math.abs(y - last) > 1) last = y;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header
      onFocus={() => setHidden(false)}
      style={{ translate: hidden ? "0 -110%" : "0 0" }}
      className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 transition-[translate,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:px-12 ${
        solid ? "bg-ink/90 backdrop-blur-md" : ""
      }`}
    >
      <a href="#top" className="flex items-baseline gap-3" aria-label="AM AHA — back to top">
        <Logo variant="light" alt="AM AHA" priority sizes="120px" className="w-24 self-center md:w-28" />
        <span className="kicker hidden self-center text-cream/60 sm:inline">Am Aha</span>
      </a>
      <nav className="flex items-center gap-6 text-sm text-cream/75 md:gap-10">
        <a href="#matka" className="hidden hover:text-cream sm:inline">Matka Pulao</a>
        <a href="#menu" className="hidden hover:text-cream md:inline">Menu</a>
        <a href="#bar" className="hidden hover:text-cream lg:inline">Bar</a>
        <a href="#banquets" className="hidden hover:text-cream lg:inline">Banquets</a>
        <a href="#chapters" className="rounded-full border border-cream/30 px-4 py-2 text-cream transition-colors hover:border-mustard hover:text-mustard">
          Visit
        </a>
      </nav>
    </header>
  );
}
