import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Plus } from 'lucide-react'
import { useContent } from '../content/context'
import { whatsappUrl } from '../config/site'
import { circle } from '../components/ui/Button'
import { Reveal } from '../components/ui/Reveal'
import { SectionBar, SectionHeading } from '../components/ui/SectionHeading'
import { cn } from '../lib/cn'
import { Mandala } from '../components/ui/Mandala'

export function Faq() {
  const { site, faq } = useContent()
  const [open, setOpen] = useState<number | null>(0)
  const reduced = useReducedMotion()
  const base = useId()

  return (
    <section id="faq" aria-labelledby="faq-title" className="relative isolate overflow-hidden bg-paper">
      <Mandala className="absolute -right-[18rem] bottom-[-8rem] -z-10 w-[36rem] text-gold opacity-20 md:-right-[14rem] md:w-[42rem]" />
      <SectionBar index="08" label={faq.bar} />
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

          <Reveal as="ul" className="border-t border-ink/15 lg:col-span-8">
            {faq.items.map((f, i) => {
              const isOpen = open === i
              const id = `${base}-${i}`
              return (
                <li key={i} className="border-b border-ink/15">
                  <h3>
                    <button
                      type="button"
                      id={`${id}-q`}
                      aria-expanded={isOpen}
                      aria-controls={`${id}-a`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="grid w-full grid-cols-[3rem_1fr_auto] items-center gap-4 py-6 text-left md:grid-cols-[4rem_1fr_auto] md:py-7"
                    >
                      <span className="text-[0.8125rem] text-maroon tabular-nums">({String(i + 1).padStart(2, '0')})</span>
                      <span className="text-[1.15rem] leading-snug tracking-[-0.02em] md:text-[1.35rem]">{f.q}</span>
                      <Plus
                        size={20}
                        strokeWidth={1.25}
                        aria-hidden="true"
                        className={cn('text-maroon transition-transform duration-500 ease-lux', isOpen && 'rotate-45')}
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
