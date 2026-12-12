<script setup lang="ts">
import { computed } from 'vue'
import { markSlugs } from '../data/marks'

// `hero` is always black on the hero's light field; `dossier` follows the theme.
const props = defineProps<{
  name: string
  slug: string
  repo?: string | undefined
  site?: string | undefined
  variant: 'hero' | 'dossier'
  dark?: boolean
}>()

const mark = computed(() => {
  if (!markSlugs.has(props.slug)) return ''
  const tone = props.variant === 'dossier' && props.dark ? 'white' : 'black'
  return `marks/${props.slug}-${tone}.svg`
})
</script>

<template>
  <div v-if="repo || site" class="links" :class="`on-${variant}`">
    <a v-if="repo" :href="repo" target="_blank" rel="noopener" :aria-label="`${name} code on GitHub`" title="Code on GitHub" @click.stop>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
    </a>
    <a v-if="site" :href="site" target="_blank" rel="noopener" :aria-label="`Visit ${name}`" :title="`Visit ${name}`" @click.stop>
      <img v-if="mark" :src="mark" alt="" />
      <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></svg>
    </a>
  </div>
</template>

<style scoped>
/* Half the first-cut size (FOLIO-52 owner nit). The box is the glyph, so its bottom edge sits on the name's
   baseline (the row aligns on baselines); the 24px hit target (WCAG 2.5.8) is an ::after, not padding. */
.links { display: flex; align-items: baseline; gap: 10px; }
.links.on-hero { pointer-events: auto; color: #141311; }
.links.on-dossier { --s: 20px; color: var(--fg); }
a { position: relative; flex: none; display: flex; align-items: baseline; height: var(--s); min-width: var(--s); color: inherit; }
a::after { content: ''; position: absolute; inset: -4px; }
a svg { width: var(--s); height: var(--s); }
a img { display: block; height: var(--s); width: auto; }
a:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; border-radius: 3px; }
</style>
