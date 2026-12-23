<script setup lang="ts">
import { computed, ref } from "vue";
import { packetMethod, type PacketMove } from "./wet-medicine";
const props = defineProps<{ ways: PacketMove[]; busy: boolean; cartOpen: boolean }>();
defineEmits<{ apply: [action: PacketMove] }>();
const parts: Record<PacketMove, string> = { partWater: "纸角的水珠", freeShoots: "篾背的细缝", nurseRoots: "叶下的白须" };
const selected = ref<PacketMove>();
const way = computed(() => selected.value && props.ways.includes(selected.value) ? selected.value : props.ways[0]);
const tried = ref<Partial<Record<PacketMove, boolean>>>({});
</script>

<template>
  <details class="wet-medicine">
    <summary>翻看秤旁的湿药包</summary>
    <small>救回整包就能换图，不耗灵草和年月。<template v-if="cartOpen">要接下坡的药车，须在换图前去。</template></small>
    <div v-if="ways.length > 1" class="parts" role="group" aria-label="翻看药包各处">
      <button v-for="part in ways" :key="part" :aria-pressed="part === way" :disabled="busy"
        @click="selected = part">{{ parts[part] }}</button>
    </div>
    <div v-if="way" :key="way" class="experiment">
      <svg viewBox="0 0 90 54" :class="{ tried: tried[way] }" aria-hidden="true">
        <path fill="#976e43" stroke="#f1ce87" d="M9 13L68 4 84 38 27 51Z"/>
        <path fill="#679770" stroke="#c4d590" d="M49 37Q20 34 12 17Q34 12 49 37Q30 12 47 5Q57 15 49 37Q59 7 76 11Q74 30 49 37"/>
        <path fill="none" stroke="#e7c88b" stroke-width="3" d="M20 11L40 48M29 10L50 46M44 8L54 27M56 30L63 43"/>
        <path v-if="way === 'freeShoots'" class="probe" d="M82 6L55 28" stroke-width="4" stroke="#ffe19a"/>
        <path v-else class="probe" fill="#a4e2ef" d="M60 9q-15 22 0 22q15 0 0-22"/>
      </svg>
      <p aria-live="polite">{{ tried[way] ? packetMethod(way).retry : packetMethod(way).clue }}</p>
      <button :disabled="busy" :class="{ last: way === 'freeShoots' }" @click="tried[way] = true">{{ packetMethod(way).test }}</button>
      <button :disabled="busy" @click="$emit('apply', way)">{{ packetMethod(way).use }}</button>
    </div>
  </details>
</template>

<style scoped>
.wet-medicine {padding:8px 12px;background:#342c1da6;border-inline-start:3px solid #c39b5a}
summary {color:#ffe0a6;cursor:pointer}
small {color:#bad9c3}
p {margin:6px 0;line-height:1.55}
.parts,.experiment {display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.wet-medicine .parts button[aria-pressed=true] {color:#fff1bb;box-shadow:inset 0 -3px #f6d487; font-weight:bold}
.experiment {grid-template-columns:1fr 1fr}
.experiment p {grid-column:1 / -1;padding-left:88px;min-height:48px}
.experiment svg {grid-area:1/1;width:78px;align-self:center}
.experiment p {grid-row:1}
.experiment .last {order:1}
@media(max-width:700px){.parts,.experiment{grid-template-columns:1fr}}
.probe {transform-origin:55px 28px}
.tried .probe {transform:rotate(-32deg)}
@media(prefers-reduced-motion:no-preference){.probe{transition:transform .32s}}
button {clear:both;margin:3px 5px 3px 0;padding:6px 10px}
</style>
