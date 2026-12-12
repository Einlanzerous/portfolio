/** A colour from the reading palette (`--c-*` in App.vue); `fg` is the text colour. */
export type Tone = 'fg' | 'blue' | 'red' | 'green' | 'purple'

export interface Clip {
  webm: string
  mp4: string
  /** Accessible name: what the recording shows. */
  label: string
  caption: string
}

/**
 * Prose strings take three inline marks and nothing else: `**bold**`,
 * `` `code` `` and `[text](https://…)`. Anything richer is a block type.
 */
export type Block =
  | { type: 'stats'; items: { n: string; l: string; tone?: Tone }[] }
  /** Square loops, side by side. */
  | { type: 'reel'; items: Clip[] }
  | ({ type: 'video' } & Clip)
  /** A section. Numbered in order; its text, slugified, is the section's `#anchor`. */
  | { type: 'h'; kicker?: string; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'quote'; text: string; source: string }
  | { type: 'shot'; src: string; srcDark?: string; alt: string; caption: string }
  /** One row of `values` per label, one number per series. */
  | { type: 'bars'; title: string; series: string[]; labels: string[]; values: number[][]; caption: string }
  | { type: 'log'; items: { date: string; title: string; text: string; rule: string }[] }
  /** `system` is a name from systems.ts; the card then links to that dossier. */
  | { type: 'cards'; items: { tone: Tone; kind: string; name: string; text: string; system?: string }[] }
  /** An aside in the author's voice, set apart from the argument. */
  | { type: 'callout'; title: string; text: string[] }

export interface Post {
  title: string
  /** Defaults to the title, slugified. Set it once a post is published so a retitle keeps the URL. */
  slug?: string
  /** ISO date. Orders the index, newest first. */
  date: string
  /** Shown above the title: series and reading time. */
  meta: string
  /**
   * A draft is in `bun run dev` only: the build replaces its module with
   * nothing (draft-posts.ts), so neither its text nor its media ship.
   * Publishing is this field and a release.
   */
  status: 'draft' | 'published'
  /** The title cut into coloured runs. Must concatenate to the title plus its closing mark. */
  parts?: [text: string, tone?: Tone][]
  dek: string
  body: Block[]
}
