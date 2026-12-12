import { describe, it, expect } from 'vitest'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { posts, slugify, slugOfPost } from './posts'
import { slugIn, statusIn, stripDraft } from './draft-posts'
import type { Post } from './post-types'
import { publishedSlugs, render } from '../../scripts/emit-published-slugs'
import { systems } from './systems'
import type { Post } from './post-types'
import { PUBLIC_REPOS } from './public-repos'

const DIR = resolve(import.meta.dirname, 'posts')
const files = readdirSync(DIR).filter(f => f.endsWith('.ts'))

describe('posts', () => {
  it('every post file states its status as a literal the build can read, and it is the post\'s real status', async () => {
    for (const f of files) {
      // The build reads the file as text; the page reads the object. They must agree, or a draft could ship.
      const mod = (await import(`./posts/${f}`)) as { default: Post }
      expect(statusIn(readFileSync(resolve(DIR, f), 'utf8')), f).toBe(mod.default.status)
    }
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

  // The Worker counts views against a list read from the post files as text
  // (scripts/emit-published-slugs.ts), so the slug has to be there as a literal
  // and has to be the one the page links to.
  it('every post states its slug as a literal, and it is the slug the page uses', async () => {
    for (const f of files) {
      const literal = slugIn(readFileSync(resolve(DIR, f), 'utf8'))
      expect(literal, f).not.toBeNull()
      const mod = (await import(`./posts/${f}`)) as { default: Post }
      expect(literal, f).toBe(slugOfPost(mod.default))
      // On the dispatches hostname a post is /<slug>: these two paths are taken.
      expect(['api', 'healthz'], f).not.toContain(literal)
    }
  })

  it('the Worker is told about published posts only', () => {
    const real = files.filter(f => statusIn(readFileSync(resolve(DIR, f), 'utf8')) === 'published')
    expect(publishedSlugs()).toEqual(real.map(f => slugIn(readFileSync(resolve(DIR, f), 'utf8'))))

    const dir = mkdtempSync(join(tmpdir(), 'posts-'))
    try {
      writeFileSync(join(dir, 'a.ts'), "export default {\n  slug: 'out-now',\n  status: 'published',\n}\n")
      writeFileSync(join(dir, 'b.ts'), "export default {\n  slug: 'not-yet',\n  status: 'draft',\n}\n")
      writeFileSync(join(dir, 'c.ts'), "export default {\n  slug: 'unreadable',\n  status: LIVE ? 'published' : 'draft',\n}\n")
      expect(publishedSlugs(dir)).toEqual(['out-now'])
      expect(render(publishedSlugs(dir))).not.toMatch(/not-yet|unreadable/)
      writeFileSync(join(dir, 'd.ts'), "export default {\n  title: 'No slug',\n  status: 'published',\n}\n")
      expect(() => publishedSlugs(dir)).toThrow(/d\.ts/)
    } finally {
      rmSync(dir, { recursive: true })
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

  it('a post links only to repositories that are public', () => {
    for (const p of posts)
      for (const m of JSON.stringify(p).matchAll(/https:\/\/github\.com\/Einlanzerous\/([\w.-]+)/g))
        expect(PUBLIC_REPOS.has(m[1]!), `${p.title}: ${m[1]} is not on the public allow-list`).toBe(true)
  })

  it('no note-to-self reaches a published post', () => {
    for (const p of posts.filter(p => p.status === 'published')) expect(JSON.stringify(p)).not.toMatch(/TODO|TK\b|Ashley:/)
  })
})
