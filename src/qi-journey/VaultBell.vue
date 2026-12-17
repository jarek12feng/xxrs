<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue';
import type { State } from '../world';
import type { SoundCue } from '../sound-cues';
import { bellActions, bellPlan, bellProbe, type BellAction } from './vault-bell';
import { passagePlan } from './passage';
import { springRoots } from "../arena/spring-seeds";
import { qiPower } from './rules';

const props = defineProps<{ game: State; busy: boolean; active: string }>();
const emit = defineEmits<{ inspect: []; choose: [key: BellAction]; sound: [cue: SoundCue] }>();
const rim = useId();
const bell = ref<HTMLButtonElement>();
const detail = ref<HTMLElement>();
const open = ref(false);
const probe = ref<BellAction>();
const reading = computed(() => probe.value && bellPlan(props.game, probe.value));
const vigor = computed(() => probe.value && passagePlan(props.game, probe.value, qiPower(props.game).hp).vigor);
const sounds = { "bell:edge": "stone-echo", "bell:root": "water-drop", "bell:hollow": "vault-bronze" } as const;
function close() {
  open.value = false;
  probe.value = undefined;
}
function dismiss() {
  close();
  bell.value?.focus({preventScroll:true});
}
async function inspect() {
  if (open.value) return dismiss();
  emit("inspect");
  emit("sound","vault-bronze");
  open.value = true;
  await nextTick();
  detail.value?.focus({preventScroll:true});
}
function touch(key: BellAction) {
  probe.value = key;
  emit("sound",sounds[key]);
}
watch(() => props.active, id => { if (id) close(); });
watch(() => props.game, close);
</script>
<template>
  <button type="button" ref="bell" class="vault-bell" :aria-expanded="open" aria-label="查看石台边的残钟"
    :disabled="busy" @click="inspect">
    <svg viewBox="0 0 100 112" aria-hidden="true" :data-probe="probe">
      <defs>
        <linearGradient :id="rim">
          <stop stop-color="#332e20"/><stop offset=".2" stop-color="#887647"/><stop offset=".38" stop-color="#b9a068"/>
          <stop offset=".62" stop-color="#516854"/><stop offset="1" stop-color="#242c28"/>
        </linearGradient>
      </defs>
      <ellipse cx="52" cy="103" rx="44" ry="7" fill="#0b1310" opacity=".75"/>
      <path d="M14 103 20 25M86 103 81 23M6 29 92 23" stroke="#332820" stroke-width="10"/>
      <path d="M12 100 18 22M84 100 79 20M6 25 92 19" stroke="#8d7852" stroke-width="3"/>
      <path d="M13 19 22 32M22 20 13 35M76 14 85 29M84 15 76 30" stroke="#bba978" stroke-width="2"/>
      <g class="tongue">
        <path d="M49 23V93" stroke="#d9b277" stroke-width="5"/>
        <circle cx="49" cy="94" r="5" fill="#b68848"/>
      </g>
      <path d="M40 42 Q36 19 49 37 Q65 17 60 42" fill="none" stroke="#9d885c" stroke-width="5"/>
      <path d="M25 86 Q31 81 32 50 Q33 37 49 37 Q68 37 68 52 Q68 73 76 86 L57 82 54 73 48 80 39 78Z"
        :fill="'url(#'+rim+')'" stroke="#322d22" stroke-width="2"/>
      <path d="M32 51 Q49 55 68 51 M32 56 Q49 60 68 56 M29 73 41 70 49 74 58 70 70 74 M41 39 40 51 M58 39 59 51"
        fill="none" stroke="#e1c383" stroke-width="1.7"/>
      <path d="M34 77 39 68 35 62 44 53" stroke="#252b25" fill="none" stroke-width="2"/>
      <path class="moss" d="M80 19 Q94 38 72 46 T78 72 Q95 92 76 103 M84 30Q58 25 59 43" stroke="#87984f" stroke-width="4" fill="none"/>
      <g class="echo" stroke="#ffe5ad" fill="none" stroke-width="2"><path d="M19 49Q9 62 18 73 M81 48Q91 61 83 73"/></g>
    </svg>
    <span>残钟</span>
  </button>
  <section v-if="open" class="bell-reading" aria-label="残钟与石像" tabindex="-1" ref="detail" @keydown.esc.stop.prevent="dismiss">
    <header><strong>台沿残钟</strong><button type="button" aria-label="离开残钟" @click="dismiss">×</button></header>
    <p v-if="springRoots(game)">钟底的青苔撑开了一道裂缝。巩砚的车辕上也有这么一道。</p>
    <p v-else>钟下没有风。石像每移一步，钟舌就往回摆一下。</p>
    <div class="touch">
      <button type="button" v-for="key in bellActions" :key="key" :aria-pressed="key === probe"
        :disabled="busy" @click="touch(key)">{{ bellProbe(key) }}</button>
    </div>
    <div aria-live="polite">
      <template v-if="reading && probe">
        <p>{{ reading.sign }}</p>
        <p v-if="reading.source" class="source">{{ reading.source }}</p>
        <p v-if="reading.error">{{ reading.error }}</p>
        <button v-else type="button" class="commit" :disabled="busy" @click="emit('choose', probe)">
          {{ reading.label }}过阵 · 开战气势 {{ vigor }}
          <small>{{ reading.cost }}</small>
        </button>
      </template>
      <p v-else class="source">可反复试探。借钟过阵后便要迎战，不能再走石台。</p>
    </div>
  </section>
</template>
<style scoped>
.vault-bell { position:absolute; left:26%; top:68%; width:clamp(60px,7.5%,128px); transform:translate(-50%,-50%); padding:0; border:0; background:none; pointer-events:auto; cursor:pointer; }
.vault-bell svg { display:block; width:100%; filter:drop-shadow(2px 3px 2px #1d201ac9); }
.vault-bell span { position:absolute; top:97%; left:50%; transform:translateX(-50%); visibility:hidden; white-space:nowrap; color:#f9dfac; padding:2px 7px; background:#14291eeb; }
.vault-bell:is(:hover,:focus-visible) span { visibility:visible; }
.vault-bell:is(:hover,:focus-visible) svg { filter:drop-shadow(0 0 5px #efda94); }
.echo { opacity:.45; }
[data-probe="bell:root"] .moss { stroke:#c4e98b; }
@media(prefers-reduced-motion:no-preference) {
  .tongue { transform-origin:49px 23px; animation:sway 4.8s ease-in-out infinite; }
  .echo { animation:resound 4.8s ease-out infinite; transform-origin:center; }
  [data-probe="bell:edge"] .tongue, [data-probe="bell:hollow"] .echo { animation-duration:1.8s; }
  @keyframes sway { 0%,42%,100% {transform:rotate(0)} 8% {transform:rotate(-14deg)} 19% {transform:rotate(9deg)} 30% {transform:rotate(-4deg)} }
  @keyframes resound { 0%,9%,34%,100% {opacity:0} 10% {opacity:.9; transform:scale(.87)} 34% {transform:scale(1.32)} }
}
.bell-reading { position:absolute; z-index:3; pointer-events:auto; right:4%; bottom:13%; width:min(370px,37%); box-sizing:border-box; max-height:75%; overflow:auto;
  line-height:1.5; padding:12px 16px; color:#f4eacf; background:#10251ff7; border:1px solid #bb995f; box-shadow:0 8px 24px #151812ab; }
header,.touch { display:flex; gap:7px; align-items:center; justify-content:space-between; }
strong { color:#f8d898; font-size:1.12em; }
.bell-reading p { margin:7px 0; }
.bell-reading button { background:#203d32; color:#f4eacf; border:1px solid #a99565; cursor:pointer; padding:6px 8px; }
header button { padding:1px 9px; }
.touch button { flex:1; }
.bell-reading button:is(:hover,:focus-visible,[aria-pressed=true]) { background:#406451; border-color:#f1d287; }
.source { color:#b0e1cb; }
.bell-reading .commit { width:100%; color:#ffe1a1; }
small { display:block; font-size:.88em; color:#efe9d4; margin-top:4px; }
@media(max-width:900px) { .bell-reading {width:min(345px,91%); bottom:8%; font-size:14px;} }
</style>
