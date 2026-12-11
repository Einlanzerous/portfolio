import { resolve } from 'node:path'
import { cloudflareTest } from '@cloudflare/vitest-plugin'
import { defineConfig } from 'vitest/config'

const at = (p: string) => resolve(import.meta.dirname, p)

// The Worker's tests run in workerd (miniflare) with wrangler.toml's own
// bindings, so run_worker_first, the Durable Object and its migration are the
// ones that deploy. Two things are swapped: the published-slug list for a
// fixture (no post is published yet, and a test should not depend on which
// are), and dist/ for a two-file assets folder so this runs without a build.
export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: './wrangler.toml' },
      miniflare: { assets: { directory: at('./worker/test/assets') } },
    }),
  ],
  resolve: { alias: [{ find: /^\.\/published-slugs\.generated$/, replacement: at('./worker/test/published-slugs.fixture.ts') }] },
  test: { include: ['worker/test/**/*.test.ts'] },
})
