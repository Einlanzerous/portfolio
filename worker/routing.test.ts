import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
import { unstable_startWorker } from 'wrangler'

// Runs in Node, against wrangler's own dev server reading the real
// wrangler.toml, because only there does the asset router decide who answers.
// The Worker marks anything it serves from the assets with x-worker-fallback,
// so a page without that header was served without running code.
const ROOT = resolve(import.meta.dirname, '..')
let worker: Awaited<ReturnType<typeof unstable_startWorker>>

beforeAll(async () => {
  worker = await unstable_startWorker({
    config: resolve(ROOT, 'wrangler.toml'),
    // dist/ may not be built yet; the two fixture files are all this needs.
    assets: resolve(ROOT, 'worker/test/assets'),
    dev: { server: { port: 0 }, inspector: false, logLevel: 'error' },
  })
}, 30_000)
afterAll(() => worker?.dispose())

describe('run_worker_first', () => {
  it('serves pages and screens from the assets without invoking the Worker', async () => {
    for (const [path, text] of [['/', 'fixture index'], ['/systems/fixture/screen.html', 'fixture screen'], ['/dispatches/some-post', 'fixture index']] as const) {
      const res = await worker.fetch(`http://example.com${path}`, { headers: { 'sec-fetch-mode': 'navigate' } })
      expect(res.status, path).toBe(200)
      expect(await res.text(), path).toContain(text)
      expect(res.headers.get('x-worker-fallback'), path).toBeNull()
    }
  })

  it('hands /api/* to the Worker', async () => {
    const res = await worker.fetch('http://example.com/api/nope')
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: 'not_found' })
  })
})
