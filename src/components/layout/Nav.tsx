"use client";

import { useEffect, useState } from "react";
import Logo from "@/components/ui/Logo";

export default function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.5);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 transition-colors duration-500 md:px-12 ${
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
