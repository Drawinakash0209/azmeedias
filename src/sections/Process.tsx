import { useEffect, useRef, type CSSProperties } from 'react'
import { useContent } from '../content/context'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { ParallaxImage } from '../components/ui/ParallaxImage'
import { Reveal } from '../components/ui/Reveal'
import { SectionBar, SectionHeading } from '../components/ui/SectionHeading'
import { cn } from '../lib/cn'

const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

/** Four ruled columns. A line draws across the top as the section scrolls into view. */
export function Process() {
  const { process } = useContent()
  const steps = process.steps
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!root.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-progress]',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-steps]', start: 'top 80%', end: 'bottom 70%', scrub: 0.6 },
        },
      )
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="process" aria-labelledby="process-title" className="bg-paper">
      <SectionBar index="06" label={process.bar} />
      <div className="mx-auto max-w-[1600px] px-5 pt-20 pb-24 md:px-10 md:pt-28 md:pb-32">
        <SectionHeading
          id="process-title"
          lines={process.heading}
          text={process.text}
        />

        <div data-steps className="relative mt-16 md:mt-24">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gold/30">
            <div data-progress className="h-full origin-left bg-gold" />
          </div>

          <ol className="grid md:grid-cols-[repeat(var(--steps),minmax(0,1fr))]" style={{ '--steps': Math.max(1, steps.length) } as CSSProperties}>
            {steps.map((s, i) => (
              <li key={i} className={cn('flex flex-col pt-8 pb-10 md:px-6 md:pb-0', i > 0 && 'border-t border-gold/25 md:border-t-0 md:border-l', i === 0 && 'md:pl-0', i === steps.length - 1 && 'md:pr-0')}>
                <Reveal>
                  <p className="font-serif text-[1.15rem] italic text-gold-deep">{numerals[i] ?? i + 1}.</p>
                  <h3 className="display mt-5 text-[1.9rem] md:text-[2.1rem]">{s.title}</h3>
                  <p className="mt-4 max-w-xs text-[0.9rem] leading-[1.7] text-stone">{s.text}</p>
                </Reveal>
                <ParallaxImage name={s.image} alt={s.alt} position={s.position} sizes="(min-width: 768px) 24vw, 92vw" className="mt-8 aspect-[4/5]" />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
