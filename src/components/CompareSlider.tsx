import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { useContent } from '../content/context'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { imageSrc, imageSrcSet } from '../lib/images'
import { Reveal } from './ui/Reveal'
import { SectionHeading } from './ui/SectionHeading'

const clamp = (v: number) => Math.min(100, Math.max(0, v))

/**
 * Sketch and finished piece, one over the other, with a line to drag between them.
 * Drag or tap anywhere on the picture; keyboard users move it with the arrow keys
 * (it is a range input underneath). Hidden until both photos are set in the admin.
 */
export function CompareSlider() {
  const { compare } = useContent()
  const [pos, setPos] = useState(50)
  const frame = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const touched = useRef(false)

  const show = !!compare.before.image && !!compare.after.image

  // A single hint when it first scrolls into view: the line sweeps across and back, so it reads as draggable.
  useEffect(() => {
    if (!show || !frame.current || prefersReducedMotion()) return
    const state = { p: 50 }
    const tween = gsap
      .timeline({
        paused: true,
        defaults: { ease: 'power2.inOut', onUpdate: () => !touched.current && setPos(state.p) },
      })
      .to(state, { p: 28, duration: 0.9 })
      .to(state, { p: 68, duration: 1.1 })
      .to(state, { p: 50, duration: 0.8 })
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        tween.play()
        io.disconnect()
      },
      { threshold: 0.6 },
    )
    io.observe(frame.current)
    return () => {
      io.disconnect()
      tween.kill()
    }
  }, [show])

  if (!show) return null

  const moveTo = (clientX: number) => {
    const r = frame.current!.getBoundingClientRect()
    touched.current = true
    setPos(clamp(((clientX - r.left) / r.width) * 100))
  }
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    moveTo(e.clientX)
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => dragging.current && moveTo(e.clientX)
  const onUp = () => (dragging.current = false)

  return (
    <div className="mt-24 grid gap-y-12 border-t border-ink/15 pt-12 md:mt-32 md:grid-cols-12 md:gap-x-10 md:pt-16">
      <div className="flex flex-col justify-between gap-10 md:col-span-5">
        <SectionHeading lines={compare.heading} size="md" />
        <Reveal as="p" className="max-w-sm text-[0.95rem] leading-[1.6] text-stone">
          {compare.text}
        </Reveal>
      </div>

      <Reveal className="md:col-span-7">
        <div
          ref={frame}
          data-cursor
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          // Vertical swipes still scroll the page on phones; sideways drags move the line.
          // On larger screens it is capped to 80% of the screen height so the whole picture fits.
          className="group relative mx-auto aspect-[4/5] w-full cursor-ew-resize touch-pan-y overflow-hidden bg-sand select-none md:max-w-[calc(80svh*0.8)]"
        >
          {/* Finished piece underneath */}
          <img
            src={imageSrc(compare.after.image, 1600)}
            srcSet={imageSrcSet(compare.after.image)}
            sizes="(min-width: 768px) 55vw, 92vw"
            alt={compare.after.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            style={{ objectPosition: compare.after.position }}
            className="absolute inset-0 size-full object-cover"
          />
          {/* Sketch on top, cut off at the line */}
          <img
            src={imageSrc(compare.before.image, 1600)}
            srcSet={imageSrcSet(compare.before.image)}
            sizes="(min-width: 768px) 55vw, 92vw"
            alt={compare.before.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            style={{ objectPosition: compare.before.position, clipPath: `inset(0 ${100 - pos}% 0 0)` }}
            className="absolute inset-0 size-full object-cover"
          />

          {/* Labels */}
          <span className="pointer-events-none absolute bottom-4 left-4 bg-paper/90 px-3 py-1.5 text-[0.8125rem] text-ink">
            {compare.beforeLabel}
          </span>
          <span className="pointer-events-none absolute right-4 bottom-4 bg-ink/80 px-3 py-1.5 text-[0.8125rem] text-ivory">
            {compare.afterLabel}
          </span>

          {/* The line and its handle */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-paper" style={{ left: `${pos}%` }}>
            <span className="absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-paper bg-ink/70 text-paper backdrop-blur-sm transition-transform duration-500 ease-lux group-hover:scale-110 group-has-[input:focus-visible]:ring-2 group-has-[input:focus-visible]:ring-paper">
              <MoveHorizontal size={18} strokeWidth={1.4} />
            </span>
          </div>

          {/* Keyboard and screen readers */}
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(pos)}
            onChange={(e) => {
              touched.current = true
              setPos(Number(e.target.value))
            }}
            aria-label={`Compare ${compare.beforeLabel.toLowerCase()} and ${compare.afterLabel.toLowerCase()}`}
            aria-valuetext={`${Math.round(pos)}% ${compare.beforeLabel.toLowerCase()}`}
            className="sr-only"
          />
        </div>
      </Reveal>
    </div>
  )
}
