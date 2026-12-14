import { cn } from '../../lib/cn'

/**
 * The client's mandala (public/images/mandala.webp, made from Mandala.png), used as a faint
 * watermark. The image is only a cut-out of the lines: it is painted in the current text colour,
 * so `text-gold opacity-25` gives faint gold lines on any background.
 */
export function Mandala({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none aspect-square bg-current', className)}
      style={{
        maskImage: 'url(/images/mandala.webp)',
        WebkitMaskImage: 'url(/images/mandala.webp)',
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        maskPosition: 'center',
        WebkitMaskPosition: 'center',
      }}
    />
  )
}
