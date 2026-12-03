import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Plus } from 'lucide-react'
import { useContent } from '../content/context'
import { whatsappUrl } from '../config/site'
import { circle } from '../components/ui/Button'
import { Reveal } from '../components/ui/Reveal'
import { SectionBar, SectionHeading } from '../components/ui/SectionHeading'
import { cn } from '../lib/cn'
import { realReviews } from '../lib/reviews'

export function Faq() {
  const { site, faq, reviews } = useContent()
  const [open, setOpen] = useState<number | null>(0)
  const reduced = useReducedMotion()
  const base = useId()

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-paper">
      <SectionBar index={realReviews(reviews.items).length ? '09' : '08'} label={faq.bar} />
      <div className="mx-auto max-w-[1600px] px-5 pt-20 pb-24 md:px-10 md:pt-28 md:pb-32">
        <SectionHeading id="faq-title" lines={faq.heading} />

        <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-10">
          <Reveal className="flex flex-col justify-between gap-10 lg:col-span-4">
            <p className="max-w-xs text-[0.95rem] leading-[1.6] text-stone">{faq.text}</p>
            <a
              href={whatsappUrl(site.whatsapp, faq.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={circle()}
            >
              {faq.button}
            </a>
          </Reveal>

          <Reveal as="ul" className="border-t border-gold/30 lg:col-span-8">
            {faq.items.map((f, i) => {
              const isOpen = open === i
              const id = `${base}-${i}`
              return (
                <li key={i} className="border-b border-gold/25">
                  <h3>
                    <button
                      type="button"
                      id={`${id}-q`}
                      aria-expanded={isOpen}
                      aria-controls={`${id}-a`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="group grid w-full grid-cols-[3rem_1fr_auto] items-center gap-4 py-7 text-left transition-colors duration-500 hover:text-maroon md:grid-cols-[4rem_1fr_auto] md:py-8"
                    >
                      <span className="font-serif text-[1rem] italic text-gold-deep tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                      <span className="font-serif text-[1.3rem] leading-snug md:text-[1.6rem]">{f.q}</span>
                      <Plus
                        size={20}
                        strokeWidth={1.25}
                        aria-hidden="true"
                        className={cn('text-gold-deep transition-transform duration-500 ease-lux', isOpen && 'rotate-45')}
                      />
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`${id}-a`}
                        role="region"
                        aria-labelledby={`${id}-q`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-8 pl-[4rem] text-[0.95rem] leading-[1.7] text-stone md:pl-[5rem]">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              )
            })}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
