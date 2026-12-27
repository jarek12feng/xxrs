<script setup lang="ts">
import { sealPlan } from "./seal-art";
import { heartAt } from "./heart";
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import { computed, watch } from "vue";
import { sealSituation } from "./seal-trial";
import type { State } from "../world";
import type { NascentSetback } from './setback-feedback';
import { characterArt, heroArt, itemArt } from "../presentation/art";
const props = defineProps<{ game: State; setback?: NascentSetback | null }>();
const n = computed(() => props.game.nascentSoul);
const playback = useActorPlayback<"trial" | "pearl" | "channel">();
const plan = computed(() => sealPlan(props.game));
const pearlImage = itemArt("spiritPearl");
watch(() => props.game, (next, before) => {
  const old = before.nascentSoul;
  const current = next.nascentSoul;
  const prior = old.trial;
  const trial = current.trial;
  const phase = current.attempt?.phase;
  if (trial?.turn === prior?.turn && phase === old.attempt?.phase) return;
  playback.stop();
  // During an echo only a successful use of the pearl can open another seal.
  const openedInEcho = prior && sealSituation(before)?.pearl &&
    (trial ? trial.turn === prior.turn + 1 && trial.seals > prior.seals : current.trialWon && !old.trialWon);
  if (openedInEcho) playback.play([{ value: "pearl", durationMs: 800 }]);
  else if (trial && trial.turn !== prior?.turn) playback.play([{ value: "trial", durationMs: 800 }]);
  else if (phase !== undefined && phase !== old.attempt?.phase)
    playback.play([{ value: "channel", durationMs: 800 }]);
});
const field = computed(() => sealSituation(props.game));
const phase = computed(() => n.value.attempt?.phase ?? -1);
const echo = computed(() => heartAt(props.game)?.move);
const seals = computed(
  () => n.value.trial?.seals ?? (n.value.trialWon ? 6 : 0),
);
const marks = Array.from({ length: 6 }, (_, i) => ({
  x: 160 + Math.cos((i * Math.PI) / 3 - Math.PI / 2) * 125,
  y: 160 + Math.sin((i * Math.PI) / 3 - Math.PI / 2) * 125,
}));
</script>
<template>
  <div
    class="practice-world"
    :class="{
      unstable: !!n.attempt && n.attempt.stability <= 3,
      recovering: !n.attempt && game.injury > 0 && n.failures > 0,
    }"
    :data-phase="phase"
  >
    <div
      v-if="n.land !== 'none'"
      class="ground-ring"
      :class="{ protected: n.protection !== 'none' }"
      aria-hidden="true"
    ></div>
    <img
      class="seated-hero"
      :src="characterArt(heroArt(game), 'meditate')"
      alt="你在静室盘膝行功"
    />
    <div
      v-if="n.trial"
      :key="n.trial.turn"
      class="trial-pressure"
      :class="[`pressure-${field?.phase}`, {'phase-arriving':playback.frame.value==='trial' || playback.frame.value==='pearl'}]"
      aria-hidden="true"
    ></div>
    <div v-if="playback.frame.value === 'pearl'" class="seal-pearl" aria-hidden="true">
      <img :src="pearlImage" alt="" />
    </div>
    <svg
      v-if="n.trial || n.trialWon"
      class="six-seals"
      viewBox="0 0 320 320"
      role="img"
      :aria-label="`六道禁印，已破${seals}印`"
    >
      <circle
        cx="160"
        cy="160"
        r="125"
        fill="none"
        stroke="currentColor"
        stroke-dasharray="4 12"
      />
      <g
        v-for="(mark, i) in marks"
        :key="i"
        :class="{ broken: i < seals, exposed: field && i >= seals && i < seals + field.exposed }"
        :data-seal="i + 1"
        :data-broken="i < seals"
      >
        <path :d="`M ${mark.x} ${mark.y - 21} l 21 21 l -21 21 l -21 -21 Z`" />
        <text :x="mark.x" :y="mark.y + 6" text-anchor="middle">
          {{ i + 1 }}
        </text>
      </g>
    </svg>
    <div
      v-if="n.attempt"
      :key="phase"
      class="channeling-flow"
      :class="[`phase-${phase}`, {'phase-arriving':playback.frame.value==='channel'}]"
      aria-hidden="true"
    >
      <i></i><i></i><i></i><b></b>
    </div>
    <svg v-if="echo" :key="echo" class="heart-echo" :data-heart="echo"
      viewBox="0 0 128 108" role="img" :aria-label="({box:'青石丹匣',ferry:'失约的渡口',blade:'照玄剑影',needle:'温蘅的针匣',leaf:'离照莲脉'})[echo]">
      <ellipse cx="64" cy="89" rx="55" ry="8" opacity=".4" />
      <g v-if="echo === 'ferry'">
        <path d="M12 61h90l11-6-17 17H26L12 61Zm18 0q8-41 31-9v9m-13-20h26q13 0 14 20M16 78h24m22 3h42M20 25v56M8 45l23-4" />
      </g>
      <path v-else-if="echo === 'blade'" d="m32 74 67-56 14-4-7 15-67 54Zm-8-10 21 29M14 96l17-17M9 91l10 10M50 71l45-43" />
      <path v-else-if="echo === 'leaf'" d="M64 89V45m0 33Q28 82 11 32q38 2 53 46Q82 30 117 32 99 81 64 78Zm-9-17Q40 44 64 11q24 35 9 50M30 48l28 25m40-25L70 73" />
      <g v-else>
        <path d="M16 60h95v26H16zm0 0 8-30h79l8 30M57 60v8h14v-8M20 54h88" />
        <path v-if="echo === 'needle'" stroke="#98e0ba" d="M40 45l6-10m5 10 5-10m6 10 5-10M83 39Q106 9 80 13T64 22" />
        <path v-else d="M50 59v-6l8-5V34h12v14l8 5v6M54 34h20" />
      </g>
    </svg>
    <div class="preparation-objects" aria-label="静室药匣">
      <figure v-if="n.marrow">
        <img src="/art/items/vial.webp" alt="封存归潮灵髓的药瓶" />
        <figcaption>归潮灵髓 ×{{ n.marrow }}</figcaption>
      </figure>
      <figure v-if="game.lizhao.reagent">
        <img src="/art/items/vial-refined.webp" alt="离照定性辅药瓶" />
        <figcaption>定性辅药 ×{{ game.lizhao.reagent }}</figcaption>
      </figure>
      <figure v-if="n.pills">
        <img src="/art/items/clarity-pill.webp" alt="封存化婴丹的青瓷丹瓶" />
        <figcaption>化婴丹 ×{{ n.pills }}</figcaption>
      </figure>
      <span v-if="n.attempt" class="consumed-pill">化婴丹已服 · 丹瓶收空</span>
      <figure v-else-if="setback" class="consumed-pill"><img src="/art/items/clarity-pill.webp" alt="上次行功用尽的空丹瓶" /><figcaption>旧丹瓶已空 · 旧丹不返</figcaption></figure>
    </div>
    <div class="practice-readout" aria-live="polite">
      <template v-if="n.trial"
        ><strong>六印禁室 · 第{{ n.trial.turn + 1 }} / 6轮</strong
        ><span
          >护体 {{ n.trial.body }} · 心神 {{ n.trial.mind }} · 丹元
          {{ n.trial.power }}</span
        ><span>{{ field?.pressure }} 已破 {{ seals }} / 6 印</span>
        <span v-if="n.trial.anchors !== undefined">直破末印须先稳住两处 · 护体{{n.trial.anchors & 1 ? '已稳' : '未稳'}} · 守神{{n.trial.anchors & 2 ? '已稳' : '未稳'}}</span>
        <span v-if="plan && n.trial.turn < (plan.form === 'breath' ? 2 : 3)">{{ plan.source }} · {{ plan.clue }}</span></template
      >
      <template v-else-if="n.attempt"
        ><strong>{{ ["化丹归元", "守识凝形", "内外相合"][phase] }}</strong
        ><span
          >丹元 {{ n.attempt.flow }} · 心神 {{ n.attempt.spirit }} · 稳定
          {{ n.attempt.stability }}</span
        ><span>{{
          ["丹元散入经脉", "心神收拢，婴形渐聚", "婴形与外护相应"][phase]
        }}</span
        ><b v-if="n.attempt.stability <= 3"
          >灵流散乱 · 留意余力与稳定</b
        ></template
      >
      <template v-else-if="setback"><strong>{{setback.title}}</strong><span>{{setback.history}}</span><span>伤势 {{game.injury}} · {{setback.preparation}}</span></template>
      <template v-else-if="game.injury && n.failures"
        ><strong>调息养伤</strong
        ><span>伤势 {{ game.injury }} · 灵地与药路仍在</span></template
      >
      <template v-else
        ><strong>{{ n.trialWon ? "六印已解" : "静室待启" }}</strong
        ><span
          >{{
            n.land === "none"
              ? "灵地尚待整备"
              : n.land === "shared"
                ? "合作灵地已备"
                : "旧静室阵纹已校准"
          }}
          ·
          {{
            n.protection === "none"
              ? "护持未定"
              : n.protection === "array"
                ? "外护阵已设"
                : "轮值护持已约定"
          }}</span
        ></template
      >
    </div>
  </div>
</template>
<style scoped>
.practice-world {
  position: absolute;
  inset: 0;
  pointer-events: none;
  /* Match the 1280×720 background's cover crop, not viewport percentages. */
  container-type: size;
  --room-width: max(100cqw, 177.7778cqh);
  --room-height: max(56.25cqw, 100cqh);
  --seat-x: calc(50% - var(--room-width) * .105);
  --seat-y: calc(50% + var(--room-height) * .115);
}
.seated-hero {
  position: absolute;
  left: var(--seat-x);
  top: var(--seat-y);
  transform: translate(-50%, -100%);
  height: auto;
  width: calc(var(--room-width) * .26);
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 12px 10px #0008);
}
.heart-echo {
  position:absolute; left:12%; top:33%; width:11%;
  fill:none; stroke:#fae9b8; stroke-width:2; stroke-linecap:round;
  filter:drop-shadow(0 2px 3px #131526) drop-shadow(0 0 8px #ffe590);
}
@media (prefers-reduced-motion:no-preference) {
  .heart-echo { animation:memory-arrives .6s ease-out both }
  @keyframes memory-arrives { from {opacity:0; transform:translateY(6px)} }
}
@media (max-width:900px) { .heart-echo {display:none} }
.seal-pearl {
  position: absolute;
  left: calc(var(--seat-x) + var(--room-width) * .06);
  top: calc(var(--seat-y) - var(--room-height) * .145);
  width: clamp(32px, 4vw, 65px);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  pointer-events: none;
  animation: echo-pearl .8s ease-out both;
}
.seal-pearl img {
  width: 100%;
  filter: drop-shadow(0 0 9px #c8ffe7);
}
.seal-pearl::after {
  content: "";
  position: absolute;
  inset: 17%;
  border-radius: 50%;
  border: 1px solid #d2ffeb;
  box-shadow: 0 0 10px #d2ffeb;
  animation: echo-ring .8s ease-out both;
}
@keyframes echo-pearl {
  0%, 100% { opacity: 0; transform: translateY(16%); }
  30%, 65% { opacity: 1; transform: translateY(0); }
}
@keyframes echo-ring {
  0%, 25% { opacity: 0; scale: .65; }
  45% { opacity: .95; }
  100% { opacity: 0; scale: 2.8; }
}
@media (prefers-reduced-motion: reduce) {
  .seal-pearl { display: none; }
}
.ground-ring {
  position: absolute;
  left: var(--seat-x);
  top: calc(var(--seat-y) - var(--room-height) * .025);
  transform: translate(-50%, -50%);
  width: calc(var(--room-width) * .26);
  height: calc(var(--room-height) * .085);
  border: 2px solid #c7c2a278;
  border-radius: 50%;
  box-shadow:
    0 0 20px #e4d18c33,
    inset 0 0 20px #efdca433;
}
.ground-ring.protected {
  border: 3px double #b9edce;
  box-shadow:
    0 0 30px #99e4b755,
    inset 0 0 30px #99e4b733;
}
.trial-pressure {
  position: absolute;
  left: 23%;
  bottom: 27%;
  width: 30%;
  height: 45%;
  border-radius: 50%;
  background: radial-gradient(ellipse at bottom, #e9ab4c44, transparent 65%);

}
.trial-pressure.pressure-echo {
  background: radial-gradient(ellipse at top, #90cce04d, transparent 65%);
}
.trial-pressure.pressure-opening {
  border: 2px dashed #ead7a199;
  background: radial-gradient(ellipse, #ecd99f22, transparent 65%);
}
.six-seals {
  position: absolute;
  left: var(--seat-x);
  top: var(--seat-y);
  transform: translate(-50%, -100%);
  width: calc(var(--room-width) * .32);
  height: calc(var(--room-height) * .51);
  color: #e4c882;
  overflow: visible;
}
.six-seals path {
  fill: #1b392fe6;
  stroke: currentColor;
  stroke-width: 2;
}
.six-seals text {
  fill: #fff2cf;
  font-size: 17px;
}
.six-seals g {
  transition:
    opacity 0.5s,
    filter 0.5s;
}
.six-seals .exposed path { stroke: #ffedbc; stroke-width: 4; stroke-dasharray: 14 3; filter: drop-shadow(0 0 4px #efcf86); }
.six-seals .broken {
  opacity: 0.2;
  filter: grayscale(1);
}
.six-seals .broken path {
  stroke-dasharray: 5 10;
}
.channeling-flow {
  position: absolute;
  left: 27%;
  bottom: 31%;
  width: 22%;
  height: 34%;
  color: #e9c976;

}
.channeling-flow i {
  position: absolute;
  inset: 20% 14%;
  border: 3px solid currentColor;
  border-left-color: transparent;
  border-radius: 50%;
  transform: rotate(28deg);
  box-shadow: 0 0 14px currentColor;
}
.channeling-flow i + i {
  transform: rotate(-28deg);
  inset: 32% 5%;
}
.channeling-flow i + i + i {
  inset: 40% 20%;
  transform: rotate(90deg);
}
.channeling-flow.phase-1 {
  color: #a6dcf1;
}
.phase-1 i {
  inset: 0 20% 55%;
}
.phase-1 b,
.phase-2 b {
  position: absolute;
  inset: 30% 38% 25%;
  border-radius: 45%;
  background: radial-gradient(ellipse, #fff6c9b0, transparent 70%);
  box-shadow: 0 0 30px #d5e9ba75;
}
.channeling-flow.phase-2 {
  color: #bee4bc;
}
.phase-2 i {
  inset: 0 -12%;
  border-style: double;
}
.unstable .channeling-flow {
  color: #e39172;
  opacity: 0.7;
}
.recovering .seated-hero {
  filter: saturate(0.45);
}
.preparation-objects {
  position: absolute;
  left: 6%;
  bottom: 23%;
  display: flex;
  gap: 8px;
  max-width: 22%;
  align-items: end;
}
.preparation-objects figure {
  margin: 0;
  text-align: center;
  max-width: 90px;
}
.preparation-objects img {
  width: 58px;
  height: 70px;
  object-fit: contain;
}
.preparation-objects figcaption,
.consumed-pill {
  font-size: 12px;
  background: #10281ee8;
  padding: 4px;
  color: #fff1cb;
}
.practice-readout {
  position: absolute;
  left: 5%;
  bottom: 5%;
  width: 47%;
  padding: 12px 16px;
  background: #10291eea;
  border-left: 2px solid #cfb77d;
  color: #f6e8cb;
  display: grid;
  gap: 6px;
  font-size: 14px;
}
.practice-readout strong {
  font-size: 19px;
}
.practice-readout b {
  color: #ffd9a8;
}
@keyframes phase-arrive {
  from {
    opacity: 0.25;
    transform: scale(0.85);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}
@media (max-width: 900px) {
  .channeling-flow {
    bottom: 46%;
    height: 25%;
  }
  .preparation-objects {
    bottom: 48%;
    left: 2%;
  }
  .practice-readout {
    bottom: 46%;
    left: 54%;
    width: 40%;
    padding: 8px;
    font-size: 12px;
  }
  .practice-readout strong {
    font-size: 14px;
  }
}
.phase-arriving{animation:phase-arrive .8s ease-out}
</style>
