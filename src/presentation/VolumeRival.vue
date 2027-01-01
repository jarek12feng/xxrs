<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import type { Move } from "../combat/types";
import { hasTechniqueSheets } from "../scene2d/combat/rival-poses";
import { volumeRivalSheet } from "./volume-rival";

const props = defineProps<{
  name: string;
  portrait: string;
  tell?: Move;
  turn: number;
  effect?: string;
}>();
const sheet = computed(() => volumeRivalSheet(props.name, props.portrait, props.tell));
const strike = ref<string>();
const swing = ref<HTMLElement>();
const quick = ref(false);
const live = computed(() => sheet.value?.startsWith("/art/realm-duels/"));

// A single exchange can replace the entire scene. Finish the visible stroke
// before dispatch in that case too, without guessing the result of the fight.
async function exchange(fast: boolean) {
  if (!live.value || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  quick.value = fast;
  strike.value = sheet.value;
  await nextTick();
  const animation = swing.value?.getAnimations?.()[0];
  if (animation) await animation.finished.catch(() => {});
  strike.value = undefined;
}
defineExpose({ exchange });

// The stroke belongs to the committed turn. Loading mid-battle or replacing
// an opponent must never replay an attack or reveal a concealed response.
watch(
  () => [props.name, props.turn, sheet.value] as const,
  ([name, turn], [lastName, previous, outgoing]) => {
    strike.value = !live.value && name === lastName && turn === previous + 1 && props.effect
      ? outgoing : undefined;
  },
);
</script>

<template>
  <b v-if="sheet" class="volume-rival" :data-stance="tell" :class="{ primed: live && tell && hasTechniqueSheets(name) }" aria-hidden="true">
    <i class="wind-up" :style="{backgroundImage:'url('+sheet+')'}" />
    <i v-if="strike" ref="swing" :key="turn" class="swing" :class="{ live, quick }"
       :style="{backgroundImage:'url('+strike+')'}" @animationend.self="strike=undefined" />
  </b>
  <img v-else :src="portrait" alt="" />
</template>

<style scoped>
.volume-rival {
  position:absolute; inset:0; container-type:size;
  pointer-events:none;
}
.volume-rival i {
  position:absolute; left:50%; bottom:0; translate:-50% 0;
  height:min(100cqh, 164cqw); aspect-ratio:2;
  background:no-repeat 0 0 / 200% 200%;
}
[data-stance=guard] .wind-up {background-position:100% 0}
[data-stance=strike] .wind-up {background-position:100% 100%}
[data-stance=discern] .wind-up {filter:drop-shadow(12px -2px 1px #a1d8e373)}
.volume-rival.primed .wind-up {background-position:100% 0}
.swing {display:none}
@media (prefers-reduced-motion:no-preference) {
  .volume-rival:has(.swing) .wind-up {visibility:hidden}
  .volume-rival .swing {display:block; animation:exchange .43s step-end both}
  .volume-rival .swing.live {animation-duration:.31s}
  .volume-rival .swing.live.quick {animation-duration:.16s}
}
@keyframes exchange {
  0% {background-position:0 0}
  18% {background-position:100% 0}
  44% {background-position:0 100%}
  77%,100% {background-position:100% 100%}
}
</style>
