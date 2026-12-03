import type { ReactNode } from 'react'
import { useContent } from '../../content/context'
import { Reveal } from './Reveal'
import { RevealText } from './RevealText'
import { cn } from '../../lib/cn'

/** A heading line: a phrase, or two phrases joined with a space. */
export type HeadingLine = string | readonly [string, string]

/**
 * The quiet running header that opens a section: brand · section name · number, set small between
 * two hairlines. It takes the section's own background and text colour.
 */
export function SectionBar({ index, label, className }: { index: string; label: string; className?: string }) {
  const { site } = useContent()
  return (
    <div className={cn('mx-auto max-w-[1600px] px-5 pt-6 md:px-10 md:pt-8', className)}>
      <div className="grid h-11 grid-cols-3 items-center border-y border-current/15 md:h-12">
        <span className="font-serif text-[0.95rem] tracking-[0.01em] opacity-80">{site.name}</span>
        <span className="eyebrow text-center">{label}</span>
        <span className="text-right font-serif text-[0.95rem] italic text-gold tabular-nums">No. {index}</span>
      </div>
    </div>
  )
}

type Props = {
  lines: readonly HeadingLine[]
  id?: string
  /** Optional plain sentence shown beside the title on wide screens */
  text?: ReactNode
  /** Extra controls on the right (tabs, arrows) */
  aside?: ReactNode
  className?: string
  dark?: boolean
  /** md: for headings that sit in a half-width column */
  size?: 'lg' | 'md'
}

/** Large light grotesk title, one line per entry, left aligned. */
export function SectionHeading({ lines, id, text, aside, className, dark = false, size = 'lg' }: Props) {
  return (
    <div className={cn('grid gap-8 md:grid-cols-12 md:items-end md:gap-10', className)}>
      <RevealText
        as="h2"
        id={id}
        className={cn(
          'display',
          size === 'lg' ? 'text-[clamp(2.5rem,6vw,5.6rem)]' : 'text-[clamp(2.3rem,3.9vw,3.8rem)]',
          text || aside ? 'md:col-span-8' : 'md:col-span-12',
        )}
        lines={lines.map((l) => (typeof l === 'string' ? l : `${l[0]} ${l[1]}`))}
      />
      {(text || aside) && (
        <div className="flex flex-col gap-6 md:col-span-4 md:items-end">
          {text && (
            <Reveal as="p" className={cn('max-w-xs text-[0.95rem] leading-[1.6] md:text-right', dark ? 'text-ivory/70' : 'text-stone')}>
              {text}
            </Reveal>
          )}
          {aside && <Reveal>{aside}</Reveal>}
        </div>
      )}
    </div>
  )
}
