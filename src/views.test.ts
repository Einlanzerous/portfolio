import { describe, it, expect } from 'vitest'
import { readCounts, viewsLabel } from './views'

const answer = (body: string, status = 200, type = 'application/json; charset=utf-8') =>
  (async () => new Response(body, { status, headers: { 'content-type': type } })) as unknown as typeof fetch
const shown = async (get: typeof fetch, slug = 'a-post', threshold = 25) => viewsLabel(await readCounts(get, 50), slug, threshold)

describe('view count', () => {
  it('shows a good answer at or above the threshold', async () => {
    expect(await shown(answer('{"a-post":1284}'))).toBe('1,284 views')
    expect(await shown(answer('{"a-post":25}'))).toBe('25 views')
    expect(await shown(answer('{"a-post":1}'), 'a-post', 1)).toBe('1 view')
  })

  it('shows nothing below the threshold or for a post the answer does not name', async () => {
    expect(await shown(answer('{"a-post":24}'))).toBeNull()
    expect(await shown(answer('{"a-post":0}'), 'a-post', 0)).toBeNull()
    expect(await shown(answer('{"other":900}'))).toBeNull()
    expect(await shown(answer('{"a-post":900}'), 'toString')).toBeNull()
  })

  it('shows nothing for an error, the page served as a 200, or a body that is not counts', async () => {
    for (const status of [404, 405, 429, 503]) expect(await shown(answer('{"a-post":900}', status)), String(status)).toBeNull()
    expect(await shown(answer('<!doctype html><title>Portfolio</title>', 200, 'text/html; charset=utf-8'))).toBeNull()
    expect(await shown(answer('{"a-post":900}', 200, 'text/html'))).toBeNull()
    for (const body of ['{"a-post":', 'null', '[900]', '"900"', '{"a-post":"900"}', '{"a-post":12.5}', '{"a-post":-3}', '{"a-post":null}', '{"a-post":1e400}'])
      expect(await shown(answer(body)), body).toBeNull()
  })

  it('shows nothing when the request fails or takes too long', async () => {
    expect(await shown((async () => { throw new TypeError('network') }) as unknown as typeof fetch)).toBeNull()
    const never = ((_url: string, init: RequestInit) =>
      new Promise((_, reject) => init.signal!.addEventListener('abort', () => reject(init.signal!.reason)))) as unknown as typeof fetch
    expect(await shown(never)).toBeNull()
  })
})
