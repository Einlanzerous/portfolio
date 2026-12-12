import { site } from '../src/site'
import { PUBLISHED } from './published-slugs.generated'
import { ViewCounter } from './view-counter'

export { ViewCounter }

// The one piece of this site that runs: a count of how often each published
// post was opened (FOLIO-51). wrangler.toml sends only /api/* here; every
// other path is a static asset served without invoking this Worker.
//
//   POST /api/views/<slug>   count one view, 204 whether or not it counted
//   GET  /api/views          { "<slug>": n } for every published post
//
// Nothing under /api/ is ever handed to the assets binding: an unknown path
// there would come back as index.html with a 200 (the SPA fallback).

const published: ReadonlySet<string> = new Set(PUBLISHED)

// Only the site's own hostnames count: not workers.dev, not a preview, not localhost.
const HOSTS = new Set([site.portfolioOrigin, site.dispatchesOrigin].flatMap(o => (o ? [new URL(o).host] : [])))

// Hygiene, not security: each of these is the client's to set. It keeps
// crawlers and link previews out of the number; view-counter.ts limits the rest.
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|go-http|facebookexternalhit|embedly/i

const TTL = 300

const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  })
const notFound = () => json({ error: 'not_found' }, 404)
const wrongMethod = (allow: string) => json({ error: 'method_not_allowed' }, 405, { allow })
const noContent = () => new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } })

const counter = (env: Env) => env.VIEWS.get(env.VIEWS.idFromName('views'))

/** Why a POST is not counted, or null when it is. The word is all that is logged. */
function rejection(request: Request, env: Env): string | null {
  if (env.VIEW_COUNT_ENABLED !== 'true') return 'flag_off'
  if (!HOSTS.has(new URL(request.url).host)) return 'host'
  const ua = request.headers.get('user-agent') ?? ''
  if (!ua || BOT.test(ua)) return 'bot'
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return 'header'
  return null
}

async function countView(request: Request, env: Env, slug: string): Promise<Response> {
  if (!published.has(slug)) {
    console.log('view rejected: unknown_slug')
    return notFound()
  }
  const why = rejection(request, env)
  if (why) {
    console.log(`view rejected: ${why}`)
    return noContent()
  }
  try {
    // Over the limit answers the same 204: nothing tells a script it was refused.
    const counted = await counter(env).hit(slug, request.headers.get('cf-connecting-ip') ?? '')
    console.log(counted ? 'view counted' : 'view rejected: rate_limit')
    return noContent()
  } catch {
    return json({ error: 'unavailable' }, 503)
  }
}

async function readViews(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (env.VIEW_COUNT_ENABLED !== 'true') return notFound()
  // One entry per hostname, whatever query string was sent.
  const key = new Request(new URL('/api/views', request.url), { method: 'GET' })
  const hit = await caches.default.match(key)
  if (hit) return hit
  let stored: Record<string, number>
  try {
    stored = await counter(env).counts()
  } catch {
    // Never a 200 with zeros: the page hides the count on anything but a good answer.
    return json({ error: 'unavailable' }, 503)
  }
  const body: Record<string, number> = {}
  for (const slug of PUBLISHED) body[slug] = stored[slug] ?? 0
  const res = json(body, 200, { 'cache-control': `public, max-age=60, s-maxage=${TTL}` })
  ctx.waitUntil(caches.default.put(key, res.clone()))
  return res
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const { pathname } = new URL(request.url)
    // Not reached while run_worker_first lists only /api/*. If that ever
    // widens by mistake the site still serves, and the header says it happened
    // (worker/routing.test.ts fails on it).
    if (pathname !== '/api' && !pathname.startsWith('/api/')) {
      const res = await env.ASSETS.fetch(request)
      const headers = new Headers(res.headers)
      headers.set('x-worker-fallback', '1')
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers })
    }

    if (pathname === '/api/views') return request.method === 'GET' ? readViews(request, env, ctx) : wrongMethod('GET')
    const slug = /^\/api\/views\/([^/]+)$/.exec(pathname)?.[1]
    if (slug) return request.method === 'POST' ? countView(request, env, slug) : wrongMethod('POST')
    return notFound()
  },
} satisfies ExportedHandler<Env>
