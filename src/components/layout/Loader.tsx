"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import Logo from "@/components/ui/Logo";

const MIN_MS = 1100; // long enough to read, never just a blink
const MAX_MS = 6000; // never hold the visitor hostage on a slow GPU / network

/** Weights of what actually gates the first screen. */
const W = { fonts: 0.2, images: 0.35, scene: 0.45 };

const STAGES: [number, string][] = [
  [0, "Lighting the fire"],
  [35, "Cooking the pulao"],
  [75, "Sealing the matka"],
  [97, "Lifting the lid"],
];


/**
 * Branded page loader — pure SVG/CSS (≈ the logo's 35 KB, nothing else), server-rendered so it covers
 * the page from the very first paint.
 * · Logo over a slowly breathing fire-glow, with steam rising off it ("something is cooking").
 * · The logo's teal wave runs continuously and fills left→right with real progress.
 * · Percentage = fonts + hero images + 3D scene ready, eased so it counts smoothly; 100 only when truly ready.
 */
export default function Loader() {
  preload("/assets/logo/amaha-logo-light-480.webp", { as: "image", fetchPriority: "high" });

  const [state, setState] = useState<"show" | "leaving" | "gone">("show");
  const [pct, setPct] = useState(0);
  const target = useRef(0);

  useEffect(() => {
    const start = performance.now();
    const parts = { fonts: 0, images: 0, scene: 0 };
    let done = false;
    let raf = 0;
    let shown = 0;

    const recompute = () => {
      target.current = (parts.fonts * W.fonts + parts.images * W.images + parts.scene * W.scene) * 100;
    };

    // fonts
    document.fonts.ready.then(() => {
      parts.fonts = 1;
      recompute();
    });

    // hero images (nav logo, hero watermark, food frames)
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>("header img, #matka img"));
    const countImgs = () => {
      parts.images = imgs.length ? imgs.filter((i) => i.complete).length / imgs.length : 1;
      recompute();
    };
    imgs.forEach((i) => i.complete || i.addEventListener("load", countImgs, { once: true }));
    imgs.forEach((i) => i.complete || i.addEventListener("error", countImgs, { once: true }));
    countImgs();

    // 3D stage
    const onScene = () => {
      parts.scene = 1;
      recompute();
    };
    window.addEventListener("amaha:scene-ready", onScene, { once: true });

    document.documentElement.style.overflow = "hidden";

    const tick = () => {
      const elapsed = performance.now() - start;
      const ready = parts.fonts === 1 && parts.images === 1 && parts.scene === 1;
      // while the GPU compiles shaders, creep forward a little so the counter never looks frozen
      const creep = Math.min(12, elapsed / 250);
      const goal = ready || elapsed > MAX_MS ? 100 : Math.min(97, target.current + creep);
      shown += (goal - shown) * (goal === 100 ? 0.14 : 0.06);
      if (goal === 100 && 100 - shown < 0.6) shown = 100;
      setPct(Math.floor(shown));

      if (shown === 100 && elapsed >= MIN_MS && !done) {
        done = true;
        setTimeout(() => {
          setState("leaving");
          // cue the hero entrance to play as the loader lifts away
          (window as Window & { __amahaLoaderDone?: boolean }).__amahaLoaderDone = true;
          window.dispatchEvent(new Event("amaha:loader-done"));
          document.documentElement.style.overflow = "";
          setTimeout(() => setState("gone"), 900);
        }, 250);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("amaha:scene-ready", onScene);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (state === "gone") return null;
  const stage = [...STAGES].reverse().find(([p]) => pct >= p)![1];

  return (
    <div
      role="progressbar"
      aria-label="Loading AM AHA"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={`loader fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-ink px-6 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        state === "leaving" ? "-translate-y-full opacity-0" : ""
      }`}
    >
      {/* fire glow breathing underneath */}
      <div aria-hidden className="loader-glow pointer-events-none absolute top-1/2 left-1/2 h-[60vmin] w-[90vmin] -translate-x-1/2 -translate-y-[35%] rounded-full" />

      <div className="relative w-[min(72vw,380px)]">
        {/* steam rising off the logo */}
        <svg aria-hidden viewBox="0 0 200 120" className="loader-steam pointer-events-none absolute bottom-[78%] left-1/2 h-auto w-[62%] -translate-x-1/2 overflow-visible">
          {[
            { d: "M70 118 C60 92 84 80 72 56 C62 36 82 24 74 2", delay: "0s" },
            { d: "M102 118 C92 94 114 80 102 58 C92 38 112 24 104 4", delay: "0.8s" },
            { d: "M134 118 C124 92 148 80 136 56 C126 36 146 24 138 2", delay: "1.6s" },
          ].map((p, i) => (
            <path key={i} d={p.d} style={{ animationDelay: p.delay }} />
          ))}
        </svg>

        <Logo variant="light" alt="AM AHA" priority sizes="380px" className="relative w-full" />
      </div>

      {/* a ladle stirring the kadai on loop; the rim lights up teal as progress */}
      <svg aria-hidden viewBox="0 0 160 100" className="mt-8 h-auto w-[min(42vw,170px)] overflow-visible">
        {/* back of the rim + the dark pot interior with a few grains */}
        <ellipse cx="80" cy="46" rx="58" ry="12" fill="#2a0d0b" />
        <g fill="#b3803e" opacity="0.8">
          <circle cx="62" cy="47" r="1.6" /><circle cx="90" cy="44" r="1.4" /><circle cx="104" cy="49" r="1.5" /><circle cx="74" cy="51" r="1.3" />
          <circle cx="52" cy="44" r="1.2" /><circle cx="114" cy="45" r="1.2" />
        </g>

        {/* the ladle, orbiting inside the pot */}
        <g transform="translate(80 47)">
          <g className="loader-stir">
            <path d="M3 -3 L30 -48" stroke="#fcf6d7" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="31" cy="-50" r="3" fill="#fcf6d7" />
            <ellipse cx="0" cy="1" rx="9" ry="4.5" fill="#fcf6d7" />
          </g>
        </g>

        {/* pot body in front: hides the ladle's bowl so it reads as dipped in */}
        <path d="M22 46 C24 96 136 96 138 46 Z" fill="#4c1311" />
        <path d="M30 70 C52 86 108 86 130 70" fill="none" stroke="#aa4826" strokeOpacity="0.5" strokeWidth="1.5" />
        {/* handles */}
        <circle cx="16" cy="52" r="5" fill="none" stroke="#9f432a" strokeWidth="3" />
        <circle cx="144" cy="52" r="5" fill="none" stroke="#9f432a" strokeWidth="3" />

        {/* rim = progress ring */}
        <ellipse cx="80" cy="46" rx="58" ry="12" fill="none" stroke="#fcf6d7" strokeOpacity="0.18" strokeWidth="3" />
        <ellipse
          cx="80"
          cy="46"
          rx="58"
          ry="12"
          fill="none"
          stroke="#0fb89b"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${pct} 100`}
          transform="rotate(180 80 46)"
        />
      </svg>

      <p className="mt-6 font-display text-4xl font-semibold text-cream tabular-nums">
        {pct}
        <span className="ml-0.5 text-xl text-mustard">%</span>
      </p>
      <p className="kicker mt-3 text-cream/45">{stage}…</p>
    </div>
  );
}
