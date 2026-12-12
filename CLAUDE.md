# CLAUDE.md — Portfolio

Ashley Dodson's public systems portfolio for Zero Gravity Industries. One
page: a hero that rotates through the selected system's feature screens, a
dossier per system (features, Archify architecture map, language / surfaces /
design), and a rail of every system. Static Vue 3 bundle on Cloudflare
Workers, plus one small Worker that counts post views (`/api/*` only).

Tracked in Switchyard under **FOLIO**. Design of record is the Claude Design
project `07b64762-9ffa-481c-9ffe-1a47da51d9e5` (`Portfolio.dc.html`, with
`support.js` and `systems/sys-screen.js`), readable with the built-in
`DesignSync` tool — `get_file` with that `projectId`; `list_projects` will
not list it (it is not a design-system project) and that is not a lapsed
login.

## Layout

- `src/data/systems.ts` — **the one source of content.** Typed port of the
  design's `P` array; order = rail order; `h` is the OKLCH hue. The
  `portfolio-slice` skill edits it; nothing else should.
  Optional `repo` (public GitHub repo only; the guard test keeps an
  allow-list) and `site` (a public site that answers without sign-in; never an
  app behind SSO, that is FOLIO-24) render as links beside the name.
- `src/data/marks.ts` — slugs with a flat mark in `public/marks/`
  (`<slug>-{black,white}.svg`), used for the `site` link; others get a globe.
- `src/data/pending-assets.ts` — paths `systems.ts` references that are not
  on disk yet. The guard test fails on any missing path not listed here.
  Shrinks to empty as slices land.
- `src/site.ts` — owner, role, the GitHub and LinkedIn links, and the optional URLs (about, résumé, SSO).
  A nav item with a `null` URL is not rendered.
- `src/data/posts/<slug>.ts` — **Dispatches: one module per post**, typed by
  `post-types.ts`, with its media under `posts/media/` and imported by the
  module. `src/data/posts.ts` is the index (newest first). `status: 'draft'`
  shows under `bun run dev` only: `draft-posts.ts`, run by `vite.config.ts`,
  empties a draft's module in a build, so its text and media are not in
  `dist/`. Publishing is that one field and a release.
- `src/route.ts` — which view this page load is: Work, the Dispatches index,
  or a post. Posts live at `/dispatches/<slug>`, and at `/<slug>` on a
  `dispatches.` hostname (`site.dispatchesOrigin`, which must match the
  second route in `wrangler.toml`; only the live portfolio hostname links
  across to it, so a dev server keeps its own drafts). Views are joined by plain links, not a router.
- `worker/` — **the only code that runs on the server**: `index.ts` answers
  `/api/*` (`POST /api/views/<slug>`, `GET /api/views`) and nothing else;
  `view-counter.ts` is the SQLite-backed Durable Object holding one integer
  per post. `wrangler.toml`'s `run_worker_first = ["/api/*"]` keeps every
  page, screen and asset off it. `published-slugs.generated.ts` is written by
  `scripts/emit-published-slugs.ts` (`bun run slugs`, run by build, typecheck
  and both test scripts) from the post files' `status` and `slug` literals; it
  is gitignored and never goes to `dist/`.
- `src/views.ts`, `src/composables/usePostViews.ts` — reading and drawing the
  count. `site.viewsThreshold` is the number below which nothing is drawn.
- `src/composables/useStage.ts` — all page state: selection, slide, open /
  arch, theme, filter, rotation, keyboard, touch, hash.
- `src/components/` — `AppHeader`, `HeroStage`, `Dossier`, `SystemsRail`,
  `AppFooter`, `DispatchIndex`, `DispatchPost` (the post reader and its block
  types), `RichText` (a post's three inline marks), `SysScreen` (an HTML design page's Nth `.sy` app shell, or an
  image, scaled into a box).
- `public/systems/<slug>/` — the screens: real design pages plus their CSS,
  or ≥ 1600px screenshots; `archify.html` is the rendered architecture map.
- `scripts/render-archify.ts` — renders each repo's
  `docs/architecture.archify.json` to `public/systems/<slug>/archify.html`
  (FOLIO-3). Run by hand on the box; the output is committed.
- `.claude/skills/portfolio-slice/` — the runbook for adding or refreshing a
  system.

## Conventions

- Vue 3 Composition API, `<script setup lang="ts">`, TypeScript `strict`.
  Bun for packages and scripts; `bun run verify` (typecheck + test + build)
  is the gate, locally and in CI.
- Release-please + Conventional Commits with the ticket key in the subject:
  `feat(slice): Argosy (FOLIO-15)`. Branches `{type}/{slug}-{key}`. A slice
  is a `feat:`; copy or screen polish on a shipped dossier is a `fix:`.
- Comments say why, not what. No premature abstractions.

## Browser target

Firefox is the primary browser. Floor: Firefox 160 (the Firefox release when
this was set; the quarterly `frontend-audit` run raises it). Anything newer is
progressive enhancement behind `@supports` or feature detection. `build.target` in `vite.config.ts` carries
the floor. Motion is gated on `prefers-reduced-motion`, and the hero
rotation has a visible pause/play button (WCAG 2.2.2).

## Invariants

1. **Screens are public.** Every file under `public/systems/` is served to
   anyone. Scrub hostnames, emails, tokens, real user content before it is
   committed; a design frame with placeholder data is the preferred source.
2. **Content lives in data files only.** Systems in `systems.ts`, posts in
   `src/data/posts/`. No copy in components, no second list of systems or
   posts anywhere (the filters derive their counts from `systems.ts`; the
   Dispatches nav item and the "Latest dispatch" strip exist only when the
   build carries a post).
3. **No dead links on the page.** Nav items and the SSO pill render only
   when there is something behind them. Design pages are shown only inside
   the stage — there is deliberately no "open the full design" link; the
   pages are how the screens are drawn, not something the site advertises.
   (`Open full map ↗` on the Archify tab stays: the map is the content.)
4. **Static assets plus one Worker for `/api/*`, and nothing else**
   (PRINCIPLES §4; ruled on the FOLIO-51 plan, 2026-12-11). The Worker is the
   bundle's companion, not a service: there is no `/healthz`, it is not
   registered in Switchyard's delivery ledger, and it reports no version.
   Workers Logs and the Cloudflare dashboard are its only liveness signal.
   Do not add a route outside `/api/`, widen `run_worker_first`, or give it a
   second job without a new ruling. The footer shows `__APP_VERSION__`: bare
   semver on a release build (release.yml passes release-please's version to
   deploy.yml), `dev` everywhere else — never read from `package.json`.
5. **Archify renders are committed snapshots with evidence stripped.** The
   source of truth is the owning repo's `docs/architecture.archify.json` —
   the same file the estate wiki renders (SERV-159). The portfolio's copy
   drops `sources[]` and `meta.repository` before rendering because `SRC`
   deep links into a private repo are dead on a public page; the wiki
   carries the evidenced render. Authoring a map is that repo's work.

## Architecture maps

The dossier's **Archify HLA** tab frames `public/systems/<slug>/archify.html`.

- **Source of truth is the owning repo's `docs/architecture.archify.json`** —
  the file the estate wiki renders onto that repo's page (SERV-159).
  Authoring or fixing a map is that repo's work; nothing here edits an IR.
- **Rendered on the box, never in CI.** `bun run archify [slug…]`
  (`scripts/render-archify.ts`) uses construct-server's vendored archify
  (`ARCHIFY_DIR`, default `~/construct-server/wiki/vendor/archify`; 2.16.0 at
  the time of writing) — the portfolio does not vendor a second copy. The
  output is a committed snapshot refreshed by a slice; a stale map is a
  slice's job, not a build failure. `archify.src.json` beside it says which
  repo, path and revision it was rendered from, where the IR was read
  (`local` checkout or `github`), the archify version and the quality
  profile that passed.
- **Evidence is stripped on purpose** (invariant 5). The script deletes every
  `components[].sources` and `meta.repository` in memory before rendering.
  archify refuses to render evidenced IR without `--repo-root` and a git
  object store at the pinned revision, and even a verified render would put
  `SRC` deep links into a private repo on a public page. The wiki carries
  the evidenced render.
- **Quality profile.** The IR's own `meta.quality_profile` is tried first and
  `standard` is the fallback when it exits non-zero; the renderer's
  diagnostics are printed either way and belong in the PR body. The failing
  check is the IR author's to fix (switchyard: SWY-470).
- **Embedding.** `?embed=1` (chrome off, body sized to the frame),
  `?theme=dark|light` (overrides `localStorage` and `prefers-color-scheme`)
  and `#view=<chapter-id>` (guided views) are **undocumented template
  parameters** of archify's output — they live in `assets/template.html`,
  not in `references/`. Pan/zoom is `contentWindow.Archify.view.{zoomIn,
  zoomOut,reset}` (same origin); there is no wheel listener and `?embed=1`
  hides archify's own nav, so `Dossier.vue` supplies the buttons. The output
  has no `.sy` element: `SysScreen` targets `body` with `fit="contain"`. The
  Google Fonts link in the output stays (the site already loads Google
  Fonts). **Re-verify all of this when construct-server bumps the vendored
  version.**

## Dispatches

- **The repo is public, so a draft is public on GitHub** even though the site
  leaves it out. Commit a draft only when the owner is content with that.
- **A post's media is as public as a screen** (invariant 1) once published:
  look at every image and every frame of a recording first.
- A post's prose is the owner's. Do not rewrite it while porting; note what
  was left out and why in the PR.
- **View count (FOLIO-51).** Our own counter, not Cloudflare Web Analytics:
  the reader POSTs once per tab (a `sessionStorage` flag holding the slug);
  the index and the post read `GET /api/views` once and draw `1,284 views`
  only for a good answer at or above `site.viewsThreshold`. Anything else
  (error, the page served as a 200, timeout, `bun run dev`) draws nothing:
  never `0`, never an error. The Worker counts only the site's own hostnames,
  drops bot user agents and requests without `Sec-Fetch-Site: same-origin`,
  and allows one count per source per post per ten minutes, twenty per source
  per hour. Those are hygiene: a determined person can still move the number,
  and the page never claims unique readers. No cookie; storage is slug and
  integer; the per-source memory is a salted hash held in the Durable Object's
  memory only. `VIEW_COUNT_ENABLED = "false"` in `wrangler.toml` turns it off.
- **A post's `slug:` is a required literal** and may not be `api` or
  `healthz`: the Worker's list is read from the file as text, and on the
  dispatches hostname a post lives at `/<slug>`. Counts are keyed by slug, so
  renaming a published post's slug starts its count again.

## Testing

`bun run test` runs the data-file guards (`src/data/systems.test.ts`,
`src/data/posts.test.ts`), the count's display rules (`src/views.test.ts`)
and `worker/routing.test.ts`, which starts wrangler's dev server on the real
`wrangler.toml` and fails if a page is served through the Worker.
`bun run test:worker` runs `worker/test/` inside workerd
(`@cloudflare/vitest-plugin`) with a fixture slug list: routes, filters, the
per-source limit, what is stored. The edge cache on `GET /api/views` (five
minutes) only exists on a custom domain, so it is checked by hand after a
release: `curl -si https://portfolio.zerogravity.industries/api/views` twice.
There is no browser test; the verify checklist in the slice skill is the manual
pass: light and dark, every screen scales to its app shell, swipe and
arrows step, long names stay clear of the hero wedge.
