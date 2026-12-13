<script setup lang="ts">
import { computed, ref } from "vue";
import type { Move } from "../combat";
import { treasures, type Treasure } from "../equipment";
import type { State } from "../world";
import { auxiliaryScenes, auxiliaryTrial } from "./auxiliary-trial";

const props = defineProps<{ game: State; item: Treasure; busy: boolean }>();
const moves = { guard: "守势", strike: "反击", discern: "辨影" } as const;
const chosen = ref<Move>();
const result = computed(() => chosen.value && auxiliaryTrial(props.game, props.item, chosen.value));
</script>

<template>
  <details class="trial" :aria-label="treasures[item].name + '试器'">
    <summary>试器 · 不耗年月</summary>
    <p>{{ auxiliaryScenes[item].cue }}</p>
    <div class="moves">
      <button v-for="(label, move) in moves" :key="move" :disabled="busy"
        :aria-pressed="chosen === move" @click="chosen = move">{{ label }}</button>
    </div>
    <output :key="chosen" :class="{ resonant: result?.correct }">
      {{ result?.text }}
      <strong v-if="result?.changes">本器 · {{ result.changes }}</strong>
    </output>
  </details>
</template>

<style scoped>
.trial { border-top: 1px solid #99845980; margin-top: .6rem; padding-top: .5rem; }
summary { cursor: pointer; color: #ffdc99; }
.moves { display: flex; flex-wrap: wrap; gap: .25rem; margin: .5rem 0; }
.trial .moves button {
  flex: 1; margin: 0; padding: .4rem .2rem; min-width: 3em;
  color: #f9eac7; background: #182e28; border: 1px solid #988967;
}
.trial .moves button[aria-pressed="true"] { color: #ffecae; border-color: #eed09a; background: #375747; }
.trial .moves button:focus-visible { outline: 2px solid #ffecae; outline-offset: 1px; }
output, strong { display: block; line-height: 1.6; }
strong { color: #ffdc99; }
.resonant { border-left: 2px solid #8bd1b9; padding-left: .6rem; color: #c5f4df; }
@media (prefers-reduced-motion: no-preference) {
  .resonant { animation: resonate .65s ease-out; }
  @keyframes resonate { from { background: #76cdac4d; } to { background: transparent; } }
}
</style>
