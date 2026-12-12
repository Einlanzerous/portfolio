import { site } from './site'

// Reading the posts' view counts (FOLIO-51). The number is drawn only when
// the Worker gave a good answer; anything else leaves the page as it is
// without one. There is never a "0 views" and never an error on the page.

export type Counts = Record<string, number>

/** GET /api/views. An empty object on anything but a 200 carrying JSON integers. */
export async function readCounts(get: typeof fetch = fetch, timeoutMs = 2000): Promise<Counts> {
  try {
    const res = await get('/api/views', { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(timeoutMs) })
    // A static host with no Worker answers this path with the page itself, as a 200.
    if (res.status !== 200 || !(res.headers.get('content-type') ?? '').includes('application/json')) return {}
    const body: unknown = await res.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) return {}
    const out: Counts = {}
    for (const [slug, n] of Object.entries(body)) if (Number.isSafeInteger(n) && n >= 0) out[slug] = n
    return out
  } catch {
    return {}
  }
}

const number = new Intl.NumberFormat('en-US')

/** "1,284 views" once a post has enough of them to mean something, else null. */
export function viewsLabel(counts: Counts, slug: string, threshold: number = site.viewsThreshold): string | null {
  const n = Object.hasOwn(counts, slug) ? counts[slug] : undefined
  // Zero is never drawn, whatever the threshold.
  if (n === undefined || n < Math.max(1, threshold)) return null
  return `${number.format(n)} ${n === 1 ? 'view' : 'views'}`
}
