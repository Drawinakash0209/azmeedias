import { useContent } from '../content/context'
import { Jasmine, GarlandBorder } from '../components/ui/Ornament'

/**
 * A slowly moving maroon ribbon naming the wedding ceremonies of Sri Lanka's communities,
 * edged above with a string of jasmine (the next section's header carries the one below).
 * Pauses on hover; still for reduced motion.
 */
export function Ceremonies() {
  const { ceremonies } = useContent()
  const items = ceremonies.items.map((c) => c.trim()).filter(Boolean)
  if (!items.length) return null

  // Repeat short lists so one copy is always wider than the screen, then show the copy twice:
  // sliding by exactly half loops seamlessly.
  const copy = Array.from({ length: Math.ceil(8 / items.length) }, () => items).flat()

  return (
    <section id="ceremonies" aria-label={ceremonies.eyebrow || 'Wedding ceremonies'} className="bg-maroon-deep text-ivory">
      <div className="pt-1">
        <GarlandBorder reverse />
      </div>

      <div className="pt-8 pb-10 md:pt-10 md:pb-12">
        {ceremonies.eyebrow && (
          <p className="mb-6 px-5 text-center text-[0.8125rem] tracking-[0.12em] text-gold uppercase md:mb-8">
            {ceremonies.eyebrow}
          </p>
        )}
        {/* Screen readers get the plain list; the moving copy is decoration. */}
        <ul className="sr-only">
          {items.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <div className="group overflow-hidden" aria-hidden="true">
          <div className="flex w-max motion-safe:animate-[drift_55s_linear_infinite] group-hover:[animation-play-state:paused]">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center">
                {copy.map((c, i) => (
                  <span key={i} className="flex items-center">
                    <span className="display px-6 text-[clamp(1.7rem,3.4vw,3rem)] whitespace-nowrap md:px-10">{c}</span>
                    <Jasmine animate={false} className="size-6 shrink-0 text-gold md:h-6 md:w-12" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

    </section>
  )
}
