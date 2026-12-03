import { useContent } from '../content/context'
import { ParallaxImage } from '../components/ui/ParallaxImage'
import { Reveal } from '../components/ui/Reveal'
import { SectionBar, SectionHeading } from '../components/ui/SectionHeading'
import { cn } from '../lib/cn'

/**
 * Real photographs of clients collecting their outfits, under a copy of the workroom's own
 * navy "Bridal & Groom Tailoring" sign. Hidden when the admin empties the list.
 */
export function Clients() {
  const { clients, site } = useContent()
  if (!clients.items.length) return null

  return (
    <section id="clients" aria-labelledby="clients-title" className="bg-paper">
      <SectionBar index="07" label={clients.bar} />
      <div className="mx-auto max-w-[1600px] px-5 pt-20 pb-24 md:px-10 md:pt-28 md:pb-32">
        <SectionHeading id="clients-title" lines={clients.heading} text={clients.text} />

        {/* The sign over the workroom door */}
        <Reveal className="mt-14 flex justify-center md:mt-20">
          <p className="border border-gold/60 px-8 py-4 text-center font-serif text-[clamp(1.2rem,2.6vw,2rem)] italic text-maroon outline outline-1 outline-offset-4 outline-gold/30 md:px-14 md:py-5">
            {site.descriptor}
          </p>
        </Reveal>

        <ul className={cn('mt-12 grid gap-5 sm:grid-cols-2 md:mt-16 md:gap-6', clients.items.length === 2 ? 'mx-auto max-w-5xl' : 'md:grid-cols-3')}>
          {clients.items.map((p, i) => (
            <li key={i} className={cn(i % 3 === 1 && 'sm:mt-20', i % 3 === 2 && 'md:mt-8')}>
              <Reveal>
                <figure>
                  <ParallaxImage
                    name={p.image}
                    alt={p.alt}
                    position={p.position}
                    sizes="(min-width: 768px) 32vw, (min-width: 640px) 48vw, 92vw"
                    className="aspect-[3/4]"
                  />
                  <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-t border-gold/30 pt-4">
                    <span className="font-serif text-[1.25rem]">{p.caption}</span>
                    <span className="font-serif text-[0.95rem] italic text-gold-deep">No. {i + 1}</span>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
