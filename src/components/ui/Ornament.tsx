import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

/*
 * Wedding ornaments chosen to suit couples of every faith in Sri Lanka:
 * jasmine (worn by brides of every community) and a pair of wedding rings.
 */

/** Marks the element `data-drawn` the first time it is properly in view, which starts the CSS draw-in. */
function useDrawOnView<T extends Element>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.setAttribute('data-drawn', '')
        io.disconnect()
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

type OrnamentProps = {
  className?: string
  /** Draw the lines in when scrolled into view. Off for small repeated marks. */
  animate?: boolean
}

/** Five-petalled jasmine flower, line-drawn in the current text colour. */
export function Jasmine({ className, animate = true }: OrnamentProps) {
  const ref = useDrawOnView<SVGSVGElement>()
  return (
    <svg
      ref={animate ? ref : undefined}
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn(animate && 'draw', className)}
    >
      {[0, 72, 144, 216, 288].map((deg) => (
        <path key={deg} pathLength={1} transform={`rotate(${deg} 20 20)`} d="M20 18c-3.6-3-4.6-8.6-.1-14.6 4.6 6 3.7 11.6.1 14.6Z" />
      ))}
      <circle className="draw-fill" cx="20" cy="20" r="2.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** Two interlinked wedding rings, the stone set on the first. */
export function Rings({ className, animate = true }: OrnamentProps) {
  const ref = useDrawOnView<SVGSVGElement>()
  return (
    <svg
      ref={animate ? ref : undefined}
      viewBox="0 0 64 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn(animate && 'draw', className)}
    >
      <path pathLength={1} d="M38 27a12 12 0 1 1-24 0 12 12 0 0 1 24 0Z" />
      <path pathLength={1} d="M50 27a12 12 0 1 1-24 0 12 12 0 0 1 24 0Z" />
      <path pathLength={1} d="M26 15l-3.2-4 3.2-4.5 3.2 4.5Z" />
      <path pathLength={1} d="M22.8 11h6.4" />
      <path className="draw-fill" d="M26 15l-3.2-4 3.2-4.5 3.2 4.5Z" fill="currentColor" stroke="none" opacity="0.35" />
    </svg>
  )
}

function Divider({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useDrawOnView<HTMLDivElement>()
  return (
    <div ref={ref} aria-hidden="true" className={cn('draw flex items-center justify-center gap-4 text-gold', className)}>
      <span className="draw-rule h-px w-16 origin-right bg-current opacity-60 md:w-28" />
      {children}
      <span className="draw-rule h-px w-16 origin-left bg-current opacity-60 md:w-28" />
    </div>
  )
}

/** A jasmine flower between two fine rules that grow outwards. */
export function JasmineDivider({ className }: { className?: string }) {
  return (
    <Divider className={className}>
      <Jasmine animate={false} className="size-8 shrink-0" />
    </Divider>
  )
}

/** Wedding rings between two fine rules: marks a passage about the wedding itself. */
export function RingsDivider({ className }: { className?: string }) {
  return (
    <Divider className={className}>
      <Rings animate={false} className="h-14 w-20 shrink-0" />
    </Divider>
  )
}

/** A string of jasmine flowers and buds, as worn in a bride's hair (see .garland-border in index.css). */
export function GarlandBorder({ className, reverse = false }: { className?: string; reverse?: boolean }) {
  return <div aria-hidden="true" className={cn('garland-border text-gold', reverse && 'garland-border-reverse', className)} />
}
