import { useContent } from '../content/context'
import { AnchorLink } from '../components/ui/AnchorLink'
import { button } from '../components/ui/Button'
import { imageSrc } from '../components/ui/ParallaxImage'
import { ParallaxImage } from '../components/ui/ParallaxImage'
import { Reveal } from '../components/ui/Reveal'
import { RevealText } from '../components/ui/RevealText'
import { SectionBar } from '../components/ui/SectionHeading'
import { cn } from '../lib/cn'
import { Mandala } from '../components/ui/Mandala'
import { isDark } from '../lib/colour'

/**
 * Editorial checkerboard: each row pairs a quiet coloured panel (label, small inset photo,
 * one paragraph, number) with a full-bleed photograph, alternating sides.
 * Then a centred statement and a slowly drifting strip of photographs.
 */
export function Approach() {
  const { site, approach } = useContent()
  return (
    <section id="approach" aria-labelledby="approach-title" className="bg-paper">
      <SectionBar index="02" label={approach.bar} />
      <h2 id="approach-title" className="sr-only">
        {approach.bar}
      </h2>

      {approach.rows.map((row, i) => {
        const photoFirst = i % 2 === 1
        const dark = isDark(row.tone)
        return (
          <div key={i} className="grid md:grid-cols-2">
            {/* Text panel */}
            <div
              className={cn('relative flex flex-col px-6 py-10 md:aspect-[8/9] md:px-10 md:py-10', photoFirst && 'md:order-2')}
              style={{ backgroundColor: row.tone }}
            >
              <p className={cn('text-[0.8125rem] tracking-[0.02em] uppercase', dark ? 'text-ivory/80' : 'text-ink/70')}>{row.label}</p>

              <div className="flex flex-1 flex-col items-center justify-center gap-10 py-12 text-center md:py-0">
                <ParallaxImage
                  name={row.inset}
                  alt={row.insetAlt}
                  sizes="(min-width: 768px) 14vw, 40vw"
                  className="aspect-[3/4] w-[42%] max-w-[220px] md:w-[30%]"
                />
                <Reveal as="p" className={cn('max-w-sm text-[1rem] leading-[1.7] md:text-[1.05rem]', dark ? 'text-ivory/90' : 'text-ink/85')}>
                  {row.text}
                </Reveal>
              </div>

              <p className={cn('text-[0.8125rem] tabular-nums', dark ? 'text-gold' : 'text-ink/60')}>({String(i + 1).padStart(2, '0')})</p>
            </div>

            {/* Photograph */}
            <ParallaxImage
              name={row.image}
              alt={row.alt}
              sizes="(min-width: 768px) 50vw, 100vw"
              position={row.position}
              unveil={false}
              className={cn('aspect-[4/5] md:aspect-[8/9]', photoFirst && 'md:order-1')}
            />
          </div>
        )
      })}

      {/* Statement, with the mandala centred faintly behind it */}
      <div className="relative isolate mx-auto max-w-[1600px] overflow-hidden px-5 pt-24 pb-14 text-center md:px-10 md:pt-32 md:pb-16">
        <Mandala className="absolute top-1/2 left-1/2 -z-10 w-[34rem] -translate-x-1/2 -translate-y-1/2 text-gold opacity-[0.16] md:w-[40rem]" />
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
