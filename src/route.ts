import { site } from './site'
import { posts, postBySlug, slugOfPost } from './data/posts'
import type { Post } from './data/post-types'

export type Route = { view: 'work' } | { view: 'index' } | { view: 'post'; post: Post }

// Posts have their own hostname (dispatches.…/<slug>). Until it exists, and
// on localhost and workers.dev, the same bundle serves them under /dispatches.
// Every link between views is a plain link, so the page is read once on load
// and there is no client-side history to keep.
const onDispatchesHost = location.hostname.startsWith('dispatches.')
const PREFIX = '/dispatches'

export function readRoute(): Route {
  const path = location.pathname.replace(/\/+$/, '')
  const rest = onDispatchesHost ? path : path === PREFIX || path.startsWith(PREFIX + '/') ? path.slice(PREFIX.length) : null
  // No posts in this build means no section: its URLs show the Work page.
  // From a deeper path the Work page's relative asset paths would miss, so go to it properly.
  if (rest !== null && !posts.length && (onDispatchesHost || location.pathname !== '/')) location.replace(workHref())
  if (rest === null || !posts.length) return { view: 'work' }
  const post = postBySlug(rest.replace(/^\//, ''))
  return post ? { view: 'post', post } : { view: 'index' }
}

export const workHref = (hash = '') => (onDispatchesHost ? site.portfolioOrigin : '') + '/' + hash
// Only the live portfolio hostname links across to the posts' hostname; a
// dev server or a workers.dev preview keeps its own posts, drafts included.
const base = onDispatchesHost ? '' : location.origin === site.portfolioOrigin && site.dispatchesOrigin ? site.dispatchesOrigin : PREFIX
export const indexHref = () => base || '/'
export const postHref = (p: Post) => `${base}/${slugOfPost(p)}`
