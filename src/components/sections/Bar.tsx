"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { drinks } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** "The Bar" — vertical scroll drives a horizontal pour of drinks on desktop; native swipe on touch. */
export default function Bar() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: { trigger: "[data-bar-pin]", start: "top top", end: () => `+=${distance()}`, scrub: 0.6, pin: true, invalidateOnRefresh: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="bar" aria-label="The bar" className="relative bg-maroon">
      <div data-bar-pin className="flex min-h-svh flex-col justify-center overflow-hidden py-16 md:py-12">
        <div className="mb-10 flex flex-col gap-4 px-6 md:mb-8 md:flex-row md:items-end md:justify-between md:px-12">
          <div>
            <p className="kicker mb-5 text-mustard">Kitchen &amp; Bar</p>
            <h2 className="font-display text-[clamp(2.8rem,7vw,6rem)] leading-[0.9] font-semibold">
              Pour. Sip. <em className="text-mustard">Aha.</em>
            </h2>
          </div>
          <p className="max-w-xs text-cream/65">Signature coolers, monsoon mocktails and cocktails with Telugu names and plenty of attitude.</p>
        </div>

        <div className="overflow-x-auto [scrollbar-width:none] md:overflow-visible">
          <div ref={track} className="flex w-max snap-x snap-mandatory gap-5 px-6 md:gap-8 md:px-12">
            {drinks.map((d, i) => (
              <figure key={d.name} className="group w-[72vw] shrink-0 snap-start sm:w-[44vw] md:w-[min(26vw,calc((100svh-330px)*0.75))] lg:w-[min(22vw,calc((100svh-330px)*0.75))]">
                <div className="relative aspect-[3/4] overflow-hidden bg-ink">
                  <Image
                    src={d.img.src}
                    alt={d.img.alt}
                    fill
                    sizes="(max-width:768px) 72vw, 26vw"
                    className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105"
                    style={{ objectPosition: d.img.pos }}
                  />
                  {i === 0 && <span className="kicker absolute top-4 left-4 rounded-full bg-teal px-3 py-1 text-[0.6rem] text-cream">Signature</span>}
                </div>
                <figcaption className="mt-5">
                  <p className="font-display text-2xl">{d.name}</p>
                  <p className="mt-1 text-sm text-cream/60">{d.note}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
