import { useContent } from '../content/context'
import { RingsDivider } from '../components/ui/Ornament'
import { AnchorLink } from '../components/ui/AnchorLink'
import { button } from '../components/ui/Button'
import { imageSrc, imageSrcSet } from '../components/ui/ParallaxImage'
import { Reveal } from '../components/ui/Reveal'
import { RevealText } from '../components/ui/RevealText'
import { SectionBar } from '../components/ui/SectionHeading'
import { cn } from '../lib/cn'

const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI']

/**
 * Vision, craft, experience: three columns on a deep wine band, divided by gold hairlines.
 * Each has a Roman numeral, a square-cut photograph with a round detail photo, and one paragraph.
 * The middle column sits lower for rhythm. Then a centred statement and a drifting strip of photographs.
 */
export function Approach() {
  const { site, approach } = useContent()
  return (
    <section id="approach" aria-labelledby="approach-title" className="bg-paper">
      <div className="bg-maroon-deep text-ivory">
        <SectionBar index="02" label={approach.bar} />

        <div className="mx-auto max-w-[1600px] px-5 pt-20 pb-28 md:px-10 md:pt-28 md:pb-40">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <RevealText as="h2" id="approach-title" className="display text-[clamp(2.6rem,6vw,5.8rem)] md:col-span-8" lines={approach.heading} />
            <Reveal as="p" className="max-w-xs text-[0.95rem] leading-[1.7] text-ivory/65 md:col-span-4 md:justify-self-end md:text-right">
              {approach.intro}
            </Reveal>
          </div>

          <ol className="mt-20 grid md:mt-28 md:grid-cols-3">
            {approach.rows.map((row, i) => (
              <li
                key={i}
                className={cn(
                  'py-10 md:px-8 md:py-0 lg:px-12',
                  i > 0 && 'border-t border-gold/25 md:border-t-0 md:border-l',
                  i % 3 === 0 && 'md:pl-0 lg:pl-0',
                  i % 3 === 2 && 'md:pr-0 lg:pr-0',
                  i % 3 === 1 && 'md:pt-24',
                )}
              >
                <Reveal>
                  <article className="group">
                    <header className="flex items-baseline justify-between gap-4 border-b border-gold/25 pb-4">
                      <h3 className="eyebrow text-gold">{row.label}</h3>
                      <span className="font-serif text-[1.6rem] leading-none italic text-gold/90">{numerals[i] ?? i + 1}</span>
                    </header>

                    <div className="relative mt-8">
                      <div className="aspect-[4/5] overflow-hidden bg-night">
                        <img
                          src={imageSrc(row.image)}
                          srcSet={imageSrcSet(row.image)}
                          sizes="(min-width: 768px) 30vw, 90vw"
                          alt={row.alt}
                          loading="lazy"
                          decoding="async"
                          style={{ objectPosition: row.position }}
                          className="tone size-full object-cover transition-transform duration-[1800ms] ease-lux group-hover:scale-[1.04]"
                        />
                      </div>
                      {/* Round detail photo, ringed in a gold hairline */}
                      <div className="absolute -bottom-10 right-6 size-24 overflow-hidden rounded-full border-4 border-maroon-deep ring-1 ring-gold/60 md:size-28">
                        <img src={imageSrc(row.inset)} alt={row.insetAlt} loading="lazy" decoding="async" className="tone size-full object-cover" />
                      </div>
                    </div>

                    <p className="mt-16 max-w-sm font-serif text-[1.3rem] leading-[1.45] text-ivory/90 md:text-[1.4rem]">{row.text}</p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Statement */}
      <div className="mx-auto max-w-[1600px] px-5 pt-24 pb-14 text-center md:px-10 md:pt-32 md:pb-16">
        <RingsDivider className="mb-6" />
        <p className="font-serif text-[1.4rem] text-maroon">{site.name}</p>
        <RevealText
          as="p"
          className="display mx-auto mt-8 max-w-4xl text-[clamp(2.3rem,5vw,4.6rem)]"
          lines={approach.statement}
        />
        <Reveal className="mt-10">
          <AnchorLink to="collections" className={button('dark')}>
            {approach.button}
          </AnchorLink>
        </Reveal>
      </div>

      {/* Drifting strip of photographs (pauses on hover; still for reduced motion) */}
      <div className="group overflow-hidden pb-24 md:pb-32" aria-hidden="true">
        <div className="flex w-max gap-3 motion-safe:animate-[drift_60s_linear_infinite] group-hover:[animation-play-state:paused] md:gap-4">
          {[...approach.strip, ...approach.strip].map((name, i) => (
            <div key={`${name}-${i}`} className="aspect-[3/4] w-[34vw] shrink-0 overflow-hidden bg-sand sm:w-[22vw] md:w-[13vw]">
              <img src={imageSrc(name)} alt="" loading="lazy" decoding="async" className="tone size-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
