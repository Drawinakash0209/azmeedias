import { createContext, useContext, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Copy, ImagePlus, Loader2, Plus, Trash2, Upload, X } from 'lucide-react'
import { libraryImages, type SiteContent } from '../content/defaults'
import { imageSrc } from '../lib/images'
import type { Field } from './schema'
import type { StoredImage } from './api'
import { cn } from '../lib/cn'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Obj = Record<string, any>

/* ───────────── shared state from the admin shell ───────────── */

export type AdminCtx = {
  content: SiteContent
  images: StoredImage[] | null
  loadImages: () => void
  upload: (files: FileList | File[]) => Promise<StoredImage[]>
  removeImage: (url: string) => Promise<void>
  notify: (message: string, tone?: 'ok' | 'error') => void
}
export const AdminContext = createContext<AdminCtx>(null as unknown as AdminCtx)
const useAdmin = () => useContext(AdminContext)

export const inputClass =
  'w-full rounded-lg border border-ink/15 bg-white px-3 py-2.5 text-[0.95rem] text-ink outline-none transition-colors placeholder:text-ink/30 hover:border-ink/30 focus:border-gold-deep focus:ring-2 focus:ring-gold/20'
export const btn = {
  base: 'inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-[0.875rem] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
  primary: 'bg-ink text-paper hover:bg-gold-deep',
  ghost: 'border border-ink/15 bg-white text-ink hover:border-ink/40',
  quiet: 'text-stone hover:bg-ink/5 hover:text-ink',
  danger: 'text-[#a8452f] hover:bg-[#a8452f]/10',
}

function Labelled({ label, help, htmlFor, children }: { label: string; help?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-[0.8125rem] font-medium text-ink">
        {label}
      </label>
      {children}
      {help && <p className="text-[0.8rem] leading-snug text-stone">{help}</p>}
    </div>
  )
}

/* ───────────── the form ───────────── */

export function Fields({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (next: Obj) => void }) {
  const set = (key: string, v: unknown) => onChange({ ...value, [key]: v })
  return (
    <div className="grid gap-6">
      {fields
        .filter((f) => !f.when || f.when(value))
        .map((f) => (
          <FieldControl key={f.key} field={f} value={value[f.key]} parent={value} onSet={set} onParent={onChange} />
        ))}
    </div>
  )
}

function FieldControl({
  field: f,
  value,
  parent,
  onSet,
  onParent,
}: {
  field: Field
  value: any
  parent: Obj
  onSet: (key: string, v: unknown) => void
  onParent: (next: Obj) => void
}) {
  const id = useId()
  const { content } = useAdmin()
  const change = (v: unknown) => onSet(f.key, v)

  switch (f.kind) {
    case 'text':
      return (
        <Labelled label={f.label} help={f.help} htmlFor={id}>
          <input id={id} className={inputClass} value={value ?? ''} placeholder={f.placeholder} onChange={(e) => change(e.target.value)} />
        </Labelled>
      )
    case 'textarea':
      return (
        <Labelled label={f.label} help={f.help} htmlFor={id}>
          <textarea id={id} className={cn(inputClass, 'resize-y leading-relaxed')} rows={f.rows ?? 3} value={value ?? ''} onChange={(e) => change(e.target.value)} />
        </Labelled>
      )
    case 'lines':
      return <LinesField id={id} label={f.label} help={f.help} rows={f.rows} value={value ?? []} onChange={change} />
    case 'color':
      return (
        <Labelled label={f.label} help={f.help} htmlFor={id}>
          <div className="flex items-center gap-3">
            <input type="color" value={value || '#000000'} onChange={(e) => change(e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-ink/15 bg-white p-1" aria-label={f.label} />
            <input id={id} className={cn(inputClass, 'max-w-36 font-mono')} value={value ?? ''} onChange={(e) => change(e.target.value)} />
          </div>
        </Labelled>
      )
    case 'toggle':
      return (
        <label className="flex cursor-pointer items-center gap-3 text-[0.9rem]">
          <input type="checkbox" checked={!!value} onChange={(e) => change(e.target.checked)} className="size-4 accent-[var(--color-gold-deep)]" />
          {f.label}
        </label>
      )
    case 'select': {
      const options = typeof f.options === 'function' ? f.options(content) : f.options
      const all = value && !options.includes(value) ? [value, ...options] : options
      return (
        <Labelled label={f.label} help={f.help} htmlFor={id}>
          <div className="relative">
            <select id={id} className={cn(inputClass, 'appearance-none pr-9')} value={value ?? ''} onChange={(e) => change(e.target.value)}>
              {all.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-stone" />
          </div>
        </Labelled>
      )
    }
    case 'image':
      return (
        <ImageField
          label={f.label}
          help={f.help}
          value={value ?? ''}
          position={f.positionKey ? parent[f.positionKey] : undefined}
          onChange={change}
          onPosition={f.positionKey ? (p) => onParent({ ...parent, [f.positionKey!]: p }) : undefined}
        />
      )
    case 'images':
      return <ImagesField label={f.label} help={f.help} value={value ?? []} onChange={change} />
    case 'group':
      return (
        <fieldset className="grid gap-5 rounded-xl border border-ink/10 bg-paper/60 p-4 md:p-5">
          <legend className="px-1 text-[0.8125rem] font-semibold tracking-wide text-ink uppercase">{f.label}</legend>
          <Fields fields={f.fields} value={value ?? {}} onChange={change} />
        </fieldset>
      )
    case 'list':
      return <ListField field={f} value={value ?? []} onChange={change} />
  }
}

/** One string per line. Blank lines are dropped when the field loses focus. */
function LinesField({ id, label, help, rows = 2, value, onChange }: { id: string; label: string; help?: string; rows?: number; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <Labelled label={label} help={help} htmlFor={id}>
      <textarea
        id={id}
        className={cn(inputClass, 'resize-y leading-relaxed')}
        rows={Math.max(rows, value.length)}
        value={value.join('\n')}
        onChange={(e) => onChange(e.target.value.split('\n'))}
        onBlur={() => onChange(value.map((l) => l.trim()).filter(Boolean))}
      />
    </Labelled>
  )
}

/* ───────────── lists ───────────── */

function ListField({ field, value, onChange }: { field: Extract<Field, { kind: 'list' }>; value: Obj[]; onChange: (v: Obj[]) => void }) {
  const [open, setOpen] = useState<number | null>(null)
  const min = field.min ?? 0

  const update = (i: number, item: Obj) => onChange(value.map((v, j) => (j === i ? item : v)))
  const move = (i: number, d: -1 | 1) => {
    const j = i + d
    if (j < 0 || j >= value.length) return
    const next = [...value]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
    setOpen(open === i ? j : open === j ? i : open)
  }
  const remove = (i: number) => {
    if (!confirm(`Remove “${field.itemTitle(value[i], i)}”?`)) return
    onChange(value.filter((_, j) => j !== i))
    setOpen(null)
  }
  const duplicate = (i: number) => {
    onChange([...value.slice(0, i + 1), structuredClone(value[i]), ...value.slice(i + 1)])
    setOpen(i + 1)
  }
  const add = () => {
    onChange([...value, field.blank()])
    setOpen(value.length)
  }

  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[0.8125rem] font-semibold tracking-wide text-ink uppercase">
          {field.label} <span className="font-normal text-stone">({value.length})</span>
        </p>
      </div>
      {field.help && <p className="-mt-1 text-[0.8rem] text-stone">{field.help}</p>}
      <ul className="grid gap-2">
        {value.map((item, i) => {
          const isOpen = open === i
          const thumb = item.image ?? item.poster ?? item.video?.poster
          return (
            <li key={i} className={cn('overflow-hidden rounded-xl border bg-white transition-colors', isOpen ? 'border-ink/25 shadow-sm' : 'border-ink/10')}>
              <div className="flex items-center gap-1 pr-2">
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left" aria-expanded={isOpen}>
                  <span className="w-6 shrink-0 text-[0.75rem] text-stone tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  {thumb && <img src={imageSrc(thumb)} alt="" className="size-9 shrink-0 rounded-md bg-sand object-cover" />}
                  <span className="truncate text-[0.925rem]">{field.itemTitle(item, i)}</span>
                  <ChevronDown size={16} className={cn('ml-auto shrink-0 text-stone transition-transform', isOpen && 'rotate-180')} />
                </button>
                <IconButton label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                  <ArrowUp size={15} />
                </IconButton>
                <IconButton label="Move down" onClick={() => move(i, 1)} disabled={i === value.length - 1}>
                  <ArrowDown size={15} />
                </IconButton>
                <IconButton label="Duplicate" onClick={() => duplicate(i)}>
                  <Copy size={15} />
                </IconButton>
                <IconButton label="Remove" onClick={() => remove(i)} disabled={value.length <= min} danger>
                  <Trash2 size={15} />
                </IconButton>
              </div>
              {isOpen && (
                <div className="border-t border-ink/10 bg-paper/40 p-4 md:p-5">
                  <Fields fields={field.fields} value={item} onChange={(v) => update(i, v)} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <button type="button" onClick={add} className={cn(btn.base, btn.ghost, 'justify-self-start border-dashed')}>
        <Plus size={15} /> Add
      </button>
    </div>
  )
}

function IconButton({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn('flex size-8 shrink-0 items-center justify-center rounded-md transition-colors disabled:opacity-25', danger ? btn.danger : btn.quiet)}
    >
      {children}
    </button>
  )
}

/* ───────────── images ───────────── */

const parsePosition = (p?: string) => {
  const m = p?.match(/(-?[\d.]+)%\s+(-?[\d.]+)%/)
  return m ? { x: +m[1], y: +m[2] } : { x: 50, y: 50 }
}

function ImageField({
  label,
  help,
  value,
  position,
  onChange,
  onPosition,
}: {
  label: string
  help?: string
  value: string
  position?: string
  onChange: (v: string) => void
  onPosition?: (p: string) => void
}) {
  const [picking, setPicking] = useState(false)
  const focus = parsePosition(position)

  const setFocus = (e: MouseEvent<HTMLDivElement>) => {
    if (!onPosition) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - r.left) / r.width) * 100)
    const y = Math.round(((e.clientY - r.top) / r.height) * 100)
    onPosition(`${x}% ${y}%`)
  }

  return (
    <div className="grid gap-1.5">
      <p className="text-[0.8125rem] font-medium text-ink">{label}</p>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          onClick={setFocus}
          className={cn('relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg border border-ink/10 bg-sand sm:w-56', onPosition && value && 'cursor-crosshair')}
          title={onPosition ? 'Click the part of the photo that must always stay visible' : undefined}
        >
          {value ? (
            <img src={imageSrc(value)} alt="" className="size-full object-cover" style={{ objectPosition: `${focus.x}% ${focus.y}%` }} />
          ) : (
            <span className="flex size-full items-center justify-center text-[0.8rem] text-stone">No image</span>
          )}
          {onPosition && value && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
              style={{ left: `${focus.x}%`, top: `${focus.y}%` }}
            />
          )}
        </div>
        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={cn(btn.base, btn.ghost)} onClick={() => setPicking(true)}>
              <ImagePlus size={15} /> Change image
            </button>
            {value && (
              <button type="button" className={cn(btn.base, btn.quiet)} onClick={() => onChange('')}>
                Remove
              </button>
            )}
          </div>
          {onPosition && value && <p className="max-w-56 text-[0.8rem] leading-snug text-stone">Click the photo to choose the part that must always stay in view when it is cropped.</p>}
          {help && <p className="max-w-64 text-[0.8rem] leading-snug text-stone">{help}</p>}
        </div>
      </div>
      {picking && (
        <ImagePicker
          current={value}
          onClose={() => setPicking(false)}
          onPick={(v) => {
            onChange(v)
            setPicking(false)
          }}
        />
      )}
    </div>
  )
}

function ImagesField({ label, help, value, onChange }: { label: string; help?: string; value: string[]; onChange: (v: string[]) => void }) {
  const [picking, setPicking] = useState(false)
  const move = (i: number, d: -1 | 1) => {
    const j = i + d
    if (j < 0 || j >= value.length) return
    const next = [...value]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div className="grid gap-2">
      <p className="text-[0.8125rem] font-medium text-ink">{label}</p>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {value.map((img, i) => (
          <li key={`${img}-${i}`} className="group relative aspect-[3/4] overflow-hidden rounded-lg bg-sand">
            <img src={imageSrc(img)} alt="" className="size-full object-cover" />
            <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
              <span className="flex gap-1">
                <MiniButton label="Move left" onClick={() => move(i, -1)}>
                  <ArrowUp size={13} className="-rotate-90" />
                </MiniButton>
                <MiniButton label="Move right" onClick={() => move(i, 1)}>
                  <ArrowDown size={13} className="-rotate-90" />
                </MiniButton>
              </span>
              <MiniButton label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))}>
                <X size={13} />
              </MiniButton>
            </div>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => setPicking(true)} className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-ink/25 text-[0.8rem] text-stone hover:border-ink/50 hover:text-ink">
            <Plus size={18} /> Add
          </button>
        </li>
      </ul>
      {help && <p className="text-[0.8rem] text-stone">{help}</p>}
      {picking && (
        <ImagePicker
          onClose={() => setPicking(false)}
          onPick={(v) => {
            onChange([...value, v])
            setPicking(false)
          }}
        />
      )}
    </div>
  )
}

function MiniButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} onClick={onClick} className="flex size-6 items-center justify-center rounded-md bg-white/90 text-ink shadow-sm hover:bg-white">
      {children}
    </button>
  )
}

/** Library of uploaded and built-in photographs, with upload. */
function ImagePicker({ current, onPick, onClose }: { current?: string; onPick: (v: string) => void; onClose: () => void }) {
  const { images, loadImages, upload, removeImage, notify } = useAdmin()
  const [tab, setTab] = useState<'uploads' | 'library'>('uploads')
  const [busy, setBusy] = useState(false)
  const [link, setLink] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!images) loadImages()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [images, loadImages, onClose])

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    try {
      const done = await upload(files)
      setTab('uploads')
      if (done.length === 1) onPick(done[0].url)
    } finally {
      setBusy(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const del = async (img: StoredImage) => {
    if (!confirm('Delete this image permanently? Anywhere it is still used on the site will show an empty space.')) return
    try {
      await removeImage(img.url)
    } catch (e) {
      notify((e as Error).message, 'error')
    }
  }

  const tile = (src: string, key: string, onDelete?: () => void) => (
    <li key={key} className="group relative">
      <button
        type="button"
        onClick={() => onPick(src)}
        className={cn('block aspect-square w-full overflow-hidden rounded-lg bg-sand ring-offset-2 transition hover:ring-2 hover:ring-gold', current === src && 'ring-2 ring-ink')}
      >
        <img src={imageSrc(src)} alt="" loading="lazy" className="size-full object-cover" />
      </button>
      {onDelete && (
        <button type="button" title="Delete image" aria-label="Delete image" onClick={onDelete} className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-md bg-white/90 text-[#a8452f] opacity-100 shadow-sm md:opacity-0 md:group-hover:opacity-100">
          <Trash2 size={14} />
        </button>
      )}
    </li>
  )

  return (
    <div role="dialog" aria-modal="true" aria-label="Choose an image" className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div className="flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-5 py-4">
          <h2 className="text-[1.05rem] font-medium">Choose an image</h2>
          <button type="button" onClick={onClose} aria-label="Close" className={cn(btn.base, btn.quiet, 'px-2')}>
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
          <div role="tablist" className="flex gap-1 rounded-lg bg-ink/5 p-1">
            {(
              [
                ['uploads', 'Your uploads'],
                ['library', 'Built-in photos'],
              ] as const
            ).map(([id, text]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn('rounded-md px-3 py-1.5 text-[0.85rem]', tab === id ? 'bg-white shadow-sm' : 'text-stone hover:text-ink')}>
                {text}
              </button>
            ))}
          </div>
          <button type="button" className={cn(btn.base, btn.primary)} onClick={() => fileInput.current?.click()} disabled={busy}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
            {busy ? 'Uploading…' : 'Upload from computer'}
          </button>
          <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
        </div>

        <div
          className="min-h-0 flex-1 overflow-y-auto p-5"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            onFiles(e.dataTransfer.files)
          }}
        >
          {tab === 'uploads' ? (
            images === null ? (
              <p className="flex items-center gap-2 text-stone">
                <Loader2 size={16} className="animate-spin" /> Loading…
              </p>
            ) : images.length === 0 ? (
              <div className="rounded-xl border border-dashed border-ink/20 px-6 py-14 text-center text-stone">
                <p>No uploads yet.</p>
                <p className="mt-1 text-[0.85rem]">Click “Upload from computer” or drop photos here. They are resized automatically.</p>
              </div>
            ) : (
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">{images.map((img) => tile(img.url, img.url, () => del(img)))}</ul>
            )
          ) : (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">{libraryImages.map((name) => tile(name, name))}</ul>
          )}
        </div>

        <form
          className="flex gap-2 border-t border-ink/10 px-5 py-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (/^https:\/\//i.test(link.trim())) onPick(link.trim())
            else notify('Please paste a link that starts with https://', 'error')
          }}
        >
          <input className={inputClass} placeholder="Or paste an image link (https://…)" value={link} onChange={(e) => setLink(e.target.value)} />
          <button type="submit" className={cn(btn.base, btn.ghost, 'shrink-0')} disabled={!link.trim()}>
            Use link
          </button>
        </form>
      </div>
    </div>
  )
}
