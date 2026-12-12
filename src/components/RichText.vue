<script setup lang="ts">
import { computed } from 'vue'

// The three inline marks a post's prose may carry (post-types.ts). Parsed into
// elements, never set as HTML, so a post cannot inject markup.
const props = defineProps<{ text: string }>()
type Run = { t: string; kind: 'text' | 'b' | 'code' } | { t: string; kind: 'a'; href: string }
const runs = computed<Run[]>(() =>
  props.text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:[^)\s]+\))/g).filter(Boolean).map((s): Run => {
    if (s.startsWith('**') && s.endsWith('**') && s.length > 4) return { t: s.slice(2, -2), kind: 'b' }
    if (s.startsWith('`') && s.endsWith('`') && s.length > 2) return { t: s.slice(1, -1), kind: 'code' }
    const link = /^\[([^\]]+)\]\((https?:[^)\s]+)\)$/.exec(s)
    return link ? { t: link[1]!, kind: 'a', href: link[2]! } : { t: s, kind: 'text' }
  }))
</script>

<template>
  <template v-for="(r, i) in runs" :key="i">
    <b v-if="r.kind === 'b'">{{ r.t }}</b>
    <code v-else-if="r.kind === 'code'">{{ r.t }}</code>
    <a v-else-if="r.kind === 'a'" :href="r.href" target="_blank" rel="noopener">{{ r.t }}</a>
    <template v-else>{{ r.t }}</template>
  </template>
</template>

<style scoped>
b { font-weight: 700; color: var(--fg); }
code { font: 500 .88em 'JetBrains Mono', monospace; padding: 1px 5px; border-radius: 4px; background: var(--card); border: 1px solid var(--line); }
a { color: var(--c-blue); text-decoration: underline; text-underline-offset: 3px; }
</style>
