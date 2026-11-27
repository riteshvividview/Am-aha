import Image from "next/image";
import { craft, matka } from "@/lib/content";
import Reveal from "@/components/animations/Reveal";

/** పద్ధతి — "the method": food cooked in clay and stone pots. */
export default function Craft() {
  return (
    <section id="craft" className="relative bg-forest px-6 py-32 md:px-12 md:py-44">
      <div className="mx-auto max-w-7xl">
        <Reveal className="mb-20 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="kicker mb-5 text-mustard">The method</p>
            <h2 className="font-telugu text-[clamp(4rem,10vw,8rem)] leading-none font-black text-cream">పద్ధతి</h2>
          </div>
          <p className="max-w-md text-lg text-cream/70">
            Food cooked in clay and stone pots. It&rsquo;s slower, it&rsquo;s older, and you can taste the difference.
          </p>
        </Reveal>

        <div className="grid gap-16 md:grid-cols-2 md:gap-10">
          {craft.map((c, i) => (
            <Reveal key={c.material} delay={i * 0.12} className={i === 1 ? "md:mt-32" : ""}>
              <article className="group">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={c.img.src}
                    alt={c.img.alt}
                    fill
                    sizes="(max-width:768px) 100vw, 45vw"
                    className="object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-105"
                    style={{ objectPosition: c.img.pos }}
                  />
                  <span className="absolute top-5 left-5 font-telugu text-2xl text-cream drop-shadow-lg">{c.telugu}</span>
                </div>
                <div className="mt-8 flex items-baseline gap-5">
                  <span className="kicker text-mustard">{c.material}</span>
                  <h3 className="font-display text-4xl font-semibold">{c.title}</h3>
                </div>
                <p className="mt-4 max-w-md text-cream/70">{c.body}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="relative mt-28 aspect-[16/8] overflow-hidden md:mt-40">
          <Image src={matka.spread.src} alt={matka.spread.alt} fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest/80 to-transparent" />
          <p className="absolute bottom-6 left-6 font-display text-[clamp(1.6rem,3.5vw,3rem)] font-semibold italic md:bottom-10 md:left-10">
            From the pot to your plate.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
