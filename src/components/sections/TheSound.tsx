import Reveal from "@/components/animations/Reveal";
import Logo from "@/components/ui/Logo";

/** Brand idea: అం and అః close the Telugu vowel series — and "aha" is the sound of delight. */
export default function TheSound() {
  return (
    <section id="sound" className="relative overflow-hidden bg-cream px-6 py-32 text-maroon md:px-12 md:py-48">
      <div className="mx-auto grid max-w-7xl gap-16 md:grid-cols-12">
        <Reveal className="md:col-span-5">
          <p className="kicker mb-8 text-terracotta">The name</p>
          <Logo variant="dark" alt="AM AHA — అం అః" sizes="(max-width:768px) 90vw, 40vw" className="w-full max-w-xl" />
        </Reveal>

        <div className="space-y-10 md:col-span-6 md:col-start-7 md:pt-10">
          <Reveal>
            <h2 className="font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-[1] font-semibold text-balance">
              Two letters from the Telugu alphabet. <em className="text-terracotta">One reaction</em> at the table.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-lg text-lg leading-relaxed text-maroon/75">
              <span className="font-telugu">అం</span> &mdash; <em>am</em> &mdash; the hum of anticipation as the lid comes off.{" "}
              <span className="font-telugu">అః</span> &mdash; <em>aha</em> &mdash; what you say after the first bite. Telugu cooking, told
              in the sound it makes.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <dl className="grid grid-cols-2 gap-6 border-t border-maroon/15 pt-8">
              {[
                ["ఆ", "ఆతిథ్యం", "for hospitality"],
                ["సం", "సంస్కృతి", "for culture"],
              ].map(([l, w, en]) => (
                <div key={l}>
                  <dt className="font-telugu text-5xl font-black text-terracotta">{l}</dt>
                  <dd className="mt-2 font-telugu text-xl">{w}</dd>
                  <dd className="text-sm text-maroon/60">{en}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="font-display text-2xl italic text-terracotta">The alphabet you grew up with. The flavours you&rsquo;ve been waiting for.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
