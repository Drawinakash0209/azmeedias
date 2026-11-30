import type { SiteContent } from './defaults'

/** Admin colour name → CSS variable used by the Tailwind colour of the same name. */
const vars: Record<keyof SiteContent['theme'], string> = {
  maroon: '--color-maroon',
  maroonDeep: '--color-maroon-deep',
  gold: '--color-gold',
  tea: '--color-tea',
  blush: '--color-blush',
}

const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v)

/** Applies the admin's colours to the page. Anything that is not a valid #rrggbb keeps the default. */
export function applyTheme(theme: SiteContent['theme'], root: HTMLElement = document.documentElement) {
  for (const [key, cssVar] of Object.entries(vars)) {
    const value = theme[key as keyof typeof vars]
    if (value && isHex(value)) root.style.setProperty(cssVar, value)
  }
}

/** True when ivory text reads better than dark text on this colour (WCAG relative luminance). */
export function isDark(hex: string) {
  if (!isHex(hex)) return false
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b
  // Contrast against ivory (L≈0.86) vs ink (L≈0.007); pick whichever is higher.
  return (0.86 + 0.05) / (L + 0.05) > (L + 0.05) / (0.007 + 0.05)
}
