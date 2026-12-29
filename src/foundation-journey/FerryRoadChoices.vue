<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { formatLifeMonths } from "../progression";
import { preferredTravelMode, travelQuote } from "../wayfaring/rules";
import { kinLead } from "./narrative";
import { destinations } from "./content";
import { ferryAfterPassage } from "./ferry-passage";
import { resourceRoutes, type ResourceRoute } from "./growth-state";
import { routeInfo } from "./growth";

const props = defineProps<{ game: State; busy: boolean; compact?: boolean; freshBreak?: { recoil: string } }>();
defineEmits<{ select: [road: ResourceRoute] }>();

const opportunities: Record<ResourceRoute, string> = {
  estate: "沿渠查药垄为何缺水，稳住护圃阵",
  snow: "试坡口引绳，选择怎样走过雪线",
  frontier: "投叶辨回流，探踏罡彪守着的阵髓",
};
const phase = computed(() => props.game.foundationJourney.ferry);
const open = computed(() => phase.value === 4);
const passage = computed(() => ferryAfterPassage(props.game));
const roads = computed(() => resourceRoutes.map(id => ({
  id,
  name: destinations[id].name,
  opportunity: opportunities[id],
  material: routeInfo[id].material,
  quote: travelQuote(props.game, id, preferredTravelMode(props.game)),
})));
</script>

<template>
  <section class="ferry-roads" :class="{ compact }" aria-label="渡口三条去路">
    <div v-if="open" role="status">
      <p>{{ passage?.title || '渡客已离岸' }} · 渡路已通</p>
      <p v-if="kinLead(game)">{{kinLead(game)}}</p>
      <p v-if="freshBreak" class="ferry-break-feedback">铜线断在石桩下，回水浸坏了原簿。药队把副联压在船板上。</p>
      <p v-if="freshBreak?.recoil" class="ferry-break-recoil">{{ freshBreak.recoil }}</p>
    </div>
    <p v-else>{{ phase === 3 ? '执卫已退。到离渡石阶完成放行，旅亭外的三条路便可通行。' : '三条路都从听雨旅亭分开，眼下还被渡口执卫封着。' }}</p>
    <small v-if="game.foundationJourney.cultivation < 200">筑基中期可择一取炼元主材。</small>
    <ul>
      <li v-for="road in roads" :key="road.id">
        <button v-if="open" type="button" :data-ferry-road="road.id" :disabled="busy || !!road.quote.error" @click="$emit('select', road.id)">
          <span><strong>{{ road.quote.mode === 'flight' ? '御剑去' : '前往' }}{{ road.name }}</strong><small>{{ formatLifeMonths(road.quote.remaining) }}</small></span>
          <small v-if="!compact">{{ road.opportunity }} · {{ road.material }}</small>
        </button>
        <p v-else><strong>{{ road.name }}</strong><small>{{ road.opportunity }} · {{ road.material }}</small></p>
        <small v-if="open && road.quote.error">{{ road.quote.error }}</small>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.ferry-roads { display: grid; gap: 5px; }
.ferry-roads > p, .ferry-roads > [role="status"] { color: #f1e5c9; }
.ferry-roads [role="status"] p { margin: 0; }
.ferry-roads [role="status"] :is(.ferry-break-feedback, .ferry-break-recoil) { margin-top: 5px; }
.ferry-break-recoil { color: #f4c2a5; }
.ferry-roads.compact [role="status"] { color: inherit; }
.ferry-roads.compact .ferry-break-recoil { color: #713c26; }
.ferry-roads ul { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.ferry-roads li > p, .ferry-roads button { padding: 6px 10px; border-inline-start: 2px solid #a68a58; }
.ferry-roads li > p { background: #e3c8910e; }
.ferry-roads button { display: grid; gap: 1px; background: #28392f; color: #f1e5c9; line-height: 1.35; }
.ferry-roads button:not(:disabled):is(:hover, :focus-visible) { background: #384838; }
.ferry-roads button span { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 10px; }
.ferry-roads small { display: block; line-height: 1.35; }
.ferry-roads.compact button { width: 100%; background: #e3d3ac; }
.ferry-roads.compact button:not(:disabled):is(:hover, :focus-visible) { background: #f6e7bd; }
</style>
