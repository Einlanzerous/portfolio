// What keeps a draft out of the production bundle. vite.config.ts runs this
// over every post module during `vite build`; a draft becomes an empty module
// before its imports are read, so its media is never emitted either.
// The status has to be a plain literal in the post file for this to see it —
// posts.test.ts fails a post that hides it.
const POST = /\/src\/data\/posts\/[^/]+\.ts$/
const STATUS = /^\s*status:\s*'(draft|published)',?\s*$/m

export function statusIn(code: string): 'draft' | 'published' | null {
  return (STATUS.exec(code)?.[1] as 'draft' | 'published' | undefined) ?? null
}

/** The replacement source for a post module in a production build, or null to leave it alone. */
export function stripDraft(code: string, id: string): string | null {
  if (!POST.test(id.replace(/\?.*$/, ''))) return null
  // Anything that is not plainly published stays out: failing closed.
  return statusIn(code) === 'published' ? null : 'export default null\n'
}
