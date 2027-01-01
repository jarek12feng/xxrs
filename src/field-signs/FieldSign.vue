<script setup lang="ts">
import { computed, ref, watch, nextTick } from "vue";
import type { Activity } from "../chapter";
import type { State, Intent } from "../world";
import { initiationError } from "../initiation/rules";
import { findingIds, places, findingHere } from "./places";
import { observations } from "./observations";
import { readSign } from "./reading";

const props = defineProps<{ game:State; activity?: Activity; seedPosition?: { left:string; top:string }; scene:"opening"|"road"|"mat"|"valley"; busy:boolean }>();
const emit = defineEmits<{ act:[intent:Intent]; inspect:[] }>();
const open = ref(false);
const trigger = ref<HTMLButtonElement>();
const panel = ref<HTMLElement>();
const spot = computed(() => {
  const game = props.game;
  const id = findingIds.find(k => places[k].scene === props.scene && findingHere(game,k));
  if (!id) return;
  const action = `entry:${id}` as const;
  const learned = !!game.qiJourney.traces?.includes(id);
  if (!learned && initiationError(game, action)) return;
  const spot = { ...places[id], id, actionId:action, learned };
  if (id !== "eaveRain") return spot;
  const location = {
    work: "田埂", gather: "药畦", train: "演武台", study: "书案",
    meditate: "石座", rest: "榻", cultivate: "蒲团",
  }[props.activity ?? "cultivate"];
  return { ...spot, name: spot.name.replace("蒲团", location), clue: spot.clue.replace("蒲团", location) };
});
const observation = computed(() => spot.value && observations[spot.value.id]);
const tried = ref(false);
watch(() => spot.value?.id, () => { open.value=false; tried.value=false; });
const experiments = computed(() => {
  const found = spot.value;
  if (!found || found.learned) return [];
  const other = observation.value;
  const solve = { label: found.action, solves: true };
  if (!other) return [solve];
  const test = { label: other.experiment, solves: false };
  return other.tryFirst ? [test, solve] : [solve, test];
});
function experiment(solves: boolean) {
  if (props.busy || !spot.value || spot.value.learned) return;
  if (solves) emit('act',{type:'qiJourney',action:spot.value.actionId});
  else tried.value = true;
}
async function inspect() {
  emit("inspect");
  open.value=true;
  await nextTick();
  panel.value?.focus({preventScroll:true});
}
function onLeave(event:FocusEvent) {
  if (event.relatedTarget instanceof Node && !(event.currentTarget as HTMLElement).contains(event.relatedTarget)) open.value=false;
}
function close() {
  open.value=false;
  trigger.value?.focus({preventScroll:true});
}
</script>

<template>
  <div v-if="spot" class="sign-layer" @focusout="onLeave" @pointerdown.stop @keydown.esc.stop="close">
    <button ref="trigger" type="button" class="found-object" :style="spot.id === 'seedShell' && seedPosition ? seedPosition : { left:spot.x+'%', top:spot.y+'%' }"
      :class="{known:spot.learned}" :data-sign="spot.id" :aria-expanded="open" :aria-label="spot.name" :disabled="busy"
      @click="open ? close() : inspect()">
      <i v-if="spot.id==='seedShell'" class="split-seed" aria-hidden="true"></i>
      <svg v-else-if="spot.image==='shard'" viewBox="0 0 86 46" aria-hidden="true">
        <ellipse cx="40" cy="33" rx="34" ry="7" stroke="#c7f6fb" fill="none" opacity=".7"/>
        <path d="M9 37Q25 7 77 7L63 15L68 16L49 23L55 23Q36 34 9 37" fill="#edeed6" stroke="#7b9794"/>
        <path d="M3 40L69 11" stroke="#98aba4" stroke-width="2"/>
      </svg>
      <svg v-else-if="spot.image==='twig' || spot.image==='chip'" viewBox="0 0 86 46" aria-hidden="true">
        <path d="M4 36L52 15L42 13L76 6L53 23L56 17L8 42Z" :fill="spot.image==='chip'?'#becfd2':'#b58b4e'" stroke="#49351e" stroke-width="2"/>
        <path d="M8 38L69 10" stroke="#fff2ba" stroke-width="2"/>
        <path v-if="spot.image==='twig'" d="M28 30L20 9Q32 17 28 30 M39 22Q55 31 63 25Q51 37 39 22" fill="#97ae5e" stroke="#62512c"/>
      </svg>
      <img v-else :src="'/art/items/'+spot.image+'.webp'" alt=""/>
      <span>{{ spot.name }}</span>
    </button>
    <section v-if="open" class="reading" ref="panel" role="region" :aria-label="spot.name" tabindex="-1" :class="{right:spot.x<50}">
      <strong>{{ spot.name }}</strong>
      <p role="status">{{ spot.learned ? spot.result : tried && observation ? observation.response : spot.clue }}</p>
      <p v-if="spot.learned" class="gift">{{ readSign(game,spot.id) }}</p>
      <button v-for="choice in experiments" :key="choice.label" type="button"
        :disabled="busy" :class="{ tried: !choice.solves && tried }" @click="experiment(choice.solves)">{{ choice.label }}</button>
      <button type="button" @click="close">{{ spot.learned ? '收心' : '先不动它' }}</button>
    </section>
  </div>
</template>
<style scoped>
.sign-layer { position:absolute; inset:0; pointer-events:none; z-index:6; }
.found-object { position:absolute; width:clamp(54px,5.5vw,100px); aspect-ratio:1.32; transform:translate(-50%,-50%);
  padding:0; border:0; background:none; box-shadow:none; pointer-events:auto; cursor:pointer; }
.found-object :is(svg,img) { width:90%; height:90%; object-fit:contain; filter:drop-shadow(1px 3px 2px #271b15b0) }
.split-seed { display:inline-block; width:8px; height:6px; border-radius:80% 20%; background:#fff2ab; box-shadow:0 0 5px 2px #ffc555,0 0 14px 5px #ffd86795; }
.known .split-seed { background:#bde887; box-shadow:0 0 6px #dbef91; }
.found-object img { width:72% }
.found-object span { opacity:0; white-space:nowrap; position:absolute; left:50%; top:98%; transform:translateX(-50%);
  color:#fff4d2; background:#132621ed; border-radius:4px; padding:3px 6px; font-size:14px; }
.found-object:is(:hover,:focus-visible) span { opacity:1 }
.found-object:is(:hover,:focus-visible) :is(img,svg) { filter:drop-shadow(0 0 7px #ffda77) }
.reading { pointer-events:auto; position:absolute; width:min(340px,45%); bottom:16%; left:5%;
  background:linear-gradient(135deg,#132e2afc,#112823f5); border:1px solid #b59965; box-shadow:0 4px 18px #07151299;
  padding:15px; color:#f8edd1; font-size:clamp(14px,1.06vw,19px); line-height:1.6; max-height:60%; overflow:auto; }
.reading.right {left:auto;right:6%}
[data-sign="seedShell"][aria-expanded="true"] span { visibility:hidden; }
@media (min-width: 980px) {
  [data-sign="seedShell"] + .reading {
    left: 48%;
    right: auto;
    transform: translateX(-50%);
    width: min(29%, 340px);
    box-sizing: border-box;
    bottom: 14%;
  }
}
.reading strong,.gift {color:#f9d58d}
.reading p {margin:6px 0}
.reading button {margin:4px 6px 0 0; padding:7px; border:1px solid #b3a06e; color:#fff5d8; background:#2c5344; cursor:pointer}
.reading button.tried { background:#183431; color:#e1d3bb; }
@media(prefers-reduced-motion:no-preference) {
  .found-object:not(.known) :is(img,svg) {animation:stir 3.8s ease-in-out 3}
  @keyframes stir { 40% {transform:translateY(-5%) rotate(-6deg)} 55% {transform:rotate(4deg)} }
}
</style>
