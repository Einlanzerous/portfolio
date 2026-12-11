import type { Post } from './post-types'

// One module per post under ./posts/, so a draft can be dropped whole from
// the build (draft-posts.ts). A dropped module's default export is null.
const mods = import.meta.glob<{ default: Post | null }>('./posts/*.ts', { eager: true })

export function slugify(t: string): string {
  return t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}
export const slugOfPost = (p: Post) => p.slug || slugify(p.title)

/** Every post this build carries, newest first: drafts too under `bun run dev`, published only in production. */
export const posts: Post[] = Object.values(mods)
  .map(m => m.default)
  .filter((p): p is Post => !!p)
  .sort((a, b) => b.date.localeCompare(a.date))

export const postBySlug = (slug: string) => posts.find(p => slugOfPost(p) === slug)
