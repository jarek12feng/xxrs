<script setup lang="ts">
import type { estateGeneration } from "./seasons";

defineProps<{ hands: NonNullable<ReturnType<typeof estateGeneration>>; terrace: number[]; label?: string }>();
const emit = defineEmits<{ select: [] }>();
</script>

<template>
  <div class="estate-hands" :data-stage="hands.stage" :style="{ left: terrace[0] + '%', bottom: 100 - terrace[1] + '%' }" :role="label ? undefined : 'img'" :aria-label="label ? undefined : hands.text">
    <svg :viewBox="hands.frame" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <image href="/art/world-evolution/estate-apprentices-v1.png" width="1536" height="1024"/>
    </svg>
    <button v-if="label" type="button" class="estate-order-link" data-hotspot="revisit" :data-generation="hands.stage"
      :aria-description="hands.text" @click="emit('select')"><span>{{ label }}</span></button>
  </div>
</template>

<style scoped>
.estate-hands {
  position:absolute; transform:translateX(-50%);
  height:16%; aspect-ratio:.93; background:none; border:none; padding:0; box-shadow:none;
  pointer-events:none;
}
.estate-hands .estate-order-link {
  position:absolute; inset:0; width:100%; height:100%; padding:0; border:0;
  background:transparent; box-shadow:none; pointer-events:auto; cursor:pointer;
}
.estate-hands[data-stage="seedlings"] { height:11%; aspect-ratio:.97; }
.estate-hands[data-stage="measure"] { height:19%; aspect-ratio:.45; }
.estate-hands[data-stage="successors"] { height:17%; aspect-ratio:1.06; }
.estate-hands::before { content:""; position:absolute; inset:89% -3% -3%; background:radial-gradient(ellipse,#21190cbd,transparent 70%); }
svg { position:relative; display:block; width:100%; height:100%; overflow:hidden; filter:drop-shadow(1px 2px 2px #231b1199); }
span { position:absolute; bottom:100%; left:50%; transform:translateX(-50%); color:#ffe7b0; background:#14241eee; padding:4px 8px; white-space:nowrap; opacity:0; }
button:is(:hover,:focus-visible) span { opacity:1; }
</style>
