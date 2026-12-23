<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { retreatSpan } from "../presentation/retreat/timeline";
import { retreatNews } from "./retreat-years";
import PeopleLedger from "./PeopleLedger.vue";

const props = defineProps<{ game: State; months: number; inline?: boolean }>();
const news = computed(() => retreatNews(props.game, props.months));
const recent = computed(() => news.value.flatMap(row => row.person ? [row.person] : []));
const age = (m: number) => retreatSpan(m).replace("年", "岁");
</script>
<template>
  <section v-if="game.status === 'alive' && !game.pending && !game.social.scene &&
      (news.length || (!inline && months >= 120))" class="years-apart" :class="{ paper: !inline }" aria-label="岁月与故人">
    <strong v-if="!inline">相隔{{ retreatSpan(months) }} · {{ age(game.age - months) }} → {{ age(game.age) }}</strong>
    <p v-if="news.length">{{ news[0]!.text }}</p>
    <details v-if="news.length > 1">
      <summary>同期还有 {{ news.length - 1 }} 件旧地消息</summary>
      <p v-for="row in news.slice(1)" :key="row.text">{{ row.text }}</p>
    </details>
    <PeopleLedger :key="game.month" :game="game" :recent="recent" />
  </section>
</template>
<style scoped>
.years-apart { font-size: 15px; line-height: 1.55; margin: 8px 0; }
.years-apart p { margin: 4px 0; }
.paper { color: #493a24; padding: 6px 12px; border-left: 2px solid #ae8a4c; background: #af874116; }
.paper :deep(.yearbook), .paper :deep(summary), .paper :deep(strong), .paper :deep(b) { color: #533d19; }
summary { cursor: pointer; }
</style>
