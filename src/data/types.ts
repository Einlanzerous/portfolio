export type Group = 'Platform' | 'Self-hosted' | 'Small service' | 'Experiment'

export interface Screen {
  /** Path under public/ — an HTML design page (Nth `.sy` shell shown) or an image. */
  src: string
  /** Which `.sy` app shell of the page to show. Default 0. */
  t?: number
  /**
   * Focus point: a selector inside the shell that the stage scrolls to the
   * top (clamped to the page's end). Design pages are full-length mockups,
   * so without it a feature shows the page header and crops the thing it is
   * about. Omit when the top of the page is the feature.
   */
  at?: string
}

export interface Feature {
  /** 1–3 words, noun phrase. */
  title: string
  /** What it does, concretely. ≤ 16 words. */
  line: string
  screen?: Screen
  /** 3–5 sentences: problem → decision → consequence. */
  explainer?: string
}

export interface System {
  name: string
  group: Group
  /** OKLCH hue, 0–360. Unique per system. */
  h: number
  /** OKLCH chroma for the accent (default 0.17). Only for a brand color too quiet for the default, e.g. vellum. */
  c?: number
  /** ≤ 7 words, a claim not a category. */
  tag?: string
  /** Two sentences. */
  blurb?: string
  /** " · " separated, most important first, ≤ 4. */
  lang?: string
  surfaces?: string
  /** ≤ 6 words. */
  design?: string
  /** Rendered architecture map (FOLIO-3) — omit if none. */
  arch?: string
  /** Fallback screen when a feature has none. */
  img?: string
  /** Public GitHub repository, `https://github.com/Einlanzerous/<slug>`. Only for a repo that is public (the guard test keeps the allow-list). */
  repo?: string
  /** Public site that answers without a sign-in. Not an app behind SSO (FOLIO-24). */
  site?: string
  /** In development: tile shows "In dev", no dossier unless it also has features. */
  pending?: boolean
  features?: Feature[]
}
