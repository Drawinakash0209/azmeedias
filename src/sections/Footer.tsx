import type { ReactNode } from 'react'
import { AtSign, MapPin, MessageCircle, Phone, type LucideIcon } from 'lucide-react'
import { navLinks, placeholders, safeUrl, telUrl, whatsappUrl } from '../config/site'
import { useContent } from '../content/context'
import { realReviews } from '../lib/reviews'
import { AnchorLink } from '../components/ui/AnchorLink'

type Item = { icon: LucideIcon; label: string; value: ReactNode; href?: string; external?: boolean; pending?: boolean }

const instagramHandle = (url: string) => `@${url.replace(/\/+$/, '').split('/').pop()}`

export function Footer() {
  const { site, nav, footer, reviews } = useContent()
  const instagram = safeUrl(site.instagram)
  const contacts: Item[] = [
  {
    icon: MapPin,
    label: 'Location',
    value: site.location,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name} ${site.descriptor} ${site.location}`)}`,
    external: true,
  },
  { icon: Phone, label: 'Telephone', value: site.phone || placeholders.phone, href: telUrl(site.phone), pending: !site.phone },
  {
    icon: MessageCircle,
    label: 'WhatsApp',
    value: site.whatsapp || placeholders.whatsapp,
    href: site.whatsapp ? whatsappUrl(site.whatsapp) : undefined,
    external: true,
    pending: !site.whatsapp,
  },
  {
    icon: AtSign,
    label: 'Instagram',
    value: instagram ? instagramHandle(instagram) : placeholders.instagram,
    href: instagram,
    external: true,
    pending: !instagram,
  },
  ]

  return (
    <footer id="contact" aria-labelledby="contact-title" className="bg-maroon-deep text-ivory">
      <div className="mx-auto max-w-[1600px] px-5 pt-24 pb-10 md:px-10 md:pt-28">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p id="contact-title" className="display text-[clamp(2.2rem,4vw,3.6rem)]">
              {footer.heading.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </p>
            <p className="mt-6 max-w-xs text-[0.95rem] leading-[1.6] text-ivory/60">
              {site.descriptor}, {site.location}. {site.tagline}
            </p>
            {site.greeting && <p className="mt-4 text-[1.05rem] text-gold">{site.greeting}</p>}
          </div>

          <nav aria-label="Footer" className="lg:col-span-2">
            <p className="eyebrow text-gold">Explore</p>
            <ul className="mt-6 space-y-3">
              {navLinks(nav, realReviews(reviews.items).length ? [] : ['reviews']).map((l) => (
                <li key={l.id}>
                  <AnchorLink to={l.id} className="link-line text-ivory/80 transition-colors hover:text-ivory">
                    {l.label}
                  </AnchorLink>
                </li>
              ))}
              <li>
                <AnchorLink to="appointment" className="link-line text-gold">
                  {nav.book}
                </AnchorLink>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-5">
            <p className="eyebrow text-gold">Contact</p>
            <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {contacts.map(({ icon: Icon, label, value, href, external, pending }) => (
                <li key={label} className="flex gap-4">
                  <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold">
                    <Icon size={15} strokeWidth={1.4} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="eyebrow block text-ivory/45">{label}</span>
                    {href ? (
                      <a
                        href={href}
                        className="link-line mt-1.5 inline-block font-serif text-[1.15rem] [overflow-wrap:anywhere]"
                        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        {value}
                      </a>
                    ) : (
                      <span className={`mt-1.5 block font-serif text-[1.15rem] [overflow-wrap:anywhere] ${pending ? 'text-ivory/40' : ''}`}>{value}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-4 border-t border-ivory/15 pt-6 text-[0.8125rem] text-ivory/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p>
            {footer.bottomLine} · {site.location}
          </p>
        </div>
      </div>

      {/* Oversized wordmark, cut off by the bottom edge */}
      <div aria-hidden="true" className="overflow-hidden">
        <p className="-mb-[0.22em] text-center font-serif text-[19vw] leading-[0.9] tracking-[-0.03em] whitespace-nowrap text-gold/90">
          {site.name}
        </p>
      </div>
    </footer>
  )
}
