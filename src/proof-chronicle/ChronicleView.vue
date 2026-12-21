<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../core';
import { homeYears } from './home-years';
import { chronicleView } from './rules';
const props = defineProps<{ game: State; pouch?: boolean }>();
const home = computed(() => homeYears(props.game));
const entries = computed(() => chronicleView(props.game));
</script>

<template>
  <section class="chronicle" :aria-label="pouch ? '药囊记载' : '境界纪事'">
    <h3>{{ pouch ? '药囊夹页' : '境界纪事' }}</h3>
    <p v-if="!entries.length">你在听松渡口启程。往后的大事，陆续记在这里。</p>
    <details v-if="entries.some(e => e.fact === 'pouch')">
      <summary><small>药乡 · 如今</small></summary>
      <p>{{ home.now }}</p>
    </details>
    <details v-for="entry in entries" :key="entry.fact">
      <summary><small>{{ entry.date }} · {{ entry.title }}</small><span>{{ entry.sentence }}</span></summary>
      <p>{{ entry.detail }}</p>
      <p v-for="voice in entry.fact === 'golden' ? game.proofChronicle?.goldenVoices : []" :key="voice">{{ voice }}</p>
    </details>
  </section>
</template>

<style scoped>
.chronicle { margin:0 0 16px; }
h3 { margin:0 0 6px; }
details { border-bottom:1px solid #a48e5c44; padding:6px 0; }
summary { cursor:pointer; padding:6px 2px; }
summary span { display:block; padding:4px 0 0 1em; }
summary small { color:#e4ce9f; }
p { margin:8px 0 8px 1em; }
</style>
