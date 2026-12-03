import { useContent } from '../content/context'

/**
 * A quiet ivory ribbon, slowly moving, naming the wedding ceremonies of Sri Lanka's communities.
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
    <section id="ceremonies" aria-label={ceremonies.eyebrow || 'Wedding ceremonies'} className="border-y border-gold/30 bg-cream text-maroon">

      <div className="pt-8 pb-10 md:pt-10 md:pb-12">
        {ceremonies.eyebrow && (
          <p className="mb-6 px-5 text-center text-[0.8125rem] text-gold-deep md:mb-8 eyebrow">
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
                    <span className="display px-6 text-[clamp(1.7rem,3.4vw,3rem)] whitespace-nowrap italic md:px-12">{c}</span>
                    <span className="size-1.5 shrink-0 rotate-45 bg-gold md:size-2" />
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
