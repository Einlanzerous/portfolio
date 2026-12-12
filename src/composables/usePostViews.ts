import { shallowRef } from 'vue'
import type { Post } from '../data/post-types'
import { slugOfPost } from '../data/posts'
import { readCounts, viewsLabel, type Counts } from '../views'

// The counts are asked for once per page load, by whichever view draws them.
// Not under `bun run dev`: there is no Worker there, and drafts are not counted.
const counts = shallowRef<Counts>({})
let asked = false

export function usePostViews() {
  if (!asked && !import.meta.env.DEV) {
    asked = true
    void readCounts().then(c => { counts.value = c })
  }
  /** The post's "1,284 views", or null while there is nothing worth showing. */
  return (p: Post) => p.status === 'published' ? viewsLabel(counts.value, slugOfPost(p)) : null
}

/**
 * Tells the Worker this post was opened: once per tab, however often it is
 * reloaded. The flag holds the slug and nothing else, and goes with the tab.
 * A refusal or a failure is silent; the Worker decides what counts.
 */
export function countView(p: Post) {
  if (import.meta.env.DEV || p.status !== 'published') return
  const slug = slugOfPost(p)
  const key = `viewed:${slug}`
  try {
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
  } catch { /* storage refused: count the load rather than lose it */ }
  void fetch(`/api/views/${slug}`, { method: 'POST', keepalive: true }).catch(() => {})
}
