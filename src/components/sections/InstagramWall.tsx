import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { instagramWall, press } from "@/lib/content";
import Reveal from "@/components/animations/Reveal";

const accounts = [
  { handle: "@am.aha.kitchenandbar", url: "https://www.instagram.com/am.aha.kitchenandbar/", where: "Inorbit Mall · HITEC City" },
  { handle: "@am.aha_miyapur", url: "https://www.instagram.com/am.aha_miyapur/", where: "Miyapur" },
];

/** Press quotes + a drifting wall of real posts (each links to the original on Instagram). */
export default function InstagramWall() {
  const row = [...instagramWall, ...instagramWall];
  return (
    <section id="gallery" aria-label="As seen in the press and on Instagram" className="relative overflow-hidden bg-cream py-32 text-maroon md:py-44">
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <Reveal className="grid gap-10 border-b border-maroon/15 pb-20 md:grid-cols-2">
          {press.map((p) => (
            <a key={p.outlet} href={p.href} target="_blank" rel="noopener noreferrer" className="group block">
              <p className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-[1.05] font-semibold italic">&ldquo;{p.quote}&rdquo;</p>
              <p className="kicker mt-4 text-terracotta group-hover:underline">— {p.outlet}</p>
            </a>
          ))}
        </Reveal>

        <Reveal className="mt-20 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.92] font-semibold">
            Follow the <em className="text-terracotta">sound.</em>
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-8">
            {accounts.map((a) => (
              <a key={a.handle} href={a.url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2">
                <span>
                  <span className="block font-display text-xl">{a.handle}</span>
                  <span className="block text-xs text-maroon/55">{a.where}</span>
                </span>
                <ArrowUpRight className="size-5 text-terracotta transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </a>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="group/wall mt-16 flex w-max animate-[marquee_60s_linear_infinite] gap-4 hover:[animation-play-state:paused]">
        {row.map((t, i) => (
          <a
            key={i}
            href={t.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-hidden={i >= instagramWall.length}
            tabIndex={i >= instagramWall.length ? -1 : undefined}
            className="relative block aspect-[4/5] w-56 shrink-0 overflow-hidden md:w-72"
          >
            <Image src={t.img.src} alt={i >= instagramWall.length ? "" : t.img.alt} fill sizes="288px" className="object-cover transition-transform duration-700 hover:scale-105" style={{ objectPosition: t.img.pos }} />
          </a>
        ))}
      </div>
    </section>
  );
}
