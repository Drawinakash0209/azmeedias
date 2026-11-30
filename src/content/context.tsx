import { createContext, useContext, type ReactNode } from 'react'
import { defaultContent, type SiteContent } from './defaults'
import { mergeContent } from './merge'

const ContentContext = createContext<SiteContent>(defaultContent)

export function ContentProvider({ value, children }: { value: SiteContent; children: ReactNode }) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export const useContent = () => useContext(ContentContext)

/** API endpoint of the CMS (a Vercel function, or the Vite dev server locally). */
export const CMS_API = '/api/cms'

/**
 * The published content, or the defaults if nothing has been saved yet or the request fails.
 * Gives up after a few seconds so a slow network never leaves the page blank.
 */
export async function loadContent(timeoutMs = 3500): Promise<SiteContent> {
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), timeoutMs)
  try {
    const res = await fetch(`${CMS_API}?action=content`, { signal: abort.signal })
    if (!res.ok) return defaultContent
    const data = (await res.json()) as { content: unknown }
    return mergeContent(data.content)
  } catch {
    return defaultContent
  } finally {
    clearTimeout(timer)
  }
}
