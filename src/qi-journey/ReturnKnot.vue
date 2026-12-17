<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { yuCartMemory } from "../expedition/cart-history";
import type { State } from "../world";

const props = defineProps<{ game: State; busy: boolean }>();
const memory = computed(() => yuCartMemory(props.game));
const opened = ref(false);
watch(() => props.game, () => { opened.value = false; });
</script>
<template>
  <div v-if="memory" class="old-binding">
    <button type="button" :disabled="busy" :aria-expanded="opened" @click="opened = !opened">
      <svg viewBox="0 0 100 42" aria-hidden="true">
        <path d="M1 31Q80 -7 59 26C36 54 36 -9 63 10Q92 35 37 27T99 13" fill="none" stroke="#d29855" stroke-width="5"/>
        <path d="M1 31Q80 -7 59 26C36 54 36 -9 63 10Q92 35 37 27T99 13" fill="none" stroke="#ffdb91" stroke-dasharray="3 4" stroke-width="3"/>
      </svg>
      {{ opened ? "把归程簿递还郁青" : "翻看簿脊上那截旧篓绳" }}
    </button>
    <p v-if="opened" role="status">郁青把簿子翻了个面。「{{ memory.home }}」</p>
  </div>
</template>
<style scoped>
.old-binding button { display:flex; gap:8px; align-items:center; }
.old-binding svg { width:58px; flex:none; }
.old-binding p { color:#ffe2a7; margin:6px 0; line-height:1.65; }
</style>
