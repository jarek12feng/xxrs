<script setup lang="ts">
import { computed } from "vue";
import { trialBeat, trialCurrent } from "../combat";
import { wardSide } from "../combat/ward-opening";
import type { Duel } from "../high-realms/state";

const props = defineProps<{
  battle?: Duel | null;
  actions: readonly { id: string; text: string }[];
  locked: boolean;
  auto: boolean;
}>();
defineEmits<{ take: [id: string]; inspect: [] }>();
const beat = computed(() => props.battle?.source === "seals" ? trialBeat("seals", props.battle.turn) : undefined);
const current = computed(() => props.battle && trialCurrent(beat.value, props.battle.roll));
const phase = computed(() => props.battle?.source !== "seals" ? "rest"
  : beat.value?.impact ? "strike" : current.value?.answer === "ventFlow" ? "in" : current.value ? "out" : "wave");
// The visible targets come from the command list. Never roll another sign.
const targets = computed(() => props.actions.filter(a => a.id === "wardLeft" || a.id === "wardRight"));
const strength = computed(() => props.battle?.maxEnemy ? props.battle.enemy / props.battle.maxEnemy : 1);
const marks = [
  "M-14 -16H14 M0 -24V-9L-13 2V18H-5V6H5V18H13V2L0 -9 M-15 -8H-9 M9 -8H15 M-3 24H3",
  "M-13 -20H13V-10H-13V-2H13V8H-13V18H13 M0 -24V24 M-6 -16V-13 M6 12V15",
  "M-13 -17L0 -24L13 -17V-4L0 4L-13 -4Z M0 -24V22 M-7 -13L0 -8L7 -13 M-13 5V19L-6 14 M13 5V19L6 14",
  "M-14 -23H14V-15H-14V-6H14V2H-14V12H14 M0 -23V23 M-14 22L-7 18 M7 18L14 22",
  "M-13 -22V-11L0 -3L13 -11V-22 M0 -23V22 M-7 -19V-15H7V-19 M-14 1L0 9L14 1 M-14 11V21L-7 17 M14 11V21L7 17",
  "M-14 -22H14V-12H-14V-3H14 M0 -22V23 M-13 4H-6V16H-14V22 M13 4H6V16H14V22",
];
const positions = marks.map((mark,i) => ({
  mark, x: 280 + Math.cos(i*Math.PI/3)*184, y: 251 + Math.sin(i*Math.PI/3)*184,
  id: i === 0 ? "wardRight" : i === 3 ? "wardLeft" : "",
}));
const seals = computed(() => positions.map(p => {
  const target = p.id && targets.value.find(a => a.id === p.id);
  return {...p, frost: target && props.battle ? target.id === wardSide(props.battle.roll) ? "melt" : "ice" : ""};
}));
</script>

<template>
  <div class="six-seals" :data-phase="phase" data-actor="六印阵">
    <svg viewBox="0 0 560 560" aria-hidden="true" fill="none">
      <defs>
        <radialGradient id="sx-depth">
          <stop stop-color="#011f27" stop-opacity=".95"/><stop offset=".58" stop-color="#07292d" stop-opacity=".87"/>
          <stop offset=".8" stop-color="#064e51" stop-opacity=".46"/><stop offset="1" stop-color="#092b30" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="sx-aura">
          <stop stop-color="currentColor"/><stop offset=".35" stop-color="currentColor" stop-opacity=".48"/>
          <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="sx-gold" cx=".36" cy=".28" r=".73">
          <stop stop-color="#fffdeb"/><stop offset=".23" stop-color="#ffdf7d"/>
          <stop offset=".54" stop-color="#df8032"/><stop offset=".78" stop-color="#87301a"/>
          <stop offset=".91" stop-color="#bd5f24"/><stop offset="1" stop-color="#ffe7a2"/>
        </radialGradient>
        <linearGradient id="sx-brass" x2=".35" y2="1">
          <stop stop-color="#fff9cb"/><stop offset=".25" stop-color="#b67635"/>
          <stop offset=".5" stop-color="#feeab3"/><stop offset=".75" stop-color="#9d5623"/><stop offset="1" stop-color="#ffcf71"/>
        </linearGradient>
        <linearGradient id="sx-jade" x2=".7" y2="1">
          <stop stop-color="#92caba"/><stop offset=".23" stop-color="#276763"/>
          <stop offset=".53" stop-color="#143c40"/><stop offset=".78" stop-color="#08262c"/><stop offset="1" stop-color="#4e9083"/>
        </linearGradient>
        <filter id="sx-bloom" x="-70%" y="-70%" width="240%" height="240%">
          <feGaussianBlur stdDeviation="3.4"/>
        </filter>
        <g id="sx-notch" stroke="url(#sx-brass)" stroke-width="1.6">
          <path d="M-11 -219v-6m5 5v-6m6 6v-13m6 13v-6m5 7v-6" stroke="#f7d393"/>
          <path d="M-14 -213L-4 -214L0 -219L4 -214L14 -213" />
        </g>
        <path id="sx-cloud" d="M-35 0Q-28 -6 -21 -5C-34 -15 -15 -27 -9 -15C-8 -35 21 -29 15 -12C11 -5 -2 -11 5 -17Q8 -19 9 -15M-10 -8C-1 6 13 -4 20 -10Q26 -14 31 -7Q20 -10 16 -3Q7 6 -8 3Q-16 0 -21 3T-35 0Z"/>
        <g id="sx-frame">
          <path d="M-19 -46H19L22 -38L33 -33V32L24 38L19 46H-19L-24 38L-33 32V-33L-22 -38Z"
            fill="url(#sx-jade)" stroke="url(#sx-brass)" stroke-width="4"/>
          <path d="M-16 -39H16L27 -29V28L16 39H-16L-27 28V-29Z" stroke="#adceba" stroke-width="1.3"/>
          <path d="M-18 -30H18V30H-18Z" fill="#071e20" fill-opacity=".72" stroke="#d3ae62" stroke-width="1.6"/>
          <path v-for="side in [-1,1]" :key="side" :transform="'scale('+side+' 1)'"
            d="M-32 -25H-22V-16H-27V-20M-32 25H-22V16H-27V20M-24 -10V10M-5 -42L0 -50L5 -42L0 -34Z M-5 42L0 50L5 42L0 34Z"
            fill="#875222" stroke="#ffdc91" stroke-width="1.8"/>
        </g>
      </defs>
      <ellipse cx="280" cy="506" rx="248" ry="53" fill="url(#sx-aura)" color="#43e5ce" opacity=".48"/>
      <g transform="translate(280 503) scale(1 .16)" stroke="#98f4dd">
        <circle r="205" stroke-width="3"/><circle r="215" stroke-dasharray="26 7" stroke-width="2"/>
        <circle r="151" stroke-width="4" opacity=".7"/><circle r="108" stroke-width="7" stroke-dasharray="1 6"/>
      </g>
      <g transform="translate(280 251)">
        <circle r="272" fill="url(#sx-depth)"/>
        <g class="rim">
          <circle r="235" stroke="#f0bf69" opacity=".68"/>
          <circle r="218" stroke="#ecd599" stroke-width="2"/>
          <circle r="207" stroke="#92eddb" stroke-width="1.4"/>
          <use v-for="i in 36" :key="i" href="#sx-notch" :transform="'rotate('+i*10+')'"/>
        </g>
        <g v-for="i in 6" :key="i" :transform="'rotate('+i*60+')'">
          <use href="#sx-cloud" transform="translate(0 -182) scale(.98)" stroke="#d1e6c2" stroke-width="1.6"/>
          <path d="M-73 -144Q0 -104 73 -144M-47 -135Q0 -104 47 -135" stroke="#e1bc78" stroke-width="1.6"/>
          <path d="M-6 -136L0 -145L6 -136L0 -127Z" fill="#fae7a2"/>
          <g transform="rotate(30)">
            <path d="M0 -28Q56 -62 0 -156Q35 -78 0 -28" fill="currentColor" :opacity=".18+.49*strength"/>
            <path class="thread" d="M0 -28Q56 -62 0 -156" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="19 9 2 11"/>
            <path class="tip" d="M17 -83L26 -95L31 -81L25 -86Z" fill="#fff8cb"/>
          </g>
        </g>
        <circle class="rebound" :key="battle?.turn" r="116" stroke="currentColor" stroke-width="3"/>
        <circle r="97" stroke="url(#sx-brass)" stroke-width="2.4" stroke-dasharray="40 11"/>
        <circle r="87" stroke="#fbe3a5" stroke-width="7" stroke-dasharray="1.6 5"/>
        <circle r="76" stroke="#fff1b0" stroke-width="1.2"/>
        <circle class="flare" r="104" fill="url(#sx-aura)" color="#ffa92d"/>
        <circle r="45" fill="url(#sx-gold)" stroke="#fff7c1" stroke-width="3"/>
        <g class="mist" stroke="#ffedae" stroke-width="2">
          <path v-for="turn in [0,120,240]" :key="turn" :transform="'rotate('+turn+')'"
            d="M-53 23C-75 -26 -22 -83 29 -46C44 -35 41 -6 18 -11C7 -14 10 -30 20 -27Q25 -24 21 -20M-64 10Q-64 -31 -39 -49"/>
        </g>
        <path d="M-110 -4Q-48 -4 0 -36Q-45 1 -110 -4" fill="#ffeb94" opacity=".7"/>
        <g v-for="i in 19" :key="i" :transform="'rotate('+i*137+')'">
          <circle :cy="115+(i*43)%134" :r="1+i%3*.55" fill="#ffdd8f" class="spark" :style="{animationDelay: -i*.21+'s'}"/>
        </g>
      </g>
      <g v-for="(seal,i) in seals" :key="i" :transform="'translate('+seal.x+' '+seal.y+')'" :class="seal.frost">
        <circle r="74" fill="url(#sx-aura)" opacity=".68"/>
        <use href="#sx-frame" y="4" opacity=".7"/>
        <use href="#sx-frame"/>
        <path :d="seal.mark" stroke="currentColor" stroke-width="6" filter="url(#sx-bloom)"/>
        <path :d="seal.mark" stroke="#fff3b8" stroke-width="3.1" stroke-linejoin="round"/>
        <g v-if="seal.frost==='ice'">
          <path d="M-34 -29L-28 -49L-20 -43L-12 -55L-1 -47L14 -51L23 -41L35 -46L32 -16L24 -30L14 -13L10 -29L-9 -26L-14 -30L-20 -4L-26 -28Z"
            fill="#84e2ff" stroke="#edffff" stroke-width="1.8" opacity=".83"/>
          <path d="M-30 -43L-19 -31L-12 -53L-5 -33L14 -49L14 -15L22 -40L29 -29L34 -44M-29 -14L-27 12L-24 0M1 -48L6 -36L15 -46"
            stroke="white" stroke-width="2" fill="#cff7ff" opacity=".89"/>
        </g>
        <g v-if="seal.frost==='melt'" fill="#fff9ca">
          <path d="M-30 -36L-18 -47L-13 -40L-8 -43L-4 -34L-20 -39Z M14 -41L25 -39L32 -28Z"/>
          <path v-for="n in 3" :key="n" :transform="'translate('+(n-2)*22+' '+(n%2*10+50)+')'" d="M0 0Q-9 15 0 15Q9 15 0 0" class="drop"/>
        </g>
      </g>
    </svg>
    <button class="heart" aria-label="查看六印阵" :disabled="locked" @click="$emit('inspect')"></button>
    <template v-if="!auto">
      <button v-for="target in targets" :key="target.id" class="press" :class="target.id" :disabled="locked"
        :aria-label="'截'+target.text" @click="$emit('take',target.id)"></button>
    </template>
  </div>
</template>

<style scoped>
.six-seals {
  position:absolute;
  left:70%;
  top:52%;
  width:min(48%,60vh);
  aspect-ratio:1;
  transform:translate(-50%,-50%);
  pointer-events:none;
  color:#88ffe3;
}
.six-seals svg { display:block; width:100%; overflow:visible }
.six-seals button {position:absolute;pointer-events:auto; background:transparent; border:none; padding:0}
.six-seals button:is(:hover,:focus-visible):not(:disabled) {
  background:#fff1b313; outline:1px solid #fff2b8; box-shadow:0 0 22px #ffcb74c9;
}
.heart {left:40%;top:35%;width:20%;height:20%;border-radius:50%}
.press {top:34%;width:15%;height:22%}
.wardLeft {left:9.6%}
.wardRight {right:9.6%}
[data-phase="rest"] svg {filter:saturate(.6) brightness(.83)}
[data-phase="in"] {color:#ffcd73}
[data-phase="wave"] {color:#ffae6b}
[data-phase="in"] .tip {transform:translate(50px,-176px) rotate(180deg)}
[data-phase="strike"] .tip, [data-phase="wave"] .tip, [data-phase="rest"] .tip {display:none}
.rebound {opacity:.23}
[data-phase="wave"] .rebound {opacity:.9;stroke-width:6;stroke-dasharray:38 5}
.melt {color:#ffc347}
.ice {color:#adf5ff}
@media (prefers-reduced-motion: no-preference) {
  .rim {animation:turn-seal 105s linear infinite}
  .mist {animation:turn-seal 22s linear infinite reverse}
  .spark,.flare {animation:glint 2.7s ease-in-out infinite alternate}
  .thread {animation:flow-line 1.4s linear infinite}
  [data-phase="in"] .thread {animation-direction:reverse}
  [data-phase="rest"] .thread {animation:none}
  [data-phase="wave"] .rebound {animation:ripple 1.6s ease-out infinite}
  .drop {animation:glint .8s alternate infinite}
  @keyframes turn-seal { to {transform:rotate(360deg)} }
  @keyframes glint { from {opacity:.38} to {opacity:1} }
  @keyframes flow-line { to {stroke-dashoffset:-82} }
  @keyframes ripple { from {transform:scale(.5); opacity:1} to {transform:scale(2.05);opacity:.15} }
}
@media(max-width:850px) {
  .six-seals { top:56%;width:min(49%,32vh);left:71% }
}
</style>
