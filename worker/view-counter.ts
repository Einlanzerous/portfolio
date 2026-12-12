import { DurableObject } from 'cloudflare:workers'

// One instance holds every post's count, so increments are serialised.
// Storage is one row per post: slug and integer, nothing about who read it.

const PER_SLUG_MS = 10 * 60_000
const WINDOW_MS = 60 * 60_000
const PER_WINDOW = 20
// A bound on memory, not a limit anyone should reach: past it the oldest sources are forgotten.
const MAX_SOURCES = 5000

type Hit = { t: number; slug: string }

export class ViewCounter extends DurableObject<Env> {
  // Who counted recently, to slow down a script. Held in memory only: it is
  // never written to storage and is gone when the object is evicted. The key
  // is a hash salted with a value that exists only in this instance.
  private recent = new Map<string, Hit[]>()
  private salt = crypto.randomUUID()

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS views (slug TEXT PRIMARY KEY, n INTEGER NOT NULL)')
  }

  /** Counts one view of `slug` unless this source is over its limit. True when it counted. */
  async hit(slug: string, source: string, now = Date.now()): Promise<boolean> {
    const key = await this.keyOf(source)
    const hits = (this.recent.get(key) ?? []).filter(h => now - h.t < WINDOW_MS)
    const allowed = hits.length < PER_WINDOW && !hits.some(h => h.slug === slug && now - h.t < PER_SLUG_MS)
    if (allowed) hits.push({ t: now, slug })
    // Re-inserting moves the source to the end, so the front of the map is the longest idle.
    this.recent.delete(key)
    if (hits.length) this.recent.set(key, hits)
    this.forget(now)
    if (!allowed) return false
    this.ctx.storage.sql.exec('INSERT INTO views (slug, n) VALUES (?, 1) ON CONFLICT (slug) DO UPDATE SET n = n + 1', slug)
    return true
  }

  counts(): Record<string, number> {
    const out: Record<string, number> = {}
    for (const row of this.ctx.storage.sql.exec<{ slug: string; n: number }>('SELECT slug, n FROM views')) out[row.slug] = row.n
    return out
  }

  private async keyOf(source: string): Promise<string> {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${this.salt}:${source}`))
    return btoa(String.fromCharCode(...new Uint8Array(digest)))
  }

  private forget(now: number) {
    for (const [key, hits] of this.recent) {
      const last = hits[hits.length - 1]
      if (this.recent.size <= MAX_SOURCES && last && now - last.t < WINDOW_MS) break
      this.recent.delete(key)
    }
  }
}
