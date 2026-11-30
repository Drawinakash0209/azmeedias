import { defaultContent, type SiteContent } from './defaults'

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/**
 * Saved content over the defaults. Objects merge key by key, so fields added to the defaults later
 * still appear; lists and plain values replace the default as a whole. A saved value of the wrong
 * kind (say a number where text belongs) is ignored and the default kept.
 */
function merge(base: unknown, saved: unknown): unknown {
  if (saved === undefined || saved === null) return base
  if (isObject(base)) {
    if (!isObject(saved)) return base
    const out: Record<string, unknown> = {}
    // Keys only in the saved copy are kept too (optional fields such as an image position).
    for (const key of new Set([...Object.keys(base), ...Object.keys(saved)])) out[key] = merge(base[key], saved[key])
    return out
  }
  if (Array.isArray(base)) return Array.isArray(saved) ? saved : base
  if (base === undefined) return saved
  return typeof saved === typeof base ? saved : base
}

export const mergeContent = (saved: unknown): SiteContent => merge(defaultContent, saved) as SiteContent
