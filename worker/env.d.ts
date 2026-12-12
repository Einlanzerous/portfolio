import type { ViewCounter } from './view-counter'

declare global {
  // The bindings wrangler.toml declares.
  interface Env {
    ASSETS: Fetcher
    VIEWS: DurableObjectNamespace<ViewCounter>
    /** "true" counts and serves views; anything else turns both off without a code change. */
    VIEW_COUNT_ENABLED: string
  }
  namespace Cloudflare {
    interface Env extends globalThis.Env {}
  }
}
