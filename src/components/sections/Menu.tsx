"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { menu } from "@/lib/content";
import Reveal from "@/components/animations/Reveal";

/**
 * Editorial menu. Desktop: a dish index with a large image that swaps on hover.
 * Mobile: each dish carries its own image. Matka Pulao leads the first category.
 */
export default function Menu() {
  const [cat, setCat] = useState(0);
  const [active, setActive] = useState(0);
  const group = menu[cat];
  const dish = group.dishes[Math.min(active, group.dishes.length - 1)];

  return (
    <section id="menu" className="relative bg-ink px-6 py-32 md:px-12 md:py-44">
      <div className="mx-auto max-w-7xl">
        <Reveal className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="kicker mb-5 text-mustard">Discover the menu</p>
            <h2 className="font-display text-[clamp(2.8rem,7vw,6rem)] leading-[0.9] font-semibold">
              Telugu, <em className="text-mustard">told in flavours.</em>
            </h2>
          </div>
          <p className="max-w-xs text-cream/60">A taste of what&rsquo;s cooking across our three kitchens. Ask at your table for today&rsquo;s full menu.</p>
        </Reveal>

        <div role="tablist" aria-label="Menu categories" className="mb-12 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
          {menu.map((m, i) => (
            <button
              key={m.id}
              role="tab"
              aria-selected={cat === i}
              aria-controls={`menu-${m.id}`}
              onClick={() => {
                setCat(i);
                setActive(0);
              }}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-sm transition-colors ${
                cat === i ? "border-mustard bg-mustard text-ink" : "border-cream/20 text-cream/70 hover:border-cream/50 hover:text-cream"
              }`}
            >
              {m.title}
            </button>
          ))}
        </div>

        <div id={`menu-${group.id}`} role="tabpanel" className="grid gap-12 md:grid-cols-12">
          {/* sticky preview (desktop) */}
          <div className="relative hidden md:col-span-5 md:block">
            <div className="sticky top-28 aspect-[4/5] overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={dish.img.src}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.08, clipPath: "inset(0 0 100% 0)" }}
                  animate={{ opacity: 1, scale: 1, clipPath: "inset(0 0 0% 0)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Image src={dish.img.src} alt={dish.img.alt} fill sizes="40vw" className="object-cover" />
                </motion.div>
              </AnimatePresence>
              <p className="absolute top-4 left-4 font-telugu text-xl text-cream drop-shadow-lg">{group.telugu}</p>
            </div>
          </div>

          <ul className="border-t border-cream/15 md:col-span-7">
            {group.dishes.map((d, i) => {
              const hero = d.name === "Matka Pulao";
              return (
                <li key={d.name} className="border-b border-cream/15">
                  <button
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group flex w-full items-center gap-5 py-6 text-left md:py-7"
                  >
                    <span className="relative aspect-square w-20 shrink-0 overflow-hidden md:hidden">
                      <Image src={d.img.src} alt="" fill sizes="80px" className="object-cover" />
                    </span>
                    <span className="flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-3">
                        <span
                          className={`font-display leading-tight font-semibold transition-all duration-500 md:group-hover:translate-x-3 ${
                            hero ? "text-[clamp(1.9rem,3.6vw,3.2rem)] text-mustard" : "text-[clamp(1.5rem,2.8vw,2.4rem)] group-hover:text-mustard"
                          } ${active === i ? "md:translate-x-3 md:text-mustard" : ""}`}
                        >
                          {d.name}
                        </span>
                        {hero && <span className="kicker rounded-full bg-terracotta px-2.5 py-1 text-[0.6rem] text-cream">Signature</span>}
                        {d.chapter && <span className="kicker text-[0.6rem] text-teal">{d.chapter}</span>}
                      </span>
                      <span className="mt-1.5 block text-sm text-cream/55">{d.note}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
