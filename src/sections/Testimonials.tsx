import { useCallback, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { Video } from '../content/defaults'
import { useContent } from '../content/context'
import { VideoCard } from '../components/VideoCard'
import { VideoLightbox } from '../components/VideoLightbox'
import { Reveal } from '../components/ui/Reveal'
import { SectionBar, SectionHeading } from '../components/ui/SectionHeading'
import { realReviews } from '../lib/reviews'
import { cn } from '../lib/cn'

/**
 * Client reviews: phone-shaped video cards and serif quotations in one swipeable row, divided by
 * gold hairlines. Only finished reviews are shown; with none yet, the section is left out.
 */
export function Testimonials() {
  const { reviews } = useContent()
  const items = realReviews(reviews.items)
  const track = useRef<HTMLUListElement>(null)
  const [playing, setPlaying] = useState<Video | null>(null)
  const close = useCallback(() => setPlaying(null), [])

  if (!items.length) return null

  const go = (dir: 1 | -1) => {
    const el = track.current
    const card = el?.querySelector('li')
    if (!el || !card) return
    el.scrollBy({ left: dir * card.getBoundingClientRect().width, behavior: 'smooth' })
  }

  const arrows = items.length > 3 && (
    <div className="flex gap-2">
      {([-1, 1] as const).map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => go(d)}
          aria-label={d < 0 ? 'Previous reviews' : 'Next reviews'}
          className="flex size-12 items-center justify-center rounded-full border border-gold/50 text-gold-deep transition-colors duration-500 hover:border-maroon hover:bg-maroon hover:text-ivory"
        >
          {d < 0 ? <ArrowLeft size={17} strokeWidth={1.25} /> : <ArrowRight size={17} strokeWidth={1.25} />}
        </button>
      ))}
    </div>
  )

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-blush">
      <SectionBar index="08" label={reviews.bar} />
      <div className="mx-auto max-w-[1600px] px-5 pt-20 pb-24 md:px-10 md:pt-28 md:pb-32">
        <SectionHeading id="reviews-title" lines={reviews.heading} text={reviews.text} aside={arrows ? <div className="hidden sm:block">{arrows}</div> : undefined} />

        <Reveal>
          <ul ref={track} className="no-scrollbar mt-14 flex snap-x snap-mandatory overflow-x-auto border-y border-gold/30 md:mt-20" aria-label="Client reviews">
            {items.map((t, i) => (
              <li
                key={i}
                className={cn(
                  'flex w-[82%] shrink-0 snap-start flex-col justify-between gap-10 py-10 pr-6 sm:w-[48%] md:px-8 md:py-12 lg:w-1/3',
                  i > 0 && 'border-l border-gold/25 pl-6',
                  i === 0 && 'md:pl-0',
                )}
              >
                {t.kind === 'video' ? (
                  <VideoCard video={t.video ?? { title: t.name }} onPlay={setPlaying} className="aspect-[9/16] max-h-[70svh]" />
                ) : (
                  <blockquote>
                    <span aria-hidden="true" className="block font-serif text-[5rem] leading-[0.6] text-gold">“</span>
                    <p className="mt-6 font-serif text-[1.45rem] leading-[1.45] text-ink md:text-[1.65rem]">{t.quote}</p>
                  </blockquote>
                )}
                <p className="flex items-baseline justify-between gap-4 border-t border-gold/25 pt-4">
                  <span className="eyebrow">{t.name}</span>
                  <span className="font-serif text-[0.95rem] italic text-gold-deep">{t.kind === 'video' ? `${t.role}, on film` : t.role}</span>
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
      <VideoLightbox video={playing} onClose={close} />
    </section>
  )
}
