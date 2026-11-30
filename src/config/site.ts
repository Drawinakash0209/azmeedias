/**
 * Contact links and navigation. The brand and contact details themselves are edited in the
 * admin (/admin) and live in src/content/defaults.ts until then.
 *
 * Customers contact the business by phone call or WhatsApp only (no email, by the client's choice).
 * Contact details left empty are rendered as clearly-marked placeholders.
 */
import type { SiteContent } from '../content/defaults'

export const placeholders = {
  phone: '+94 XX XXX XXXX',
  whatsapp: '+94 XX XXX XXXX',
  instagram: '@yourhandle',
}

/** Section ids in page order; their labels come from content.nav */
export const navIds = ['collections', 'lookbook', 'films', 'process', 'reviews', 'faq', 'contact'] as const

export const navLinks = (nav: SiteContent['nav']) => navIds.map((id) => ({ id, label: nav[id] }))

const digits = (v: string) => v.replace(/[^\d]/g, '')

/** wa.me link. Without a configured number WhatsApp asks the sender to pick a chat. */
export function whatsappUrl(number: string, text?: string) {
  const base = `https://wa.me/${digits(number)}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

export const telUrl = (phone: string) => (digits(phone) ? `tel:+${digits(phone)}` : undefined)

/** Only http(s) links are used, so a mistyped value can never become a script link. */
export const safeUrl = (url: string) => (/^https?:\/\//i.test(url.trim()) ? url.trim() : undefined)
