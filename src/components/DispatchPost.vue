<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { Block, Post, Tone } from '../data/post-types'
import { slugify } from '../data/posts'
import { systems, slugOf } from '../data/systems'
import { indexHref, workHref } from '../route'
import RichText from './RichText.vue'
import { countView, usePostViews } from '../composables/usePostViews'

const props = defineProps<{ post: Post; dark: boolean }>()

const views = usePostViews()

const tone = (t: Tone | undefined) => !t || t === 'fg' ? 'var(--fg)' : `var(--c-${t})`
const titleParts = computed(() => props.post.parts ?? [[props.post.title] as [string]])

// Sections are numbered in order and anchored by their slugified text.
const blocks = computed(() => {
  let n = 0
  return props.post.body.map(b => b.type === 'h' ? { b, num: String(++n).padStart(2, '0'), anchor: slugify(b.text) } : { b, num: '', anchor: '' })
})

const BAR = ['var(--c-blue)', 'var(--c-red)']
function bars(b: Extract<Block, { type: 'bars' }>) {
  const max = Math.max(...b.values.flat())
  return b.labels.map((label, c) => ({
    label,
    bars: (b.values[c] ?? []).map((v, i) => ({ v: v.toLocaleString('en-US'), h: `${(v / max * 100).toFixed(1)}%`, color: BAR[i % BAR.length]! })),
  }))
}

// A card that names a system on the Work page links to its open dossier.
function dossierHref(name: string | undefined) {
  return name && systems.some(s => s.name === name) ? workHref(`#${slugOf(name)}/1`) : null
}

// Loops play on their own only when the visitor has not asked for less motion; the controls are always there.
const motion = ref(false)
let rm: MediaQueryList | null = null
const onRm = (e: MediaQueryListEvent) => { motion.value = !e.matches }
onMounted(() => {
  countView(props.post)
  rm = window.matchMedia('(prefers-reduced-motion: reduce)')
  motion.value = !rm.matches
  rm.addEventListener('change', onRm)
})
onUnmounted(() => { rm?.removeEventListener('change', onRm); clearTimeout(copyT) })

// The # beside a heading jumps there (the link's own behaviour) and copies the
// section's address. The clipboard can be refused; the jump still happens.
const copied = ref('')
let copyT = 0
function copyLink(anchor: string) {
  const url = location.origin + location.pathname + '#' + anchor
  try { void navigator.clipboard?.writeText(url).catch(() => {}) } catch { /* no clipboard: the address bar has it */ }
  copied.value = anchor
  clearTimeout(copyT)
  copyT = window.setTimeout(() => { copied.value = '' }, 1800)
}
</script>

<template>
  <main class="rd">
    <a class="back" :href="indexHref()">← All dispatches</a>
    <article>
      <div v-if="post.status === 'draft'" class="status"><span class="chip">Draft · left out of the production build</span></div>
      <div class="meta"><span class="sq"></span><span>{{ post.meta }}</span><template v-if="views(post)"><span class="sq red"></span><span>{{ views(post) }}</span></template></div>
      <h1><span v-for="(p, i) in titleParts" :key="i" :style="{ color: p[1] ? tone(p[1]) : undefined }">{{ p[0] }}</span></h1>
      <p class="dek">{{ post.dek }}</p>

      <template v-for="({ b, num, anchor }, i) in blocks" :key="i">
        <div v-if="b.type === 'stats'" class="stats">
          <div v-for="s in b.items" :key="s.l" class="stat">
            <div class="n" :style="{ color: tone(s.tone) }">{{ s.n }}</div>
            <div class="l">{{ s.l }}</div>
          </div>
        </div>

        <div v-else-if="b.type === 'reel'" class="reel">
          <figure v-for="v in b.items" :key="v.webm">
            <video :autoplay="motion" muted loop playsinline controls preload="metadata" :aria-label="v.label">
              <source :src="v.webm" type="video/webm"><source :src="v.mp4" type="video/mp4">
            </video>
            <figcaption><RichText :text="v.caption" /></figcaption>
          </figure>
        </div>

        <figure v-else-if="b.type === 'video'" class="fig">
          <video class="wide" :autoplay="motion" muted loop playsinline controls preload="metadata" :aria-label="b.label">
            <source :src="b.webm" type="video/webm"><source :src="b.mp4" type="video/mp4">
          </video>
          <figcaption><RichText :text="b.caption" /></figcaption>
        </figure>

        <div v-else-if="b.type === 'h'" :id="anchor" class="sec">
          <div class="station">
            <span class="num">{{ num }}</span>
            <span v-if="b.kicker" class="kick">{{ b.kicker }}</span>
            <span class="rule"></span>
            <span v-if="copied === anchor" role="status" class="copied">Link copied</span>
          </div>
          <h2>{{ b.text }}<a :href="'#' + anchor" class="hash" :aria-label="`Link to section: ${b.text}`" title="Copy link to this section" @click="copyLink(anchor)">#</a></h2>
        </div>

        <p v-else-if="b.type === 'p'" class="p"><RichText :text="b.text" /></p>

        <component :is="b.ordered ? 'ol' : 'ul'" v-else-if="b.type === 'list'" class="ls">
          <li v-for="(li, k) in b.items" :key="k"><RichText :text="li" /></li>
        </component>

        <blockquote v-else-if="b.type === 'quote'">
          <div class="q">{{ b.text }}</div>
          <div class="src">{{ b.source }}</div>
        </blockquote>

        <figure v-else-if="b.type === 'shot'" class="fig">
          <img :src="dark && b.srcDark ? b.srcDark : b.src" :alt="b.alt">
          <figcaption><RichText :text="b.caption" /></figcaption>
        </figure>

        <figure v-else-if="b.type === 'bars'" class="chart">
          <div class="ct">{{ b.title }}</div>
          <div class="key">
            <span v-for="(k, j) in b.series" :key="k"><i :style="{ background: BAR[j % BAR.length] }"></i>{{ k }}</span>
          </div>
          <!-- The numbers are printed on the bars; the caption carries the reading. -->
          <div class="cols">
            <div v-for="col in bars(b)" :key="col.label" class="col">
              <div v-for="(bar, j) in col.bars" :key="j" class="bar" :style="{ height: bar.h, background: bar.color }"><span :style="{ color: bar.color }">{{ bar.v }}</span></div>
            </div>
          </div>
          <div class="xl"><span v-for="l in b.labels" :key="l">{{ l }}</span></div>
          <figcaption><RichText :text="b.caption" /></figcaption>
        </figure>

        <div v-else-if="b.type === 'log'" class="log">
          <div v-for="e in b.items" :key="e.title" class="entry">
            <div class="date">{{ e.date }}</div>
            <div class="body">
              <div class="et">{{ e.title }}</div>
              <div class="ex">{{ e.text }}</div>
              <div class="er">Rule: {{ e.rule }}</div>
            </div>
          </div>
        </div>

        <div v-else-if="b.type === 'cards'" class="cards">
          <div v-for="c in b.items" :key="c.name" class="card" :style="{ borderTopColor: tone(c.tone) }">
            <div class="kind" :style="{ color: tone(c.tone) }">{{ c.kind }}</div>
            <div class="cn">{{ c.name }}</div>
            <div class="cx">{{ c.text }}</div>
            <a v-if="dossierHref(c.system)" class="see" :href="dossierHref(c.system)!">See the system →</a>
          </div>
        </div>

        <aside v-else-if="b.type === 'callout'" class="callout">
          <h3>{{ b.title }}</h3>
          <p v-for="(t, k) in b.text" :key="k"><RichText :text="t" /></p>
        </aside>
      </template>
    </article>
  </main>
</template>

<style scoped>
.rd { max-width: 1120px; margin: 0 auto; padding: 28px 24px 80px; }
.back { font: 500 12px 'JetBrains Mono', monospace; letter-spacing: .14em; text-transform: uppercase; color: var(--mut); }
.status { margin-top: 22px; }
.chip { padding: 3px 9px; border-radius: 5px; border: 1px solid var(--c-red); color: var(--c-red); font: 600 11px 'JetBrains Mono', monospace; letter-spacing: .12em; text-transform: uppercase; }
.meta { margin-top: 36px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font: 500 12.5px 'JetBrains Mono', monospace; letter-spacing: .16em; text-transform: uppercase; color: var(--mut); }
.sq { width: 9px; height: 9px; border-radius: 2px; background: var(--c-blue); }
.sq.red { background: var(--c-red); }
h1 { margin: 24px 0 0; font: 800 clamp(48px, 8.4vw, 112px)/.93 'Hanken Grotesk', sans-serif; letter-spacing: -.045em; text-wrap: balance; }
.dek { margin: 30px 0 0; max-width: 760px; font: 500 clamp(20px, 2.2vw, 25px)/1.42 'Hanken Grotesk', sans-serif; color: var(--mut); text-wrap: pretty; }

.stats { margin-top: 48px; display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); border-top: 2px solid var(--fg); }
.stat { padding: 22px 20px 20px; border-bottom: 1px solid var(--line); border-right: 1px solid var(--line); }
.n { font: 800 clamp(40px, 4.8vw, 60px)/1 'Hanken Grotesk', sans-serif; letter-spacing: -.035em; font-variant-numeric: tabular-nums; }
.l { margin-top: 8px; font: 500 11.5px/1.45 'JetBrains Mono', monospace; letter-spacing: .1em; text-transform: uppercase; color: var(--mut); }

.reel { margin-top: 40px; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; }
figure { margin: 0; }
.fig { margin-top: 36px; }
video, img { display: block; border: 1px solid var(--line); border-radius: 12px; background: var(--card); }
.reel video { aspect-ratio: 1 / 1; }
video { width: 100%; }
.wide { height: auto; }
/* A small capture keeps its own size; stretching it to the column blurs it. */
img { width: auto; max-width: 100%; height: auto; }
figcaption { margin-top: 11px; max-width: 760px; font: 400 14.5px/1.45 'Hanken Grotesk', sans-serif; color: var(--mut); }

.sec { margin-top: 64px; scroll-margin-top: 20px; }
.station { display: flex; align-items: center; gap: 14px; }
.num { padding: 2px 8px; border-radius: 5px; background: var(--fg); color: var(--bg); font: 600 12.5px 'JetBrains Mono', monospace; }
.kick { font: 500 12.5px 'JetBrains Mono', monospace; letter-spacing: .16em; text-transform: uppercase; color: var(--mut); }
.rule { flex: 1; height: 2px; background: linear-gradient(90deg, var(--line), transparent); }
.copied { font: 500 12px 'JetBrains Mono', monospace; letter-spacing: .12em; text-transform: uppercase; color: var(--c-blue); }
h2 { margin: 18px 0 0; max-width: 860px; font: 800 clamp(30px, 4vw, 48px)/1.05 'Hanken Grotesk', sans-serif; letter-spacing: -.032em; text-wrap: balance; }
.hash { margin-left: .28em; color: var(--mut); opacity: .45; font-weight: 600; }
.hash:hover, .hash:focus-visible { opacity: 1; color: var(--c-blue); }

.p { margin: 18px 0 0; max-width: 690px; font: 400 18px/1.62 'Hanken Grotesk', sans-serif; text-wrap: pretty; }
.ls { margin: 18px 0 0; max-width: 690px; padding-left: 22px; font: 400 18px/1.6 'Hanken Grotesk', sans-serif; }
.ls li { margin-bottom: 10px; }

blockquote { margin: 34px 0 0; max-width: 760px; padding: 4px 0 4px 22px; border-left: 4px solid var(--c-red); }
.q { font: 700 clamp(24px, 3vw, 34px)/1.25 'Hanken Grotesk', sans-serif; letter-spacing: -.015em; text-wrap: balance; }
.src { margin-top: 10px; font: 400 12.5px/1.5 'JetBrains Mono', monospace; color: var(--mut); }

.chart { margin-top: 36px; max-width: 860px; padding: 22px 24px 18px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; }
.ct { font: 700 17px 'Hanken Grotesk', sans-serif; }
.key { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 16px; font: 500 12px 'JetBrains Mono', monospace; color: var(--mut); }
.key span { display: flex; align-items: center; gap: 7px; }
.key i { width: 10px; height: 10px; border-radius: 2px; }
.cols { margin-top: 28px; display: flex; align-items: flex-end; gap: clamp(4px, 1.6vw, 14px); height: 220px; border-bottom: 2px solid var(--fg); }
.col { flex: 1; min-width: 0; height: 100%; display: flex; align-items: flex-end; justify-content: center; gap: 4px; }
.bar { flex: 1; max-width: 44px; border-radius: 4px 4px 0 0; position: relative; }
.bar span { position: absolute; left: 50%; bottom: 100%; transform: translateX(-50%); padding-bottom: 3px; font: 600 11px 'JetBrains Mono', monospace; }
.xl { margin-top: 8px; display: flex; gap: clamp(4px, 1.6vw, 14px); font: 500 11.5px 'JetBrains Mono', monospace; text-transform: uppercase; color: var(--mut); }
.xl span { flex: 1; min-width: 0; text-align: center; }

.log { margin-top: 28px; max-width: 900px; border-top: 2px solid var(--fg); }
.entry { display: flex; flex-wrap: wrap; gap: 6px 24px; padding: 18px 0; border-bottom: 1px solid var(--line); }
.date { flex: none; width: 120px; font: 600 12.5px/1.8 'JetBrains Mono', monospace; color: var(--c-red); }
.body { flex: 1 1 320px; min-width: 0; }
.et { font: 800 19px 'Hanken Grotesk', sans-serif; letter-spacing: -.015em; }
.ex { margin-top: 5px; font: 400 16.5px/1.52 'Hanken Grotesk', sans-serif; color: var(--mut); }
.er { margin-top: 6px; font: 700 16px/1.5 'Hanken Grotesk', sans-serif; }

.cards { margin-top: 28px; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; }
.card { padding: 18px 20px 16px; background: var(--card); border: 1px solid var(--line); border-top-width: 4px; border-radius: 12px; }
.kind { font: 500 11px 'JetBrains Mono', monospace; letter-spacing: .12em; text-transform: uppercase; }
.cn { margin-top: 6px; font: 800 19px 'Hanken Grotesk', sans-serif; }
.cx { margin-top: 6px; font: 400 15.5px/1.5 'Hanken Grotesk', sans-serif; color: var(--mut); }
.see { display: inline-block; margin-top: 12px; color: var(--c-blue); font: 600 14px 'Hanken Grotesk', sans-serif; }

/* Not in the design's block set: built from its card (surface, hairline, radius) with the quote's left rule in blue. */
.callout { margin-top: 30px; max-width: 760px; padding: 18px 22px 20px; background: var(--card); border: 1px solid var(--line); border-left: 4px solid var(--c-blue); border-radius: 12px; }
.callout h3 { margin: 0; font: 800 19px 'Hanken Grotesk', sans-serif; letter-spacing: -.015em; }
.callout p { margin: 8px 0 0; font: 400 16.5px/1.55 'Hanken Grotesk', sans-serif; color: var(--mut); text-wrap: pretty; }
</style>
