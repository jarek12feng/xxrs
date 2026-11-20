<script setup lang="ts">
import { computed, shallowRef, watch } from "vue";
import type { State } from "../world";
import type { CombatPhase } from "../scene2d/combat/sequence";
import { conclavePhase } from "./phases";

const props = defineProps<{ game: State; beat?: CombatPhase }>();
const current = computed(() => conclavePhase(props.game)?.seal);
const previous = shallowRef<typeof current.value>();
watch(() => props.game, (after, before) => {
  const last = before.conclave.duel, next = after.conclave.duel;
  if (last && next && next.turn === last.turn + 1) previous.value = conclavePhase(before)?.seal;
});
const seal = computed(() => props.beat ? previous.value : current.value);
const landed = computed(() => props.game.conclave.duel?.effect === seal.value?.move);
</script>
<template>
  <div v-if="seal" class="cheng-seal" aria-hidden="true" :data-sealed="seal.move"
    :data-beat="beat || 'ready'" :data-contact="beat ? (landed ? 'caught' : 'passed') : undefined">
    <i class="thread" /><i class="stone"><b/><b/></i>
  </div>
</template>
<style scoped>
.cheng-seal {
  position:absolute; inset:0; pointer-events:none; z-index:1;
  --ink:#77decd; --rim:#d2ffdf; --x:47%; --y:69%;
}
.cheng-seal[data-sealed="guard"] {--x:32%;--y:72%;}
.cheng-seal[data-sealed="discern"] {--x:40%;--y:63%;}
.thread {
  position:absolute; left:var(--x); right:33%; top:var(--y);
  height:2px; transform:rotate(-13deg); transform-origin:left;
  background:linear-gradient(90deg,var(--rim),var(--ink) 65%,transparent);
  box-shadow:0 1px 5px #388e84;
}
.stone {
  position:absolute; left:var(--x); top:var(--y); width:10%; height:4%;
  transform:translate(-50%,-50%); border:2px solid var(--ink); border-radius:50%;
  box-shadow:0 0 7px var(--ink),inset 0 0 9px #9affe277;
}
.stone b {position:absolute; width:39%; height:48%; top:24%; border:1px solid var(--rim); transform:skewX(-24deg);}
.stone b:first-child {left:5%;border-right:0;}
.stone b:last-child {right:5%;border-left:0;}
[data-beat="strike"][data-contact="caught"] .stone,
[data-beat="impact"][data-contact="caught"] .stone {--ink:#e4a265;--rim:#fff2c9;scale:.72 1.45;transform-origin:0 0;}
[data-contact="passed"]:is([data-beat="strike"],[data-beat="impact"]) .stone {border-style:dashed;opacity:.48;}
@media (max-width:900px) {
  .cheng-seal {--x:45%;--y:60%;}
  .cheng-seal[data-sealed="guard"] {--x:28%;--y:61%;}
  .cheng-seal[data-sealed="discern"] {--x:35%;--y:56%;}
}
@media (prefers-reduced-motion:no-preference) {
  [data-beat="ready"] .thread {animation:lay-line .34s ease-out both;}
  [data-beat="impact"][data-contact="passed"] .stone b:first-child {translate:-55% -30%;}
  [data-beat="impact"][data-contact="passed"] .stone b:last-child {translate:55% 30%;}
  .stone,.stone b {transition:scale .16s ease-out,opacity .2s,translate .22s ease-out;}
}
@keyframes lay-line {from {clip-path:inset(0 0 0 100%);} to {clip-path:inset(0);}}
</style>
