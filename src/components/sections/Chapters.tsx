"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MapPin, Phone } from "lucide-react";
import { chapters } from "@/lib/content";
import SoundWave from "@/components/ui/SoundWave";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The brand calls each outlet a "Chapter" (like tracks on an album — "We played Chapter 1 at Inorbit.
 * Turned it up at HITEC City. Miyapur, your track is ready."). Panels stack as you scroll; each
 * outgoing panel recedes and dims.
 */
export default function Chapters() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const panels = gsap.utils.toArray<HTMLElement>("[data-chapter]");
        panels.forEach((p, i) => {
          if (i === panels.length - 1) return;
          gsap.to(p.querySelector("[data-inner]"), {
            scale: 0.92,
            opacity: 0.35,
            ease: "none",
            scrollTrigger: { trigger: panels[i + 1], start: "top bottom", end: "top top", scrub: true },
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-chapter] [data-img]").forEach((img) =>
          gsap.fromTo(img, { yPercent: 8 }, { yPercent: -8, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true } }),
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="chapters" aria-label="Our three chapters" className="relative bg-ink">
      <div className="px-6 pt-32 pb-16 md:px-12 md:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="kicker mb-5 text-mustard">Three chapters · One sound</p>
          <h2 className="max-w-4xl font-display text-[clamp(2.6rem,6.5vw,5.8rem)] leading-[0.92] font-semibold text-balance">
            We played Chapter 1 at Inorbit. Turned it up at HITEC City. <em className="text-mustard">Miyapur got its own track.</em>
          </h2>
        </div>
      </div>

      {chapters.map((c, i) => (
        <article key={c.no} data-chapter className="relative min-h-svh md:sticky md:top-0" style={{ zIndex: i + 1 }} aria-labelledby={`ch-${c.no}`}>
          <div data-inner className={`flex min-h-svh flex-col justify-center px-6 py-20 md:px-12 ${["bg-[#2a0d0b]", "bg-[#22140f]", "bg-[#1d1410]"][i]}`}>
            <div className="mx-auto grid w-full max-w-7xl items-center gap-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-[clamp(5rem,12vw,10rem)] leading-none font-semibold text-terracotta/80">{c.no}</span>
                  <span className="kicker text-cream/50">{c.opened}</span>
                </div>
                <h3 id={`ch-${c.no}`} className="mt-4 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-none">
                  {c.place}
                </h3>
                <p className="mt-2 font-display text-2xl text-mustard italic">{c.title}</p>
                <SoundWave className="mt-6 h-4 w-40 text-teal" />
                <p className="mt-6 max-w-md text-cream/70">{c.line}</p>
                <p className="mt-4 text-sm text-cream/50">{c.address}</p>
                <div className="mt-8 flex flex-wrap gap-6 text-sm">
                  <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 border-b border-cream/30 pb-1 hover:border-mustard hover:text-mustard">
                    <Phone className="size-4" aria-hidden /> {c.phone}
                  </a>
                  <a href={c.map} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 border-b border-cream/30 pb-1 hover:border-mustard hover:text-mustard">
                    <MapPin className="size-4" aria-hidden /> Directions
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-6 gap-3 md:col-span-7 md:gap-4">
                <div className="relative col-span-4 row-span-2 aspect-[4/5] overflow-hidden">
                  <div data-img className="absolute inset-[-8%]">
                    <Image src={c.images[0].src} alt={c.images[0].alt} fill sizes="(max-width:768px) 66vw, 40vw" className="object-cover" style={{ objectPosition: c.images[0].pos }} />
                  </div>
                </div>
                {c.images.slice(1).map((img) => (
                  <div key={img.src} className="relative col-span-2 aspect-[4/5] overflow-hidden">
                    <Image src={img.src} alt={img.alt} fill sizes="(max-width:768px) 33vw, 20vw" className="object-cover" style={{ objectPosition: img.pos }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
