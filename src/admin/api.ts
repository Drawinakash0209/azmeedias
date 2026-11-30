import { CMS_API } from '../content/context'

export type Version = { id: string; savedAt: string; size: number }
export type StoredImage = { url: string; name: string; uploadedAt: string; size: number }

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

async function call<T>(action: string, init: RequestInit & { query?: Record<string, string> } = {}): Promise<T> {
  const { query, headers, ...rest } = init
  const qs = new URLSearchParams({ action, ...query })
  let res: Response
  try {
    res = await fetch(`${CMS_API}?${qs}`, {
      credentials: 'same-origin',
      cache: 'no-store',
      ...rest,
      // The server refuses writes without this header (protects against cross-site requests).
      headers: { 'x-cms': '1', ...headers },
    })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your internet connection.')
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new ApiError(res.status, data.error ?? `The server answered ${res.status}.`)
  return data
}

const jsonBody = (body: unknown): RequestInit => ({
  body: JSON.stringify(body),
  headers: { 'content-type': 'application/json' },
})

export const api = {
  session: () => call<{ signedIn: boolean; storage: 'blob' | 'local' }>('session'),
  login: (username: string, password: string) => call('login', { method: 'POST', ...jsonBody({ username, password }) }),
  logout: () => call('logout', { method: 'POST' }),
  draft: () => call<{ content: unknown }>('draft'),
  save: (content: unknown) => call<{ version: Version }>('save', { method: 'PUT', ...jsonBody({ content }) }),
  history: () => call<{ versions: Version[] }>('history'),
  version: (id: string) => call<{ content: unknown }>('version', { query: { id } }),
  images: () => call<{ images: StoredImage[] }>('images'),
  remove: (url: string) => call('delete', { method: 'POST', ...jsonBody({ url }) }),
  upload: (file: Blob, name: string) =>
    call<{ image: StoredImage }>('upload', {
      method: 'POST',
      query: { name },
      body: file,
      headers: { 'content-type': file.type },
    }),
}

/**
 * Shrinks a photo before upload: at most 2000 px on the long side, saved as WebP (JPEG where the
 * browser cannot write WebP). Phone photos of 5–10 MB come out at a few hundred KB.
 * GIFs are uploaded as they are, so animation is kept.
 */
export async function prepareImage(file: File): Promise<Blob> {
  if (file.type === 'image/gif') return file
  const MAX = 2000
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('That file could not be read as an image.')
  })
  const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.86))
  const webp = await encode('image/webp')
  if (webp && webp.type === 'image/webp') return webp
  const jpeg = await encode('image/jpeg')
  if (!jpeg) throw new Error('That image could not be prepared for upload.')
  return jpeg
}
