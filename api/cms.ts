/**
 * The CMS backend: one Vercel function, called as /api/cms?action=…
 *
 *   content   GET    published content (public, briefly cached at the edge)
 *   login     POST   { username, password } → session cookie
 *   logout    POST
 *   session   GET    is the visitor signed in?
 *   draft     GET    published content, uncached                      (signed in)
 *   save      PUT    { content } → publishes it                       (signed in)
 *   history   GET    earlier saves                                    (signed in)
 *   version   GET    &id=… one earlier save                           (signed in)
 *   images    GET    uploaded images                                  (signed in)
 *   upload    POST   raw image bytes, &name=… → { url }               (signed in)
 *   delete    POST   { url } removes an uploaded image                (signed in)
 *
 * Storage: Vercel Blob when BLOB_READ_WRITE_TOKEN is set (production), otherwise the local
 * .cms/ folder (development). Each save is a new file, so the last 30 saves double as history.
 *
 * Environment: ADMIN_PASSWORD (required), ADMIN_USERNAME (default "admin"),
 * SESSION_SECRET (optional; changing it, or the password, signs everyone out).
 *
 * The Vite dev server runs this same file (see vite.config.ts), so it is kept self-contained.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { del, list, put } from '@vercel/blob'

const COOKIE = 'azm_admin'
const SESSION_DAYS = 7
const KEEP_VERSIONS = 30
const MAX_CONTENT_BYTES = 1_000_000
const MAX_IMAGE_BYTES = 4_000_000 // Vercel limits a function request body to 4.5 MB
const IMAGE_TYPES: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/avif': 'avif',
}

/* ───────────────────────── storage ───────────────────────── */

type Version = { id: string; savedAt: string; size: number }
type StoredImage = { url: string; name: string; uploadedAt: string; size: number }

interface Store {
  latest(): Promise<unknown | null>
  save(content: unknown): Promise<Version>
  history(): Promise<Version[]>
  version(id: string): Promise<unknown | null>
  images(): Promise<StoredImage[]>
  upload(name: string, bytes: Buffer, type: string): Promise<StoredImage>
  remove(url: string): Promise<void>
}

/** Sortable, unique file name for a save: 2026-11-30T10-15-00-000Z-ab12cd */
const versionId = () => `${new Date().toISOString().replace(/[:.]/g, '-')}-${randomBytes(3).toString('hex')}`
const versionDate = (id: string) =>
  id.replace(/^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z.*$/, '$1T$2:$3:$4.$5Z')
const safeId = (id: string) => /^[\w-]{10,80}$/.test(id)

function slug(name: string) {
  const base = name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return (base || 'image').slice(0, 60)
}

const blobStore: Store = {
  async latest() {
    const versions = await this.history()
    return versions[0] ? this.version(versions[0].id) : null
  },
  async save(content) {
    const id = versionId()
    const body = JSON.stringify(content)
    await put(`cms/content/${id}.json`, body, {
      access: 'public',
      addRandomSuffix: false,
      contentType: 'application/json',
      cacheControlMaxAge: 60 * 60 * 24 * 365, // every save is a new file, so it can be cached forever
    })
    // Trim old saves.
    const { blobs } = await list({ prefix: 'cms/content/', limit: 1000 })
    const old = blobs.sort((a, b) => b.pathname.localeCompare(a.pathname)).slice(KEEP_VERSIONS)
    if (old.length) await del(old.map((b) => b.url))
    return { id, savedAt: versionDate(id), size: body.length }
  },
  async history() {
    const { blobs } = await list({ prefix: 'cms/content/', limit: 1000 })
    return blobs
      .map((b) => {
        const id = b.pathname.slice('cms/content/'.length).replace(/\.json$/, '')
        return { id, savedAt: versionDate(id), size: b.size, url: b.url }
      })
      .sort((a, b) => b.id.localeCompare(a.id))
      .map(({ id, savedAt, size }) => ({ id, savedAt, size }))
  },
  async version(id) {
    if (!safeId(id)) return null
    const { blobs } = await list({ prefix: `cms/content/${id}.json`, limit: 1 })
    if (!blobs[0]) return null
    const res = await fetch(blobs[0].url, { cache: 'no-store' })
    return res.ok ? res.json() : null
  },
  async images() {
    const out: StoredImage[] = []
    let cursor: string | undefined
    do {
      const page = await list({ prefix: 'cms/images/', limit: 1000, cursor })
      for (const b of page.blobs)
        out.push({ url: b.url, name: b.pathname.split('/').pop()!, uploadedAt: b.uploadedAt.toISOString(), size: b.size })
      cursor = page.hasMore ? page.cursor : undefined
    } while (cursor)
    return out.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
  },
  async upload(name, bytes, type) {
    const blob = await put(`cms/images/${slug(name)}.${IMAGE_TYPES[type]}`, bytes, {
      access: 'public',
      addRandomSuffix: true,
      contentType: type,
    })
    return { url: blob.url, name: blob.pathname.split('/').pop()!, uploadedAt: new Date().toISOString(), size: bytes.length }
  },
  async remove(url) {
    // Only files this CMS uploaded.
    if (!/^https:\/\/[\w.-]+\.blob\.vercel-storage\.com\/cms\/images\//.test(url)) throw new HttpError(400, 'Not an uploaded image.')
    await del(url)
  },
}

/** Development: the same operations on the local .cms/ folder. Images are served at /cms-uploads/. */
const DIR = path.resolve(process.cwd(), '.cms')
const fileStore: Store = {
  async latest() {
    const versions = await this.history()
    return versions[0] ? this.version(versions[0].id) : null
  },
  async save(content) {
    const id = versionId()
    const body = JSON.stringify(content, null, 2)
    await mkdir(path.join(DIR, 'content'), { recursive: true })
    await writeFile(path.join(DIR, 'content', `${id}.json`), body)
    const old = (await this.history()).slice(KEEP_VERSIONS)
    for (const v of old) await rm(path.join(DIR, 'content', `${v.id}.json`), { force: true })
    return { id, savedAt: versionDate(id), size: body.length }
  },
  async history() {
    const files = await readdir(path.join(DIR, 'content')).catch(() => [] as string[])
    const versions = await Promise.all(
      files
        .filter((f) => f.endsWith('.json'))
        .map(async (f) => {
          const id = f.replace(/\.json$/, '')
          return { id, savedAt: versionDate(id), size: (await stat(path.join(DIR, 'content', f))).size }
        }),
    )
    return versions.sort((a, b) => b.id.localeCompare(a.id))
  },
  async version(id) {
    if (!safeId(id)) return null
    try {
      return JSON.parse(await readFile(path.join(DIR, 'content', `${id}.json`), 'utf8'))
    } catch {
      return null
    }
  },
  async images() {
    const dir = path.join(DIR, 'uploads')
    const files = await readdir(dir).catch(() => [] as string[])
    const out = await Promise.all(
      files.map(async (name) => {
        const s = await stat(path.join(dir, name))
        return { url: `/cms-uploads/${name}`, name, uploadedAt: s.mtime.toISOString(), size: s.size }
      }),
    )
    return out.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
  },
  async upload(name, bytes, type) {
    const file = `${slug(name)}-${randomBytes(4).toString('hex')}.${IMAGE_TYPES[type]}`
    await mkdir(path.join(DIR, 'uploads'), { recursive: true })
    await writeFile(path.join(DIR, 'uploads', file), bytes)
    return { url: `/cms-uploads/${file}`, name: file, uploadedAt: new Date().toISOString(), size: bytes.length }
  },
  async remove(url) {
    const m = url.match(/^\/cms-uploads\/([\w.-]+)$/)
    if (!m) throw new HttpError(400, 'Not an uploaded image.')
    await rm(path.join(DIR, 'uploads', m[1]), { force: true })
  },
}

function store(): Store {
  if (process.env.BLOB_READ_WRITE_TOKEN) return blobStore
  if (process.env.VERCEL) throw new HttpError(503, 'Storage is not set up. Connect a Vercel Blob store to this project.')
  return fileStore
}

/* ───────────────────────── sessions ───────────────────────── */

class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

function secret() {
  const password = process.env.ADMIN_PASSWORD
  if (!password) throw new HttpError(503, 'The admin is not set up. Set ADMIN_PASSWORD in the environment.')
  // Derived from the password unless set, so changing the password signs everyone out.
  return createHash('sha256').update(`${process.env.SESSION_SECRET ?? ''}|${password}|azmeedia-cms`).digest()
}

const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url')

function sameText(a: string, b: string) {
  const x = createHash('sha256').update(a).digest()
  const y = createHash('sha256').update(b).digest()
  return timingSafeEqual(x, y)
}

function makeToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_DAYS * 864e5 })).toString('base64url')
  return `${payload}.${sign(payload)}`
}

function validToken(token: string | undefined) {
  if (!token) return false
  const [payload, mac] = token.split('.')
  if (!payload || !mac || !sameText(mac, sign(payload))) return false
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now()
  } catch {
    return false
  }
}

function cookieOf(req: Request, name: string) {
  for (const part of (req.headers.get('cookie') ?? '').split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return decodeURIComponent(v.join('='))
  }
}

function sessionCookie(req: Request, token: string, maxAge: number) {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : ''
  return `${COOKIE}=${token}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`
}

function requireAdmin(req: Request) {
  if (!validToken(cookieOf(req, COOKIE))) throw new HttpError(401, 'Please sign in again.')
  // Writes must come from the admin page: a custom header cannot be sent cross-site without CORS.
  if (req.method !== 'GET' && req.headers.get('x-cms') !== '1') throw new HttpError(403, 'Request refused.')
}

/* ───────────────────────── routes ───────────────────────── */

const json = (data: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(data), {
    ...init,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...init.headers },
  })

async function readJson(req: Request, limit: number) {
  const text = await req.text()
  if (text.length > limit) throw new HttpError(413, 'That is too large to save.')
  try {
    return JSON.parse(text)
  } catch {
    throw new HttpError(400, 'Invalid request.')
  }
}

async function route(req: Request): Promise<Response> {
  const url = new URL(req.url)
  const action = url.searchParams.get('action')
  const method = req.method

  if (action === 'content' && method === 'GET') {
    const content = await store().latest()
    // Visitors share a copy cached at the edge for 30 seconds, so a save shows up within a minute.
    return json({ content }, { headers: { 'cache-control': 'public, max-age=0, s-maxage=30, stale-while-revalidate=300' } })
  }

  if (action === 'login' && method === 'POST') {
    secret() // fails clearly if ADMIN_PASSWORD is missing
    const { username, password } = (await readJson(req, 10_000)) as { username?: unknown; password?: unknown }
    const ok =
      typeof username === 'string' &&
      typeof password === 'string' &&
      sameText(username.trim().toLowerCase(), (process.env.ADMIN_USERNAME || 'admin').toLowerCase()) &&
      sameText(password, process.env.ADMIN_PASSWORD!)
    if (!ok) {
      await new Promise((r) => setTimeout(r, 800)) // slows down password guessing
      throw new HttpError(401, 'Wrong username or password.')
    }
    return json({ ok: true }, { headers: { 'set-cookie': sessionCookie(req, makeToken(), SESSION_DAYS * 86400) } })
  }

  if (action === 'logout' && method === 'POST') {
    return json({ ok: true }, { headers: { 'set-cookie': sessionCookie(req, '', 0) } })
  }

  if (action === 'session' && method === 'GET') {
    return json({ signedIn: validToken(cookieOf(req, COOKIE)), storage: process.env.BLOB_READ_WRITE_TOKEN ? 'blob' : 'local' })
  }

  requireAdmin(req)

  if (action === 'draft' && method === 'GET') return json({ content: await store().latest() })

  if (action === 'save' && method === 'PUT') {
    const { content } = (await readJson(req, MAX_CONTENT_BYTES)) as { content?: unknown }
    if (!content || typeof content !== 'object' || Array.isArray(content)) throw new HttpError(400, 'Nothing to save.')
    return json({ version: await store().save(content) })
  }

  if (action === 'history' && method === 'GET') return json({ versions: await store().history() })

  if (action === 'version' && method === 'GET') {
    const content = await store().version(url.searchParams.get('id') ?? '')
    if (!content) throw new HttpError(404, 'That version no longer exists.')
    return json({ content })
  }

  if (action === 'images' && method === 'GET') return json({ images: await store().images() })

  if (action === 'upload' && method === 'POST') {
    const type = (req.headers.get('content-type') ?? '').split(';')[0].trim()
    if (!IMAGE_TYPES[type]) throw new HttpError(415, 'Please upload a JPG, PNG, WebP, AVIF or GIF image.')
    const bytes = Buffer.from(await req.arrayBuffer())
    if (!bytes.length) throw new HttpError(400, 'The file is empty.')
    if (bytes.length > MAX_IMAGE_BYTES) throw new HttpError(413, 'That image is too large (4 MB at most).')
    return json({ image: await store().upload(url.searchParams.get('name') ?? 'image', bytes, type) })
  }

  if (action === 'delete' && method === 'POST') {
    const { url: target } = (await readJson(req, 10_000)) as { url?: unknown }
    if (typeof target !== 'string') throw new HttpError(400, 'Invalid request.')
    await store().remove(target)
    return json({ ok: true })
  }

  throw new HttpError(404, 'Not found.')
}

export async function handler(req: Request): Promise<Response> {
  try {
    return await route(req)
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message }, { status: err.status })
    console.error(err)
    return json({ error: 'Something went wrong on the server. Please try again.' }, { status: 500 })
  }
}

export const GET = handler
export const POST = handler
export const PUT = handler
