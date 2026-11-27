"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { signatureTable, matka } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Literal class names so Tailwind generates them. */
const AREAS = ["md:[grid-area:a]", "md:[grid-area:b]", "md:[grid-area:c]", "md:[grid-area:d]", "md:[grid-area:e]", "md:[grid-area:f]", "md:[grid-area:g]", "md:[grid-area:h]"];

/**
 * "The AM AHA table": the spread sets itself as you scroll — every dish slides in from the edges
 * and Matka Pulao lands in the centre at double size. Images never render above their native size.
 */
export default function MatkaPhotos() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const grid = root.current!.querySelector<HTMLElement>("[data-table]")!;
        const g = grid.getBoundingClientRect();
        const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: "top 92%", end: "top 20%", scrub: 0.8 } });
        gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((el, i) => {
          const r = el.getBoundingClientRect();
          const cx = (r.left + r.width / 2 - (g.left + g.width / 2)) / g.width;
          const cy = (r.top + r.height / 2 - (g.top + g.height / 2)) / g.height;
          tl.from(el, { xPercent: cx * 80, yPercent: cy * 60 + 25, rotate: (i % 2 ? 1 : -1) * 7, scale: 0.86, opacity: 0, ease: "power2.out" }, i * 0.05);
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="table" aria-label="The AM AHA table" className="relative overflow-hidden bg-ink px-4 py-28 md:px-12 md:py-40">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-5 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="kicker mb-5 text-mustard">The AM AHA table</p>
            <h2 className="max-w-3xl font-display text-[clamp(2.4rem,6vw,5.2rem)] leading-[0.92] font-semibold text-balance">
              Matka Pulao leads. <em className="text-mustard">The whole table follows.</em>
            </h2>
          </div>
          <p className="max-w-xs text-cream/65">Pulaos from the pot, curries from the stone, starters off the grill, sweets from Kalahasthi and drinks with Telugu names.</p>
        </div>

        <div
          data-table
          className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 md:[grid-template-areas:'a_m_m_b'_'c_m_m_d'_'e_f_g_h']"
          style={{ gridAutoRows: "clamp(170px, 22vw, 290px)" }}
        >
          {/* the star */}
          <a href="#menu" data-tile className="group relative col-span-2 row-span-2 overflow-hidden ring-1 ring-mustard/40 md:[grid-area:m]">
            <Image
              src={matka.detail.src}
              alt={matka.detail.alt}
              fill
              sizes="(max-width:768px) 100vw, 600px"
              className="object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-105"
              style={{ objectPosition: "50% 40%" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/5 to-transparent" />
            <span className="kicker absolute top-4 left-4 rounded-full bg-terracotta px-3 py-1.5 text-[0.62rem] text-cream">Signature</span>
            <div className="absolute inset-x-0 bottom-0 p-5 md:p-8">
              <p className="font-telugu text-lg text-mustard md:text-2xl">{matka.telugu}</p>
              <p className="font-display text-[clamp(2.2rem,4.6vw,4.2rem)] leading-none font-semibold">Matka Pulao</p>
              <p className="mt-2 max-w-sm text-sm text-cream/75 md:text-base">{matka.line}</p>
            </div>
          </a>

          {signatureTable.map((t, i) => (
            <a key={t.label} href={t.href} data-tile className={`group relative overflow-hidden bg-maroon ${AREAS[i]}`}>
              <Image
                src={t.img.src}
                alt={t.img.alt}
                fill
                sizes="(max-width:768px) 50vw, 300px"
                className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                style={{ objectPosition: t.img.pos }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 md:p-4">
                <p className="text-[0.6rem] tracking-[0.2em] text-mustard uppercase">{t.kind}</p>
                <p className="font-display text-base leading-tight font-semibold md:text-xl">{t.label}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
