import Image from "next/image";
import { banquet } from "@/lib/content";
import Reveal from "@/components/animations/Reveal";

export default function Banquets() {
  return (
    <section id="banquets" aria-label="AM AHA Banquets" className="relative overflow-hidden bg-ink">
      <div className="relative min-h-[110svh]">
        <Image src={banquet.img.src} alt={banquet.img.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: banquet.img.pos }} />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
        <div className="relative flex min-h-[110svh] items-center px-6 md:px-12">
          <div className="mx-auto w-full max-w-7xl">
            <Reveal className="max-w-xl">
              <p className="kicker mb-6 text-mustard">{banquet.place}</p>
              <p className="font-display text-[clamp(6rem,18vw,14rem)] leading-[0.8] font-semibold text-cream">
                {banquet.seats}
                <span className="ml-3 align-top text-[0.2em] tracking-[0.2em] text-mustard uppercase">seats</span>
              </p>
              <h2 className="mt-6 font-display text-[clamp(1.8rem,3.6vw,3rem)] leading-tight font-semibold text-balance">
                Your next big moment has a home — and AM AHA&rsquo;s kitchen to feed it.
              </h2>
              <ul className="mt-8 flex flex-wrap gap-2">
                {banquet.occasions.map((o) => (
                  <li key={o} className="rounded-full border border-cream/25 px-4 py-1.5 text-sm text-cream/80">
                    {o}
                  </li>
                ))}
              </ul>
              <a
                href={`tel:${banquet.phone.replace(/\s/g, "")}`}
                className="mt-10 inline-flex items-center gap-3 rounded-full bg-mustard px-7 py-3.5 font-medium text-ink transition-colors hover:bg-cream"
              >
                Enquire · {banquet.phone}
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
