<script setup lang="ts">
import { computed } from "vue";
import { formatLifeMonths } from "../progression";
import type { State, Intent } from "../world";
import { tidePause } from "./retreat";
const props = defineProps<{ game: State; planned: number; busy: boolean; also?: string }>();
const emit = defineEmits<{ act: [intent: Intent]; shore: [] }>();
const offer = computed(() => tidePause(props.game, props.planned));
</script>

<template>
  <section class="tide-pause" :class="{ paper: !planned }" v-if="offer" aria-label="潮尺与出关">
    <template v-if="offer.kind === 'wait'">
      <strong>古渡潮尺 · {{ formatLifeMonths(offer.months) }}后露出石道{{ also ? " · 同收" + also + "近讯" : "" }}</strong>
      <span v-if="offer.misses">按下方清修时长，出关就赶不上这一潮了。</span>
      <button
        type="button"
        :disabled="busy"
        @click="
          emit('act', {
            type: 'advance',
            activity: 'cultivate',
            months: offer.months,
          })
        "
      >
        候潮清修 · 最多 {{ formatLifeMonths(offer.months) }} ·
        {{ offer.gain ? "修为 +" + offer.gain : "积累未满一点" }}
      </button>
      <small
        >约 {{ formatLifeMonths(offer.exitAge).replace("年", "岁") }} 出关，余寿
        {{ formatLifeMonths(offer.remaining) }}。遇事即停。探潮另备灵石
        {{ offer.cost.stones }}、灵草 {{ offer.cost.herbs }}。</small
      >
    </template>
    <template v-else>
      <strong>古渡潮尺 · {{ offer.left ? "石道已露" : "浅探只余本月" }}</strong>
      <span>{{
        offer.shallow.error ||
        (offer.deep.error ? "只来得及浅探。" : "深浅两路都能往返。")
      }}</span>
      <button type="button" :disabled="busy" @click="emit('shore')">
        到潮隙口看水线 · 不耗月
      </button>
    </template>
  </section>
</template>

<style scoped>
.tide-pause {
  display: grid;
  gap: 4px;
  padding: 8px 12px;
  margin: 6px 0;
  border-left: 3px solid #88c9bf;
  background: linear-gradient(95deg, #33736c52, transparent);
  color: #dae9dc;
  line-height: 1.45;
}
.tide-pause strong {
  color: #f2d799;
}
.tide-pause button {
  margin: 0;
  text-align: left;
  padding: 6px 10px;
  color: #e3f7ec;
  background: #244a41;
  border: 1px solid #709d87;
}
.tide-pause button:hover {
  background: #336558;
}
.tide-pause small {
  font-size: 13px;
}
.tide-pause.paper, .tide-pause.paper strong { color:#42351a; }
</style>
