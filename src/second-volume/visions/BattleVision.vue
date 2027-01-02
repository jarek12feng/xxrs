<script setup lang="ts">
import { computed, defineAsyncComponent } from "vue";
import type { State } from "../../world";
import { guardianFor } from "../../combat/guardians";
import { visibleBeat, type subjects } from "./encounter";
const props = defineProps<{ game: State; name: string; kind: keyof typeof subjects; companion: boolean }>();
defineEmits<{ inspect: [] }>();
const scenes = {
  gate: defineAsyncComponent(() => import("./GateVision.vue")),
  echo: defineAsyncComponent(() => import("./EchoVision.vue")),
  storm: defineAsyncComponent(() => import("./StormVision.vue")),
  forge: defineAsyncComponent(() => import("./ForgeVision.vue")),
  relic: defineAsyncComponent(() => import("./RelicVision.vue")),
  foundation: defineAsyncComponent(() => import("./FoundationVision.vue")),
};
const guardian = computed(() => guardianFor(props.name,
  props.game.high?.trip?.place === "thunderWell" ? "spine" : props.game.high?.duel?.source ?? props.game.second?.duel?.source));
const beat = computed(() => visibleBeat(props.game));
const banks = computed(() => props.name === "双岸雷潮" && props.game.high?.trip?.place !== "thunderWell"
  && props.game.high?.duel?.source !== "spine");
</script>
<template>
  <button class="battle-vision" :class="{banks, guarded: guardian}" :data-actor="name" :data-phase="beat.phase"
    :aria-label="'查看' + (guardian?.name ?? name)" @click="$emit('inspect')">
    <component :is="scenes[kind]" :game="game" :name="name" :turn="beat.turn"
      :phase="beat.phase" :remaining="beat.remaining" aria-hidden="true"
      v-bind="kind === 'echo' ? { companion } : kind === 'storm' ? { banks, reversed: beat.reversed } : {}"/>
    <img v-if="guardian" class="guardian" :src="'/art/' + guardian.art + '.webp'" :alt="guardian.name" />
  </button>
</template>
<style scoped>
.volume-view.second .view-field button.battle-vision {
  position:absolute; left:71%; top:52%; width:min(48%, 62vh); height:auto; aspect-ratio:520/480;
  transform:translate(-50%,-50%); padding:0; border:0; box-shadow:none; background:none;
  cursor:help; outline:none;
}
.guarded :deep(svg) { opacity:.42; }
.guardian {
  pointer-events:none; position:absolute; left:7%; bottom:12%; width:86%; height:75%;
  object-fit:contain; object-position:bottom; filter:drop-shadow(0 5px 5px #08171cba);
}
.guarded[data-phase="impact"] .guardian { filter:drop-shadow(0 0 8px #ffcd76b0); }
.battle-vision :deep(svg) { display:block; pointer-events:none }
.volume-view.second .view-field button.battle-vision:focus-visible { outline:1px solid #ffe3a7; outline-offset:-6px }
.volume-view.second .view-field button.banks { left:66%; top:47%; width:65%; height:62%; aspect-ratio:auto }
@media (max-height:680px), (max-width:1120px) {
  .volume-view.second .view-field button.battle-vision:not(.banks) { width:min(45%,49vh); top:56% }
}
@media (max-width:850px) {
  .volume-view.second .view-field button.battle-vision:not(.banks) { width:min(49%,34vh); top:55% }
}
</style>
