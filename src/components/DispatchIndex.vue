<script setup lang="ts">
import { posts } from '../data/posts'
import { postHref } from '../route'
import { usePostViews } from '../composables/usePostViews'

const views = usePostViews()
</script>

<template>
  <main class="ix">
    <h1>Dispatch<span class="red">es</span><span class="blue">.</span></h1>
    <p class="lede">Notes from building the systems on this site.</p>
    <div class="list">
      <article v-for="p in posts" :key="p.title">
        <div class="meta">
          <span>{{ p.meta }}</span>
          <template v-if="views(p)"><span class="sq"></span><span>{{ views(p) }}</span></template>
          <span v-if="p.status === 'draft'" class="draft">Draft</span>
        </div>
        <h2>{{ p.title }}</h2>
        <p class="dek">{{ p.dek }}</p>
        <a class="read" :href="postHref(p)" :aria-label="`Read: ${p.title}`">Read →</a>
      </article>
    </div>
  </main>
</template>

<style scoped>
.ix { max-width: 1120px; margin: 0 auto; padding: 56px 24px 72px; }
h1 { margin: 0; font: 800 clamp(52px, 9vw, 112px)/.93 'Hanken Grotesk', sans-serif; letter-spacing: -.045em; }
.red { color: var(--c-red); }
.blue { color: var(--c-blue); }
.lede { margin: 20px 0 0; max-width: 640px; font: 500 21px/1.45 'Hanken Grotesk', sans-serif; color: var(--mut); }
.list { margin-top: 44px; border-top: 2px solid var(--fg); }
article { padding: 28px 0; border-bottom: 1px solid var(--line); }
.meta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font: 500 12px 'JetBrains Mono', monospace; letter-spacing: .14em; text-transform: uppercase; color: var(--mut); }
.sq { width: 7px; height: 7px; border-radius: 2px; background: var(--c-red); }
.draft { padding: 3px 9px; border-radius: 5px; border: 1px solid var(--c-red); color: var(--c-red); font-weight: 600; font-size: 11px; letter-spacing: .12em; }
h2 { margin: 12px 0 0; max-width: 820px; font: 800 clamp(28px, 3.6vw, 44px)/1.06 'Hanken Grotesk', sans-serif; letter-spacing: -.03em; text-wrap: balance; }
.dek { margin: 10px 0 0; max-width: 690px; font: 400 17px/1.55 'Hanken Grotesk', sans-serif; color: var(--mut); }
.read { display: inline-block; margin-top: 16px; padding: 10px 18px; border-radius: 8px; background: var(--c-blue); color: var(--bg); font: 600 15px 'Hanken Grotesk', sans-serif; }
</style>
