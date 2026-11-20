<script setup lang="ts">
import PersonalNoteEditor from "./journal/PersonalNoteEditor.vue";
import { computed, ref } from 'vue';
import type { State } from './core';
import { growthGoals } from './growth';
import { sisterNote } from './foundation-journey/narrative';
const props = defineProps<{ game: State; goal: string; busy?: boolean }>();
const emit = defineEmits<{ open: [panel: 'skills' | 'inventory' | 'npc']; write: [text: string] }>();
const count = ref(20);
const entries = computed(() => props.game.log.slice(0, count.value));
const goals = computed(() => growthGoals(props.game));
const sister = computed(() => sisterNote(props.game));
</script>
<template>
  <section aria-label="行迹与见闻">
    <PersonalNoteEditor :note="game.personalNote" :busy="busy" :editable="game.status === 'alive'" @write="emit('write', $event)" />
    <h3>眼下的方向</h3><p>{{ goal }}</p>
    <details><summary>成长进展 · {{ goals.length }} 项</summary><ul><li v-for="item in goals" :key="item">{{ item }}</li></ul></details>
    <div class="journal-actions"><button @click="emit('open','skills')">功法研修</button><button @click="emit('open','inventory')">装备与丹药</button></div>
    <details><summary>人物消息与旧约<template v-if="game.story.stage !== 'resolved' && game.month < 36"> · 第36月回渡口赴约</template></summary>
      <p v-if="sister">{{ sister }}</p>
      <p v-if="game.journey.maps.sea < 3">陆迟家书：可选寻亲，可在地图的「道友寻亲」继续。</p>
      <p v-else>陆迟家书已送达；父亲仍在守引航阵，尚未团聚。</p>
      <p>{{ game.story.stage === 'resolved' ? '青石之约已有结局。' : '旧约记在第三十六个月：回渡口见陆迟。当前进展可查看陆迟往事。' }}</p>
      <button @click="emit('open','npc')">查看陆迟往事</button>
    </details>
    <h3>行路记录 · 最近在前</h3>
    <p v-if="!entries.length">此后经历会记在这里。</p>
    <article v-for="(entry,i) in entries" :key="i" class="journal-entry"><small>第 {{ entry.month }} 月</small><p>{{ entry.text }}</p></article>
    <button v-if="count < game.log.length" @click="count += 20">再看较早的记录 · 还有 {{ game.log.length-count }} 条</button>
    <p v-else-if="entries.length">已展示全部 {{ game.log.length }} 条留存记录。</p>
  </section>
</template>
<style scoped>
summary { cursor:pointer; padding:10px 0; }
.journal-actions { display:flex; flex-wrap:wrap; gap:8px; margin:12px 0; }
.journal-entry { border-top:1px solid #a48e5c55; padding:10px 0; }
</style>
