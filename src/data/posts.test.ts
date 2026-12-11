import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { posts, slugify, slugOfPost } from './posts'
import { statusIn, stripDraft } from './draft-posts'
import { systems } from './systems'

const DIR = resolve(import.meta.dirname, 'posts')
const files = readdirSync(DIR).filter(f => f.endsWith('.ts'))

describe('posts', () => {
  it('every post file states its status as a literal the build can read', () => {
    for (const f of files) expect(statusIn(readFileSync(resolve(DIR, f), 'utf8')), f).not.toBeNull()
    expect(posts.length).toBe(files.length)
  })

  it('the build drops a draft and anything it cannot read, and keeps a published post', () => {
    const id = '/repo/src/data/posts/x.ts'
    expect(stripDraft("  status: 'draft',\n", id)).toBe('export default null\n')
    expect(stripDraft('status: DRAFT ? "draft" : "published"\n', id)).toBe('export default null\n')
    expect(stripDraft("  status: 'published',\n", id)).toBeNull()
    expect(stripDraft("  status: 'draft',\n", '/repo/src/data/posts.ts')).toBeNull()
    for (const f of files) {
      const src = readFileSync(resolve(DIR, f), 'utf8')
      const kept = stripDraft(src, `/repo/src/data/posts/${f}`) === null
      expect(kept, f).toBe(statusIn(src) === 'published')
    }
  })

  it('slugs are unique and safe in a URL; dates are ISO', () => {
    const slugs = posts.map(slugOfPost)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const p of posts) {
      expect(slugOfPost(p), p.title).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(p.date, p.title).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('a post has a body, and its coloured title reads as its title', () => {
    for (const p of posts) {
      expect(p.body.length, p.title).toBeGreaterThan(0)
      if (p.parts) expect(p.parts.map(x => x[0]).join('').replace(/[.!?]$/, ''), p.title).toBe(p.title)
    }
  })

  it('section anchors are unique within a post; charts are rectangular; cards name real systems', () => {
    const names = new Set(systems.map(s => s.name))
    for (const p of posts) {
      const anchors = p.body.flatMap(b => b.type === 'h' ? [slugify(b.text)] : [])
      expect(new Set(anchors).size, p.title).toBe(anchors.length)
      for (const b of p.body) {
        if (b.type === 'bars') {
          expect(b.values.length, b.title).toBe(b.labels.length)
          for (const row of b.values) expect(row.length, b.title).toBe(b.series.length)
        }
        if (b.type === 'cards') for (const c of b.items) if (c.system) expect(names, c.name).toContain(c.system)
      }
    }
  })

  it('no note-to-self reaches a published post', () => {
    for (const p of posts.filter(p => p.status === 'published')) expect(JSON.stringify(p)).not.toMatch(/TODO|TK\b|Ashley:/)
  })
})
