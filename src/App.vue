<script setup lang="ts">
import { computed } from 'vue'
import AppHeader from './components/AppHeader.vue'
import HeroStage from './components/HeroStage.vue'
import Dossier from './components/Dossier.vue'
import SystemsRail from './components/SystemsRail.vue'
import AppFooter from './components/AppFooter.vue'
import DispatchIndex from './components/DispatchIndex.vue'
import DispatchPost from './components/DispatchPost.vue'
import { useStage } from './composables/useStage'
import { posts } from './data/posts'
import { site } from './site'
import { postHref, readRoute } from './route'

const route = readRoute()
const reading = route.view !== 'work'
const st = useStage({ active: !reading })
const { s } = st
const latest = posts[0]

if (route.view === 'post') document.title = `${route.post.title} · ${site.owner}`
else if (route.view === 'index') document.title = `Dispatches · ${site.owner}`

// The two palettes, verbatim from the design. Dark is the stylesheet default;
// light overrides the custom properties on the root of the page.
const light = {
  '--bg': '#f6f5f2', '--rail': '#e3e2de', '--fg': '#151515', '--mut': '#5a5955',
  '--line': 'rgba(0,0,0,.1)', '--card': '#fcfbf9', '--chip': 'rgba(0,0,0,.06)', '--acc': 'oklch(0.6 0.21 30)',
  '--c-blue': '#386ea9', '--c-red': '#b04424', '--c-green': '#277853', '--c-purple': '#8f4fb0',
}
const vars = computed(() => st.dark.value ? {} : light)
// The reader has its own neutrals (the year-in-review draft's); the header above it keeps the site's.
const readVars = computed(() => st.dark.value
  ? { '--bg': '#0b0c0e', '--card': '#16171b', '--line': '#26272d', '--fg': '#eceded', '--mut': '#a3a4aa' }
  : { '--bg': '#f8f8f5', '--card': '#ffffff', '--line': '#e0e0da', '--fg': '#1d1e20', '--mut': '#4c4d53' })
</script>

<template>
  <div class="page" :style="vars">
    <AppHeader :theme="s.theme" :reading="reading" @cycle-theme="st.cycleTheme" />

    <template v-if="route.view === 'work'">
      <main id="work" :ref="el => (st.stageEl.value = el as HTMLElement | null)">
        <HeroStage v-if="!s.open" :hero="st.cur.value" :feats="st.feats.value" :slide="st.slide.value" :screen="st.screen.value" :preload="st.preload.value" :dir="s.dir" :paused="st.rotationPaused.value"
          @toggle-rotation="st.toggleRotation" @open="st.openAt(false)" @open-arch="st.openAt(true)" @go="st.goSlide" @pause="st.heroPause" @resume="st.heroResume" @touch-start="st.touchStart" @touch-end="st.touchEnd" />
        <Dossier v-else :d="st.cur.value" :feats="st.feats.value" :slide="st.slide.value" :screen="st.screen.value" :preload="st.preload.value" :dir="s.dir" :arch="s.arch" :arch-src="st.archSrc.value" :dark="st.dark.value" :paused="st.rotationPaused.value"
          @toggle-rotation="st.toggleRotation" @close="st.close" @show-feat="st.showFeat" @show-arch="st.showArch" @go="st.goSlide" @step="st.step" @touch-start="st.touchStart" @touch-end="st.touchEnd" />
      </main>

      <div v-if="latest" class="latest">
        <a :href="postHref(latest)">
          <span class="k">Latest dispatch</span>
          <span class="t">{{ latest.title }}</span>
          <span class="sp"></span>
          <span class="go">Read →</span>
        </a>
      </div>

      <div class="fade"></div>

      <SystemsRail v-model:rail="st.railEl.value" :tiles="st.tiles.value" :filters="st.filters.value" :sel="s.sel" :open="s.open"
        @select="st.select" @filter="st.setFilter" @rail="st.railBy" @wheel="st.railWheel">
        <AppFooter />
      </SystemsRail>
    </template>

    <template v-else>
      <div class="read" :style="readVars">
        <DispatchPost v-if="route.view === 'post'" :post="route.post" :dark="st.dark.value" />
        <DispatchIndex v-else />
      </div>
      <div class="foot"><AppFooter /></div>
    </template>
  </div>
</template>

<style scoped>
.page {
  --bg: #0e0e10; --rail: #1c1c1f; --fg: #f3f2ef; --mut: #a3a29d; --line: rgba(255,255,255,.1);
  --card: #161618; --chip: rgba(255,255,255,.08); --acc: oklch(0.68 0.21 30);
  --c-blue: #64a0d6; --c-red: #f0855f; --c-green: #63b58c; --c-purple: #c08cd8;
  min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; background: var(--bg); color: var(--fg);
  font-family: 'Geist', sans-serif; transition: background .3s, color .3s;
}
.fade { height: 28px; background: linear-gradient(180deg, var(--bg), var(--rail)); }
.latest { padding: 18px clamp(20px, 4vw, 56px) 0; }
.latest a { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 18px; padding: 16px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.latest .k { font: 500 11px 'Geist Mono'; letter-spacing: .14em; text-transform: uppercase; color: var(--mut); }
.latest .t { font: 700 20px 'Bricolage Grotesque'; letter-spacing: -.01em; }
.latest .sp { flex: 1; }
.latest .go { font: 600 13px 'Geist'; }
.read { flex: 1; background: var(--bg); color: var(--fg); font-family: 'Hanken Grotesk', sans-serif; }
.foot { background: var(--rail); padding-top: 20px; }
</style>
