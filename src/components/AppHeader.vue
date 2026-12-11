<script setup lang="ts">
import { site } from '../site'
import type { Theme } from '../composables/useStage'
import { posts } from '../data/posts'
import { indexHref, workHref } from '../route'

defineProps<{ theme: Theme; reading: boolean }>()
const emit = defineEmits<{ cycleTheme: [] }>()
// The label names the current theme and what the next press does; the glyph alone is not a name.
const labels: Record<Theme, string> = {
  system: 'Theme: system (switch to light)',
  light: 'Theme: light (switch to dark)',
  dark: 'Theme: dark (switch to system)',
}
</script>

<template>
  <header class="hd">
    <div class="who">
      <span class="name">{{ site.owner }}</span>
      <span class="role">{{ site.role }}</span>
    </div>
    <nav class="nav">
      <a :href="reading ? workHref() : '#work'" :class="{ on: !reading }" :aria-current="reading ? undefined : 'page'">Work</a>
      <a v-if="posts.length" :href="indexHref()" :class="{ on: reading }" :aria-current="reading ? 'page' : undefined">Dispatches</a>
      <a v-if="site.aboutUrl" :href="site.aboutUrl">About</a>
      <a v-if="site.resumeUrl" :href="site.resumeUrl" target="_blank" rel="noopener">Résumé ↗</a>
    </nav>
    <div class="sp"></div>
    <div class="ctl">
      <a v-if="site.githubUrl" :href="site.githubUrl" class="ico" target="_blank" rel="noopener" :aria-label="`${site.owner} on GitHub`" title="GitHub">
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" width="21" height="21"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
      </a>
      <a v-if="site.linkedinUrl" :href="site.linkedinUrl" class="ico in" target="_blank" rel="noopener" :aria-label="`${site.owner} on LinkedIn`" title="LinkedIn">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="20" height="20"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
      </a>
      <a v-if="site.ssoUrl" :href="site.ssoUrl" class="sso"><span class="dot"></span>Sign in with ZGI</a>
      <button type="button" class="theme" :title="labels[theme]" :aria-label="labels[theme]" @click="emit('cycleTheme')">
        <svg v-if="theme === 'system'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" /></svg>
        <svg v-else-if="theme === 'light'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" /></svg>
      </button>
    </div>
  </header>
</template>

<style scoped>
.hd { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 32px; padding: 22px clamp(20px, 4vw, 56px); }
.who { display: flex; flex-direction: column; gap: 3px; }
.name { font: 800 23px/1 'Bricolage Grotesque'; letter-spacing: -.02em; }
.role { font: 500 13px 'Geist'; color: var(--mut); }
.nav { display: flex; gap: 24px; font: 500 14px 'Geist'; color: var(--mut); }
.nav a { padding-bottom: 3px; border-bottom: 2px solid transparent; }
.nav .on { color: var(--fg); border-bottom-color: var(--acc); }
.sp { flex: 1; }
.ctl { display: flex; align-items: center; gap: 8px; }
.ico { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; color: var(--fg); }
.ico.in { margin-right: 6px; }
.sso { display: flex; align-items: center; gap: 9px; padding: 8px 14px; border-radius: 999px; background: var(--chip); font: 500 13px 'Geist'; }
.dot { width: 8px; height: 8px; background: var(--acc); transform: rotate(45deg); }
.theme { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; padding: 0; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--fg); cursor: pointer; }
.theme svg { width: 18px; height: 18px; }
</style>
