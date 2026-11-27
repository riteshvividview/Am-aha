"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollState } from "@/lib/scrollState";
import { supportsWebGL } from "@/lib/webgl";
import MatkaFallback from "@/components/three/MatkaFallback";
import SoundWave from "@/components/ui/SoundWave";
import Image from "next/image";
import { heroOrbit } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const MatkaScene = dynamic(() => import("@/components/three/MatkaScene"), { ssr: false });

/** Scroll windows [fadeInStart, fullStart, fullEnd, fadeOutEnd] for each text beat, in story progress 0..1 */
const beats: [number, number, number, number][] = [
  [-1, -1, 0.06, 0.13], // hero
  [0.12, 0.17, 0.3, 0.36], // matka pulao intro
  [0.36, 0.41, 0.52, 0.58], // lift the lid
  [0.58, 0.62, 0.7, 0.75], // am…
  [0.76, 0.82, 1.5, 2], // aha.
];

function beatOpacity(p: number, [a, b, c, d]: [number, number, number, number]) {
  if (p < a || p > d) return 0;
  if (p < b) return (p - a) / (b - a);
  if (p <= c) return 1;
  return 1 - (p - c) / (d - c);
}

export default function MatkaStory() {
  const root = useRef<HTMLElement>(null);
  const [gl, setGl] = useState<boolean | null>(null);

  useEffect(() => {
    const ok = supportsWebGL();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability probe must run client-side
    setGl(ok);
    if (!ok) window.dispatchEvent(new Event("amaha:scene-ready")); // static fallback is ready immediately
    const onMove = (e: PointerEvent) => {
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      root.current?.style.setProperty("--px", scrollState.pointer.x.toFixed(3));
      root.current?.style.setProperty("--py", (-scrollState.pointer.y).toFixed(3));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useGSAP(
    () => {
      const els = gsap.utils.toArray<HTMLElement>("[data-beat]");
      const orbit = gsap.utils.toArray<HTMLElement>("[data-orbit]");
      const apply = (p: number) => {
        scrollState.matka = p;
        // dishes part outward and fade as the lid begins to lift, leaving the Matka alone on stage
        const k = Math.min(1, Math.max(0, p / 0.16));
        const e = k * k * (3 - 2 * k);
        orbit.forEach((el) => {
          const dx = Number(el.dataset.dx);
          const dy = Number(el.dataset.dy);
          el.style.transform = `translate3d(${dx * e * 60}vw, ${dy * e * 45}vh, 0) rotate(${el.dataset.r}deg) scale(${1 - e * 0.2})`;
          el.style.opacity = String(1 - e);
          el.style.visibility = e > 0.999 ? "hidden" : "visible";
        });
        els.forEach((el, i) => {
          const o = beatOpacity(p, beats[i]);
          el.style.opacity = String(o);
          el.style.transform = `translate3d(0, ${(1 - o) * (p > beats[i][2] ? -40 : 40)}px, 0)`;
          el.style.visibility = o > 0.001 ? "visible" : "hidden";
        });
      };
      apply(0);

      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => apply(self.progress),
      });

      /* ── Entrance: the hero builds itself as the loader lifts away ── */
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const header = document.querySelector("header");
        const glyph = q('[data-h="glyph"]');
        const stage = q('[data-h="stage"]');
        const kicker = q('[data-h="kicker"]');
        const lines = q('[data-h="line"]');
        const cards = q('[data-h="card"]');
        const copy = q('[data-h="copy"]');
        const cue = q('[data-h="cue"]');

        // hidden starting poses (the loader is covering the page while these are set)
        gsap.set(glyph, { autoAlpha: 0, scale: 1.18 });
        // only fade the canvas wrapper: scaling/moving it would make R3F measure the wrong size (pot drawn off-centre)
        gsap.set(stage, { autoAlpha: 0 });
        scrollState.intro = 0;
        if (header) gsap.set(header, { autoAlpha: 0, y: -32 });
        gsap.set(kicker, { autoAlpha: 0, y: 18, letterSpacing: "0.7em" });
        gsap.set(lines, { yPercent: 115 });
        gsap.set(cards, { autoAlpha: 0, y: 110, scale: 0.72, rotate: (i) => (i % 2 ? 14 : -14) });
        gsap.set(copy, { autoAlpha: 0, y: 26 });
        gsap.set(cue, { scaleX: 0, transformOrigin: "left center" });

        const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out", duration: 1.4 } });
        tl.to(glyph, { autoAlpha: 1, scale: 1, duration: 2.4, ease: "power3.out" }, 0)
          .to(stage, { autoAlpha: 1, duration: 1.2, ease: "power2.out" }, 0.1)
          .to(scrollState, { intro: 1, duration: 2.6, ease: "power3.out" }, 0.1) // pot turns in, camera settles
          .to(header ?? [], { autoAlpha: 1, y: 0, duration: 1.1 }, 0.4)
          .to(kicker, { autoAlpha: 1, y: 0, letterSpacing: "0.32em", duration: 1.6 }, 0.5)
          .to(lines, { yPercent: 0, stagger: 0.12, duration: 1.3 }, 0.6)
          .to(cards, { autoAlpha: 1, y: 0, scale: 1, rotate: 0, duration: 1.3, ease: "back.out(1.5)", stagger: { each: 0.09, from: "random" } }, 0.75)
          .to(copy, { autoAlpha: 1, y: 0, stagger: 0.12, duration: 1.1 }, 1.05)
          .to(cue, { scaleX: 1, duration: 0.9, ease: "power2.inOut" }, 1.3);

        const w = window as Window & { __amahaLoaderDone?: boolean };
        const play = () => tl.play();
        if (w.__amahaLoaderDone) play();
        else window.addEventListener("amaha:loader-done", play, { once: true });
        const failsafe = window.setTimeout(play, 9000); // never leave the hero hidden
        return () => {
          window.removeEventListener("amaha:loader-done", play);
          window.clearTimeout(failsafe);
        };
      });
      // reduced motion: no entrance, pot simply faces front
      mm.add("(prefers-reduced-motion: reduce)", () => {
        scrollState.intro = 1;
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="matka" aria-label="Matka Pulao — our signature" className="relative h-[560vh]">
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* giant Telugu wordmark behind the scene */}
        <div
          aria-hidden
          data-h="glyph"
          className="pointer-events-none absolute inset-0 flex items-center justify-center font-telugu font-black leading-none text-maroon/60 select-none"
          style={{ fontSize: "clamp(12rem, 38vw, 44rem)" }}
        >
          అం అః
        </div>

        <div data-h="stage" className="absolute inset-0">{gl === null ? null : gl ? <MatkaScene /> : <MatkaFallback />}</div>

        {/* vignette */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(26,8,7,0.85)_100%)]" />

        {/* the rest of the table, orbiting the star — arched frames echo AM AHA's arched windows */}
        <ul aria-label="More from the AM AHA kitchen and bar" className="pointer-events-none absolute inset-0">
          {heroOrbit.map((o, i) => {
            const dx = (o.x + o.w / 2 - 50) / 50;
            const dy = (o.y - 40) / 50;
            return (
              <li
                key={o.label}
                data-orbit
                data-dx={dx.toFixed(3)}
                data-dy={dy.toFixed(3)}
                data-r={o.r}
                className={`absolute top-[var(--my)] left-[var(--mx)] md:top-[var(--y)] md:left-[var(--x)] ${o.m ? "" : "hidden md:block"}`}
                style={
                  {
                    "--x": `${o.x}%`,
                    "--y": `${o.y}%`,
                    "--mx": `${o.mx ?? o.x}%`,
                    "--my": `${o.my ?? o.y}%`,
                    // capped by height too, so short/wide screens never push cards into the headline
                    width: `max(min(${o.w}vw, ${o.c}vh), ${o.m ? 96 : 0}px)`,
                    transform: `rotate(${o.r}deg)`,
                  } as React.CSSProperties
                }
              >
                <figure
                  data-h="card"
                  className="transition-[translate] duration-700 ease-out"
                  style={{ translate: `calc(var(--px, 0) * ${o.d}px) calc(var(--py, 0) * ${o.d}px)` }}
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-t-full shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] ring-1 ring-cream/15">
                    <Image src={o.img.src} alt={o.img.alt} fill sizes="(max-width:768px) 30vw, 13vw" className="object-cover" style={{ objectPosition: o.img.pos }} priority={i < 3} />
                  </div>
                  <figcaption className="mt-2 text-center text-[0.6rem] tracking-[0.2em] text-cream/60 uppercase">{o.label}</figcaption>
                </figure>
              </li>
            );
          })}
        </ul>

        {/* Beat 0 — hero */}
        <div data-beat className="absolute inset-0 flex flex-col justify-between px-6 pt-28 pb-10 md:px-12">
          <div className="max-w-xl">
            <p data-h="kicker" className="kicker text-mustard">Telugu Kitchen &amp; Bar · Hyderabad</p>
          </div>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h1 className="font-display">
              <span className="sr-only">AM AHA Telugu Kitchen &amp; Bar — </span>
              <span className="block text-[clamp(3rem,min(9vw,15vh),9rem)] leading-[0.88] font-semibold tracking-tight">
                {/* each line rises out of its own mask */}
                <span className="block overflow-hidden pb-[0.06em]">
                  <span data-h="line" className="block">The Sound</span>
                </span>
                <span className="block overflow-hidden pb-[0.06em]">
                  <span data-h="line" className="block">
                    <em className="font-normal text-mustard">of</em> Food.
                  </span>
                </span>
              </span>
            </h1>
            <div className="max-w-xs space-y-4 pb-3">
              <p data-h="copy" className="text-cream/75">Feel the &lsquo;am&rsquo; and &lsquo;aha&rsquo; in every bite.</p>
              <p data-h="copy" className="kicker flex items-center gap-3 text-cream/50">
                <span data-h="cue" className="inline-block h-px w-10 bg-cream/40" /> Scroll to lift the lid
              </p>
            </div>
          </div>
        </div>

        {/* Beat 1 — Matka Pulao */}
        <div data-beat style={{ opacity: 0, visibility: "hidden" }} className="absolute inset-0 flex items-end px-6 pb-14 md:items-center md:px-12 md:pb-0">
          <div className="max-w-md">
            <p className="kicker mb-5 text-teal">Signature · 01</p>
            <h2 className="font-display text-[clamp(3rem,8vw,7.5rem)] leading-[0.9] font-semibold">
              Matka
              <br />
              Pulao
            </h2>
            <p className="mt-6 font-telugu text-2xl text-mustard">మట్కా పులావ్</p>
            <p className="mt-6 max-w-sm text-lg text-cream/70">Clay-pot flavoured rice. Our cult favourite — brought to the table sealed.</p>
          </div>
        </div>

        {/* Beat 2 — lift the lid */}
        <div data-beat style={{ opacity: 0, visibility: "hidden" }} className="absolute inset-0 flex items-end justify-end px-6 pb-16 md:px-12">
          <p className="max-w-lg text-right font-display text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.95] font-semibold">
            Lift the lid. <br />
            <span className="text-mustard italic">Let it breathe.</span>
          </p>
        </div>

        {/* Beat 3 — am */}
        <div data-beat style={{ opacity: 0, visibility: "hidden" }} className="absolute inset-0 flex items-end justify-start px-6 pb-14 md:items-center md:px-16 md:pb-0">
          <p className="font-display text-[clamp(5rem,18vw,16rem)] leading-none font-semibold italic text-cream/90">
            am<span className="text-terracotta">…</span>
          </p>
        </div>

        {/* Beat 4 — aha */}
        <div data-beat style={{ opacity: 0, visibility: "hidden" }} className="absolute inset-0 flex flex-col items-end justify-end gap-5 px-6 pb-14 text-right md:justify-center md:gap-6 md:px-16 md:pb-0">
          <p className="font-display text-[clamp(5rem,18vw,16rem)] leading-none font-normal text-mustard">
            aha<span className="text-cream">.</span>
          </p>
          <SoundWave className="h-6 w-56 text-teal" />
          <p className="max-w-sm text-cream/70">That&rsquo;s the sound of food. Matka Pulao — our signature.</p>
          <a href="#chapters" className="kicker mt-2 border-b border-mustard pb-1 text-mustard transition-colors hover:text-cream hover:border-cream">
            Find your table
          </a>
        </div>
      </div>
    </section>
  );
}
