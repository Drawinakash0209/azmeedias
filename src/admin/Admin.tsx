import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Check, ExternalLink, History, Loader2, LogOut, RotateCcw, X } from 'lucide-react'
import { defaultContent, type SiteContent } from '../content/defaults'
import { mergeContent } from '../content/merge'
import { AdminContext, btn, Fields, inputClass, type AdminCtx } from './fields'
import { sections } from './schema'
import { api, ApiError, prepareImage, type StoredImage, type Version } from './api'
import { cn } from '../lib/cn'

type Phase = 'loading' | 'login' | 'ready'
type Toast = { message: string; tone: 'ok' | 'error' } | null

/** Unpublished edits are kept in this browser, so a closed tab or expired sign-in loses nothing. */
const BACKUP_KEY = 'azm-cms-unpublished'
const readBackup = () => {
  try {
    const raw = localStorage.getItem(BACKUP_KEY)
    return raw ? (JSON.parse(raw) as { content: unknown; base: string }) : null
  } catch {
    return null
  }
}
const writeBackup = (content: SiteContent | null, base = '') => {
  try {
    if (content) localStorage.setItem(BACKUP_KEY, JSON.stringify({ content, base }))
    else localStorage.removeItem(BACKUP_KEY)
  } catch {
    /* storage unavailable: the in-memory draft still works */
  }
}

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export function Admin() {
  const [phase, setPhase] = useState<Phase>('loading')
  const [storage, setStorage] = useState<'blob' | 'local'>('blob')
  const [draft, setDraft] = useState<SiteContent>(defaultContent)
  const [published, setPublished] = useState(JSON.stringify(defaultContent))
  const [sectionId, setSectionId] = useState<string>(() => location.hash.slice(1) || 'site')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<Toast>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [images, setImages] = useState<StoredImage[] | null>(null)
  const [restorable, setRestorable] = useState<SiteContent | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const dirty = JSON.stringify(draft) !== published
  const section = sections.find((s) => s.id === sectionId) ?? sections[0]
  const publishedObj = useMemo(() => JSON.parse(published) as SiteContent, [published])
  const sectionDirty = (id: keyof SiteContent) => JSON.stringify(draft[id]) !== JSON.stringify(publishedObj[id])

  const notify = useCallback((message: string, tone: 'ok' | 'error' = 'ok') => {
    clearTimeout(toastTimer.current)
    setToast({ message, tone })
    toastTimer.current = setTimeout(() => setToast(null), tone === 'error' ? 7000 : 3500)
  }, [])

  const fail = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) {
        setPhase('login')
        notify('You were signed out. Sign in again: your changes are kept.', 'error')
      } else notify((e as Error).message, 'error')
    },
    [notify],
  )

  const loadDraft = useCallback(async () => {
    const { content } = await api.draft()
    const merged = mergeContent(content)
    const json = JSON.stringify(merged)
    setPublished(json)
    // Offer to bring back unpublished edits from an earlier visit.
    const backup = readBackup()
    if (backup && JSON.stringify(mergeContent(backup.content)) !== json) setRestorable(mergeContent(backup.content))
    setDraft((current) => (JSON.stringify(current) === JSON.stringify(defaultContent) ? merged : current))
    setPhase('ready')
  }, [])

  // First load: signed in already?
  useEffect(() => {
    api
      .session()
      .then(async (s) => {
        setStorage(s.storage)
        if (s.signedIn) await loadDraft()
        else setPhase('login')
      })
      .catch((e) => {
        setPhase('login')
        notify((e as Error).message, 'error')
      })
  }, [loadDraft, notify])

  // Keep a copy of unpublished edits in this browser.
  useEffect(() => {
    if (phase !== 'ready') return
    writeBackup(dirty ? draft : null, published)
  }, [draft, dirty, phase, published])

  // Warn before leaving with unpublished edits.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  useEffect(() => {
    history.replaceState(null, '', `#${section.id}`)
    window.scrollTo({ top: 0 })
  }, [section.id])

  const publish = useCallback(async () => {
    if (saving) return
    setSaving(true)
    try {
      await api.save(draft)
      setPublished(JSON.stringify(draft))
      writeBackup(null)
      setRestorable(null)
      notify('Published. Visitors see the changes within a minute.')
    } catch (e) {
      fail(e)
    } finally {
      setSaving(false)
    }
  }, [draft, fail, notify, saving])

  // Ctrl/Cmd + S publishes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (phase === 'ready' && dirty) publish()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dirty, phase, publish])

  const ctx: AdminCtx = {
    content: draft,
    images,
    notify,
    loadImages: useCallback(() => {
      api
        .images()
        .then((r) => setImages(r.images))
        .catch(fail)
    }, [fail]),
    upload: async (files) => {
      const done: StoredImage[] = []
      for (const file of Array.from(files)) {
        try {
          const blob = await prepareImage(file)
          const { image } = await api.upload(blob, file.name)
          done.push(image)
        } catch (e) {
          fail(e instanceof ApiError ? e : new Error(`${file.name}: ${(e as Error).message}`))
        }
      }
      if (done.length) {
        setImages((prev) => [...done, ...(prev ?? [])])
        notify(done.length === 1 ? 'Image uploaded.' : `${done.length} images uploaded.`)
      }
      return done
    },
    removeImage: async (url) => {
      await api.remove(url)
      setImages((prev) => prev?.filter((i) => i.url !== url) ?? null)
      notify('Image deleted.')
    },
  }

  if (phase === 'loading') {
    return (
      <div className="flex min-h-svh items-center justify-center text-stone">
        <Loader2 className="animate-spin" />
      </div>
    )
  }

  if (phase === 'login') {
    return (
      <>
        <Login
          onDone={async () => {
            try {
              await loadDraft()
            } catch (e) {
              fail(e)
            }
          }}
        />
        <ToastView toast={toast} onClose={() => setToast(null)} />
      </>
    )
  }

  return (
    <AdminContext.Provider value={ctx}>
      <div className="min-h-svh bg-cream/60">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3 md:px-6">
            <div className="mr-auto min-w-0">
              <p className="truncate font-serif text-[1.25rem] leading-none">{draft.site.name}</p>
              <p className="mt-1 text-[0.75rem] text-stone">Site editor</p>
            </div>
            <a href="/" target="_blank" rel="noopener" className={cn(btn.base, btn.quiet)} title="View site">
              <ExternalLink size={15} /> <span className="hidden sm:inline">View site</span>
            </a>
            <button type="button" className={cn(btn.base, btn.quiet)} onClick={() => setHistoryOpen(true)} title="Earlier versions">
              <History size={15} /> <span className="hidden sm:inline">History</span>
            </button>
            <button
              type="button"
              className={cn(btn.base, btn.quiet)}
              title="Sign out"
              onClick={async () => {
                if (dirty && !confirm('You have changes that are not published. Sign out anyway? (They stay saved in this browser.)')) return
                await api.logout().catch(() => {})
                setPhase('login')
              }}
            >
              <LogOut size={15} /> <span className="hidden sm:inline">Sign out</span>
            </button>
            <button type="button" className={cn(btn.base, btn.primary, 'min-w-28')} onClick={publish} disabled={!dirty || saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : dirty ? null : <Check size={15} />}
              {saving ? 'Publishing…' : dirty ? 'Publish' : 'Published'}
            </button>
          </div>
          {storage === 'local' && (
            <p className="bg-gold/15 px-4 py-1.5 text-center text-[0.8rem] text-gold-deep">
              Local test mode: changes are saved on this computer (.cms folder), not on the live site.
            </p>
          )}
        </header>

        {restorable && (
          <div className="mx-auto mt-4 flex max-w-[1400px] flex-wrap items-center gap-3 px-4 md:px-6">
            <p className="flex-1 rounded-xl border border-gold/40 bg-white px-4 py-3 text-[0.9rem]">
              You have changes from an earlier visit that were never published.
            </p>
            <button
              type="button"
              className={cn(btn.base, btn.primary)}
              onClick={() => {
                setDraft(restorable)
                setRestorable(null)
                notify('Unpublished changes restored. Review them, then Publish.')
              }}
            >
              Restore them
            </button>
            <button
              type="button"
              className={cn(btn.base, btn.ghost)}
              onClick={() => {
                writeBackup(null)
                setRestorable(null)
              }}
            >
              Discard
            </button>
          </div>
        )}

        <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 md:grid-cols-[240px_1fr] md:px-6 md:py-8">
          {/* Section list */}
          <nav aria-label="Sections" className="md:sticky md:top-24 md:self-start">
            <select className={cn(inputClass, 'md:hidden')} value={section.id} onChange={(e) => setSectionId(e.target.value)} aria-label="Section">
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                  {sectionDirty(s.id) ? ' •' : ''}
                </option>
              ))}
            </select>
            <ul className="hidden gap-0.5 md:grid">
              {sections.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setSectionId(s.id)}
                    aria-current={s.id === section.id ? 'page' : undefined}
                    className={cn(
                      'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[0.9rem] transition-colors',
                      s.id === section.id ? 'bg-ink text-paper' : 'text-ink/80 hover:bg-white',
                    )}
                  >
                    {s.title}
                    {sectionDirty(s.id) && <span className="size-2 rounded-full bg-gold" title="Unpublished changes" />}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Editor */}
          <main className="min-w-0">
            <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] md:p-8">
              <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-6">
                <div>
                  <h1 className="text-[1.6rem] font-light tracking-[-0.02em]">{section.title}</h1>
                  <p className="mt-1 max-w-xl text-[0.9rem] text-stone">{section.description}</p>
                </div>
                <div className="flex gap-1">
                  {sectionDirty(section.id) && (
                    <button
                      type="button"
                      className={cn(btn.base, btn.quiet)}
                      onClick={() => setDraft({ ...draft, [section.id]: structuredClone(publishedObj[section.id]) })}
                      title="Undo the changes in this section since the last publish"
                    >
                      <RotateCcw size={14} /> Undo changes
                    </button>
                  )}
                  <button
                    type="button"
                    className={cn(btn.base, btn.quiet)}
                    onClick={() => {
                      if (confirm(`Put “${section.title}” back to the website’s original wording and photos? Nothing is published until you click Publish.`))
                        setDraft({ ...draft, [section.id]: structuredClone(defaultContent[section.id]) })
                    }}
                  >
                    Original wording
                  </button>
                </div>
              </div>

              <Fields
                key={section.id}
                fields={section.fields}
                value={draft[section.id] as Record<string, unknown>}
                onChange={(v) => setDraft((d) => ({ ...d, [section.id]: v }))}
              />
            </div>
            <p className="mt-4 text-center text-[0.8rem] text-stone">Tip: Ctrl + S publishes.</p>
          </main>
        </div>
      </div>

      {historyOpen && (
        <HistoryDialog
          onClose={() => setHistoryOpen(false)}
          onLoad={(content) => {
            setDraft(content)
            setHistoryOpen(false)
            notify('Earlier version loaded. Click Publish to put it live.')
          }}
          onError={fail}
        />
      )}
      <ToastView toast={toast} onClose={() => setToast(null)} />
    </AdminContext.Provider>
  )
}

function Login({ onDone }: { onDone: () => Promise<void> }) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.login(username, password)
      setPassword('')
      await onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-cream px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-ink/10 bg-white p-8 shadow-sm">
        <p className="font-serif text-[1.8rem] leading-none">Azmeedia</p>
        <p className="mt-2 text-[0.9rem] text-stone">Sign in to edit the website.</p>
        <div className="mt-8 grid gap-4">
          <label className="grid gap-1.5 text-[0.8125rem] font-medium">
            Username
            <input className={inputClass} autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </label>
          <label className="grid gap-1.5 text-[0.8125rem] font-medium">
            Password
            <input className={inputClass} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus />
          </label>
          {error && (
            <p role="alert" className="text-[0.85rem] text-[#a8452f]">
              {error}
            </p>
          )}
          <button type="submit" className={cn(btn.base, btn.primary, 'mt-2 py-2.5')} disabled={busy}>
            {busy && <Loader2 size={15} className="animate-spin" />} Sign in
          </button>
        </div>
      </form>
    </div>
  )
}

function HistoryDialog({ onClose, onLoad, onError }: { onClose: () => void; onLoad: (c: SiteContent) => void; onError: (e: unknown) => void }) {
  const [versions, setVersions] = useState<Version[] | null>(null)
  const [loading, setLoading] = useState<string | null>(null)

  useEffect(() => {
    api
      .history()
      .then((r) => setVersions(r.versions))
      .catch(onError)
  }, [onError])

  const load = async (v: Version) => {
    setLoading(v.id)
    try {
      const { content } = await api.version(v.id)
      onLoad(mergeContent(content))
    } catch (e) {
      onError(e)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Earlier versions" className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="flex max-h-[85svh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <div>
            <h2 className="text-[1.05rem] font-medium">Earlier versions</h2>
            <p className="text-[0.8rem] text-stone">The last 30 publishes. Loading one does not publish it.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className={cn(btn.base, btn.quiet, 'px-2')}>
            <X size={18} />
          </button>
        </div>
        <ul className="min-h-0 flex-1 divide-y divide-ink/10 overflow-y-auto">
          {versions === null ? (
            <li className="flex items-center gap-2 px-5 py-6 text-stone">
              <Loader2 size={16} className="animate-spin" /> Loading…
            </li>
          ) : versions.length === 0 ? (
            <li className="px-5 py-6 text-stone">Nothing has been published yet. The site shows its original wording.</li>
          ) : (
            versions.map((v, i) => (
              <li key={v.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <span className="text-[0.9rem]">
                  {when(v.savedAt)}
                  {i === 0 && <span className="ml-2 rounded-full bg-gold/15 px-2 py-0.5 text-[0.75rem] text-gold-deep">Live now</span>}
                </span>
                <button type="button" className={cn(btn.base, btn.ghost)} onClick={() => load(v)} disabled={loading !== null}>
                  {loading === v.id && <Loader2 size={14} className="animate-spin" />} Load
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}

function ToastView({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  if (!toast) return null
  return (
    <div
      role={toast.tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'fixed bottom-5 left-1/2 z-[60] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-xl px-4 py-3 text-[0.9rem] shadow-lg',
        toast.tone === 'error' ? 'bg-[#a8452f] text-white' : 'bg-ink text-paper',
      )}
    >
      {toast.message}
      <button type="button" onClick={onClose} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
        <X size={16} />
      </button>
    </div>
  )
}
