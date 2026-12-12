import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { systems, CATS, slugOf } from './systems'
import { pendingAssets } from './pending-assets'
import { markSlugs } from './marks'

// GitHub repos confirmed public (`gh repo view Einlanzerous/<name> --json visibility`, FOLIO-52).
// Add a name here only after checking; switchyard, satlink, genzo, plimsoll and project-eidolon are private.
const PUBLIC_REPOS = new Set(['drydock', 'signet', 'construct-server', 'argosy', 'placard', 'lyceum', 'catenary', 'chronicle', 'cta-watch'])

const PUBLIC = resolve(import.meta.dirname, '../../public')

function assetPaths() {
  const out: string[] = []
  for (const s of systems) {
    if (s.img) out.push(s.img)
    if (s.arch) out.push(s.arch)
    // A query selects the design page's entry state; the file is what must exist.
    for (const f of s.features ?? []) if (f.screen) out.push(f.screen.src.replace(/\?.*$/, ''))
  }
  return out
}

describe('systems.ts', () => {
  it('every referenced asset exists under public/, or is declared pending', () => {
    const missing = assetPaths().filter(p => !existsSync(resolve(PUBLIC, p)) && !pendingAssets.has(p))
    expect(missing).toEqual([])
  })

  it('pending-assets lists only paths that are still referenced and still missing', () => {
    const referenced = new Set(assetPaths())
    const stale = [...pendingAssets].filter(p => !referenced.has(p) || existsSync(resolve(PUBLIC, p)))
    expect(stale).toEqual([])
  })

  it('hues are unique and in range', () => {
    const hues = systems.map(s => s.h)
    expect(new Set(hues).size).toBe(hues.length)
    for (const h of hues) expect(h).toBeGreaterThanOrEqual(0), expect(h).toBeLessThan(360)
  })

  it('names and slugs are unique; every group is a filter', () => {
    const names = systems.map(s => s.name)
    expect(new Set(names).size).toBe(names.length)
    expect(new Set(names.map(slugOf)).size).toBe(names.length)
    for (const s of systems) expect(CATS).toContain(s.group)
  })

  it('documented entries carry a tag, a blurb and at least one feature', () => {
    for (const s of systems.filter(s => !s.pending)) {
      expect(s.tag, s.name).toBeTruthy()
      expect(s.blurb, s.name).toBeTruthy()
      expect(s.features?.length ?? 0, s.name).toBeGreaterThan(0)
    }
  })

  it('names fit the hero: ≤ 18 characters', () => {
    for (const s of systems) expect(s.name.length, s.name).toBeLessThanOrEqual(18)
  })

  it('repo links are https://github.com/Einlanzerous/<repo> for an allow-listed public repo', () => {
    for (const s of systems.filter(s => s.repo)) {
      const m = /^https:\/\/github\.com\/Einlanzerous\/([a-z0-9-]+)$/.exec(s.repo!)
      expect(m, `${s.name}: ${s.repo}`).not.toBeNull()
      expect(PUBLIC_REPOS.has(m![1]!), `${s.name}: ${m![1]} is not on the public allow-list`).toBe(true)
    }
  })

  it('site links are https URLs', () => {
    for (const s of systems.filter(s => s.site)) expect(s.site, s.name).toMatch(/^https:\/\/[^/\s]+\/?$/)
  })

  it('every mark a system would use exists in both colours', () => {
    for (const slug of markSlugs)
      for (const tone of ['black', 'white']) expect(existsSync(resolve(PUBLIC, 'marks', `${slug}-${tone}.svg`)), `${slug}-${tone}`).toBe(true)
  })
})
