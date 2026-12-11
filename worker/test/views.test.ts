import { env, reset, runInDurableObject, SELF } from 'cloudflare:test'
import { afterEach, describe, expect, it } from 'vitest'
import worker from '../index'
import type { ViewCounter } from '../view-counter'

// The fixture list (published-slugs.fixture.ts) stands in for the generated one.
const SLUG = 'fixture-post'
const SITE = 'https://portfolio.zerogravity.industries'
const BROWSER = 'Mozilla/5.0 (X11; Linux x86_64; rv:162.0) Gecko/20100101 Firefox/162.0'

let source = 0
/** A POST as the reader sends it, each from a new address unless one is given. */
function view(slug = SLUG, over: Record<string, string | null> = {}, origin = SITE) {
  const headers = new Headers({ 'user-agent': BROWSER, 'sec-fetch-site': 'same-origin', 'cf-connecting-ip': `203.0.113.${++source % 250}` })
  for (const [k, v] of Object.entries(over)) v === null ? headers.delete(k) : headers.set(k, v)
  return SELF.fetch(`${origin}/api/views/${slug}`, { method: 'POST', headers })
}

const stub = () => env.VIEWS.get(env.VIEWS.idFromName('views'))
const stored = () => runInDurableObject(stub(), (o: ViewCounter) => o.counts())
const countOf = async (slug = SLUG) => (await stored())[slug] ?? 0

afterEach(async () => {
  await caches.default.delete(`${SITE}/api/views`)
  // Storage is shared across a file's tests: start each from an empty counter.
  await reset()
})

describe('routing', () => {
  // Whether a page reaches the Worker at all is the asset router's decision,
  // which SELF bypasses: worker/routing.test.ts checks it against a real dev server.
  it('still serves a page if it is ever handed one, and says so', async () => {
    const page = await SELF.fetch(`${SITE}/`)
    expect(page.status).toBe(200)
    expect(await page.text()).toContain('fixture index')
    expect(page.headers.get('x-worker-fallback')).toBe('1')
  })

  it('answers an unknown /api path with its own JSON 404, never the page', async () => {
    for (const path of ['/api', '/api/', '/api/nope', '/api/views/a/b', '/api/views/']) {
      const res = await SELF.fetch(SITE + path)
      expect(res.status, path).toBe(404)
      expect(res.headers.get('content-type'), path).toContain('application/json')
      expect(res.headers.get('cache-control'), path).toBe('no-store')
      expect(await res.json(), path).toEqual({ error: 'not_found' })
    }
  })

  it('answers a wrong method with 405 and Allow', async () => {
    const del = await SELF.fetch(`${SITE}/api/views`, { method: 'DELETE' })
    expect([del.status, del.headers.get('allow'), del.headers.get('cache-control')]).toEqual([405, 'GET', 'no-store'])
    const get = await SELF.fetch(`${SITE}/api/views/${SLUG}`)
    expect([get.status, get.headers.get('allow')]).toEqual([405, 'POST'])
    expect(await countOf()).toBe(0)
  })
})

describe('counting', () => {
  it('counts exactly one per accepted POST', async () => {
    for (let i = 1; i <= 3; i++) {
      const res = await view()
      expect(res.status).toBe(204)
      expect(await countOf()).toBe(i)
    }
  })

  it('refuses a slug that is not published, and writes nothing', async () => {
    for (const slug of ['the-gate-is-the-value-not-the-automation', 'nope', 'api']) {
      const res = await view(slug)
      expect(res.status, slug).toBe(404)
      expect(await res.json(), slug).toEqual({ error: 'not_found' })
    }
    expect(await stored()).toEqual({})
  })

  it('does not count a host that is not the site, a bot, or a request a page did not send', async () => {
    const dropped = [
      view(SLUG, {}, 'https://portfolio.example.workers.dev'),
      view(SLUG, {}, 'http://localhost:8787'),
      view(SLUG, { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }),
      view(SLUG, { 'user-agent': 'curl/8.5.0' }),
      view(SLUG, { 'user-agent': null }),
      view(SLUG, { 'sec-fetch-site': null }),
      view(SLUG, { 'sec-fetch-site': 'cross-site' }),
    ]
    for (const res of await Promise.all(dropped)) expect(res.status).toBe(204)
    expect(await stored()).toEqual({})
  })

  it('with the flag off, hides the count and stores nothing', async () => {
    const off = { ...env, VIEW_COUNT_ENABLED: 'false' }
    const ctx = { waitUntil() {}, passThroughOnException() {} } as unknown as ExecutionContext
    const headers = { 'user-agent': BROWSER, 'sec-fetch-site': 'same-origin' }
    const post = await worker.fetch(new Request(`${SITE}/api/views/${SLUG}`, { method: 'POST', headers }), off, ctx)
    expect(post.status).toBe(204)
    const get = await worker.fetch(new Request(`${SITE}/api/views`), off, ctx)
    expect([get.status, get.headers.get('cache-control')]).toEqual([404, 'no-store'])
    expect(await stored()).toEqual({})
  })
})

describe('per-source limit', () => {
  const from = { 'cf-connecting-ip': '198.51.100.7' }

  it('counts one view per source per post in ten minutes, and still answers 204', async () => {
    expect((await view(SLUG, from)).status).toBe(204)
    expect((await view(SLUG, from)).status).toBe(204)
    expect(await countOf()).toBe(1)
    // Another post from the same source, and the same post from another source, both count.
    await view('other-post', from)
    await view(SLUG)
    expect(await stored()).toEqual({ [SLUG]: 2, 'other-post': 1 })
  })

  it('counts again after ten minutes, and stops at twenty in an hour', async () => {
    const t0 = Date.UTC(2026, 11, 11)
    const minutes = (m: number) => t0 + m * 60_000
    await runInDurableObject(stub(), async (o: ViewCounter) => {
      expect(await o.hit(SLUG, 'a', minutes(0))).toBe(true)
      expect(await o.hit(SLUG, 'a', minutes(9))).toBe(false)
      expect(await o.hit(SLUG, 'a', minutes(10))).toBe(true)
      // Twenty in the hour, across posts: the 21st is refused whatever it is for.
      for (let i = 0; i < 20; i++) expect(await o.hit(`post-${i}`, 'b', minutes(i)), `hit ${i + 1}`).toBe(true)
      expect(await o.hit('post-20', 'b', minutes(20))).toBe(false)
      expect(await o.hit('post-20', 'b', minutes(61))).toBe(true)
    })
  })

  it('keeps nothing about the source in storage', async () => {
    await view(SLUG, from)
    await view(SLUG, from)
    await runInDurableObject(stub(), (_o: ViewCounter, state) => {
      const sql = state.storage.sql
      const tables = sql.exec<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\'").toArray()
      expect(tables.map(t => t.name)).toEqual(['views'])
      expect(sql.exec('SELECT * FROM views').toArray()).toEqual([{ slug: SLUG, n: 1 }])
    })
  })
})

describe('reading', () => {
  it('lists every published post with an integer, and only those', async () => {
    await view()
    await view()
    // A row left by a post that has since been unpublished is not served.
    await runInDurableObject(stub(), (o: ViewCounter) => o.hit('retired-post', 'x'))
    const res = await SELF.fetch(`${SITE}/api/views`)
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('application/json')
    expect(res.headers.get('cache-control')).toBe('public, max-age=60, s-maxage=300')
    expect(await res.json()).toEqual({ [SLUG]: 2, 'other-post': 0 })
    expect(res.headers.get('set-cookie')).toBeNull()
  })

  it('answers 503, not zeros, when the counter cannot be read', async () => {
    const broken = { ...env, VIEWS: { idFromName: () => 'x', get: () => ({ counts: () => Promise.reject(new Error('down')), hit: () => Promise.reject(new Error('down')) }) } } as unknown as Env
    const ctx = { waitUntil() {}, passThroughOnException() {} } as unknown as ExecutionContext
    const get = await worker.fetch(new Request(`${SITE}/api/views`), broken, ctx)
    expect([get.status, get.headers.get('cache-control')]).toEqual([503, 'no-store'])
    expect(await get.json()).toEqual({ error: 'unavailable' })
    const post = await worker.fetch(new Request(`${SITE}/api/views/${SLUG}`, { method: 'POST', headers: { 'user-agent': BROWSER, 'sec-fetch-site': 'same-origin' } }), broken, ctx)
    expect([post.status, post.headers.get('cache-control')]).toEqual([503, 'no-store'])
  })
})
