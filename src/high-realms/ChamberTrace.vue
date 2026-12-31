<script setup lang="ts">
import { computed, ref } from "vue";
import type { State } from "../world";
import { tracePlan } from "./chamber-trace";

const props = defineProps<{ game: State; hint: string; disabled: boolean }>();
const emit = defineEmits<{ move: [action: string] }>();
const plan = computed(() => tracePlan(props.game));
const panel = ref<HTMLDialogElement>();
const draft = ref<number[]>([]);
const ready = computed(() => draft.value.length === plan.value?.length);
const levels = computed(
  () =>
    plan.value?.levels.map(
      (base, i) => base + draft.value.filter((x) => x === i).length,
    ) ?? [],
);
const first = ref<HTMLElement>();
const strike = ref(-1);
function touch(i: number) {
  if (ready.value || props.disabled) return;
  strike.value = i;
  draft.value.push(i);
}
function open() {
  strike.value = -1;
  draft.value = [];
  panel.value?.showModal();
  first.value?.querySelector("button")?.focus();
}
function submit() {
  const t = plan.value;
  if (!t || !ready.value || props.disabled) return;
  panel.value?.close();
  emit("move", "rubbing-" + t.key + "-" + draft.value.join(""));
}
function point(i: number, n: number) {
  if (plan.value?.key === "inkstone")
    i = ["北峰", "东峰", "南峰", "西峰"].indexOf(plan.value.objects[i]!);
  const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
  return { x: 50 + 38 * Math.cos(angle), y: 50 + 36 * Math.sin(angle) };
}
const trail = computed(() =>
  draft.value.map((i) => point(i, plan.value!.objects.length)),
);
const echoes: Record<string, string> = {
  灯芯: "M12 22 Q6 16 15 5 Q16 13 21 15 Q23 23 16 23 M6 24 Q16 30 26 24 M16 27 V30",
  船影: "M2 19 Q15 23 30 17 L25 24 H8 Z M16 19 V3 L25 15 L16 17 M6 28 H23",
  人影: "M12 9 A4 4 0 1 1 20 9 A4 4 0 1 1 12 9 M14 13 L10 17 L5 23 L12 21 L10 28 H23 L20 20 L27 23 L18 13",
  平刺: "M4 18 L24 13 L30 16 L24 19 H4 M10 11 V24",
  挑锋: "M3 26 Q19 17 27 3 Q24 19 4 28 M5 17 L15 27",
  回剑: "M26 7 Q1 7 6 23 Q12 32 26 19 L22 27 M26 19 L18 18",
  横: "M4 17 L27 14 L29 16 L6 19 Z",
  竖: "M13 4 L18 6 L16 29 L14 24 Z",
  点: "M12 10 Q25 17 19 22 Q14 21 12 10",
};
</script>
<template>
  <template v-if="plan">
    <button data-trace-open :disabled="disabled" @click="open">
      {{ plan.name }} · 试排<span>{{ hint }}</span>
    </button>
    <Teleport to="body">
      <dialog ref="panel" class="chamber" :aria-label="plan.name" @keydown.stop>
        <header>
          <strong>{{ plan.name }}</strong
          ><button @click="panel?.close()">收手　×</button>
        </header>
        <p>{{ plan.clue }}</p>
        <small v-if="plan.memory">{{ plan.memory }}</small>
        <div ref="first" class="board" :class="[plan.kind, plan.key]">
          <svg
            v-if="plan.kind === 'walk'"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <ellipse
              cx="50"
              cy="50"
              rx="38"
              ry="36"
              stroke="#d6bd8066"
              stroke-dasharray="2 1"
              fill="none"
            />
            <g v-for="(p, n) in trail.slice(1)" :key="n">
              <line
                :x1="trail[n]!.x"
                :y1="trail[n]!.y"
                :x2="p.x"
                :y2="p.y"
                stroke="#72d9ce"
                stroke-width=".85"
                pathLength="1"
              />
              <circle
                v-if="n === draft.length - 2 && strike >= 0"
                r="1.6"
                fill="#ffe8ad"
              >
                <animateMotion
                  dur=".42s"
                  fill="freeze"
                  :path="
                    'M' +
                    trail[n]!.x +
                    ' ' +
                    trail[n]!.y +
                    ' L' +
                    p.x +
                    ' ' +
                    p.y
                  "
                />
              </circle>
            </g>
          </svg>
          <button
            v-for="(name, i) in plan.objects"
            :key="name"
            :data-touch="i"
            :aria-label="name"
            :aria-disabled="ready || disabled"
            :style="
              plan.kind === 'walk'
                ? {
                    left: point(i, plan.objects.length).x + '%',
                    top: point(i, plan.objects.length).y + '%',
                  }
                : {}
            "
            :class="{ lit: draft.includes(i), latest: draft.at(-1) === i }"
            @click="touch(i)"
          >
            <i
              v-if="strike === i"
              :key="draft.length"
              aria-hidden="true"
              class="ripple"
            ></i>
            <svg
              v-if="plan.kind === 'echo'"
              viewBox="0 0 32 32"
              aria-hidden="true"
              class="glyph"
            >
              <path v-if="echoes[name]" :d="echoes[name]" />
              <g v-else>
                <circle
                  cx="16"
                  cy="16"
                  r="13"
                  stroke-dasharray="12 3 2 3"
                  :stroke-width="name === '外环' ? 3 : 1"
                />
                <circle
                  cx="16"
                  cy="16"
                  r="7"
                  :stroke-width="name === '内环' ? 3 : 1"
                />
                <path v-if="name === '锁轴'" d="M16 2V30 M2 16H30" />
              </g>
            </svg>
            <span v-if="plan.kind === 'share'" class="vessel">
              <i
                :class="{ spill: levels[i]! > plan.capacity }"
                :style="{
                  height:
                    Math.min(100, (100 * levels[i]!) / plan.capacity) + '%',
                }"
              ></i>
              <b>{{ levels[i]! > plan.capacity ? "溢" : levels[i] }}</b>
            </span>
            {{ name }}
          </button>
        </div>
        <div class="order" aria-live="polite">
          <span
            v-for="n in plan.length"
            :key="n"
            :class="{ filled: n <= draft.length }"
            >{{ plan.objects[draft[n - 1]!] || "·" }}</span
          >
        </div>
        <p class="cost">{{ hint }}</p>
        <footer>
          <button
            :disabled="!draft.length"
            @click="
              strike = -1;
              draft.pop();
            "
          >
            撤一手
          </button>
          <button
            :disabled="!draft.length"
            @click="
              strike = -1;
              draft = [];
            "
          >
            重排
          </button>
          <button
            data-trace-commit
            :disabled="disabled || !ready"
            @click="submit"
          >
            落印取拓
          </button>
        </footer>
      </dialog>
    </Teleport>
  </template>
</template>
<style scoped>
button[data-trace-open] span {
  display: block;
  font-size: 0.86em;
  color: #c8e7d5;
  margin-top: 0.14em;
}
button[data-trace-open] {
  text-align: left;
  padding: 0.42em 0.65em;
  color: #ffe4a8;
  background: linear-gradient(115deg, #2a5149, #132b2b);
  border: 1px solid #b99c61;
  border-radius: 4px;
  cursor: pointer;
}
button[data-trace-open]:hover,
button[data-trace-open]:focus-visible {
  background: #52603f;
  outline: 1px solid #ffdc91;
}
.chamber {
  color: #fff0cd;
  background: radial-gradient(ellipse at 50% 44%, #1b4849ef, #0b1f26fa 70%);
  border: 1px solid #cbb479;
  padding: 1em 1.3em;
  border-radius: 8px;
  width: min(31em, 91vw);
  max-height: 90vh;
  box-sizing: border-box;
  font: clamp(14px, 1.22vw, 20px)/1.5 system-ui;
}
.chamber::backdrop {
  background: #03121369;
}
header,
footer,
.board,
.order {
  display: flex;
  gap: 0.6em;
  align-items: center;
  justify-content: center;
}
.chamber header,
.chamber footer {
  font: inherit;
  margin: 0;
  padding: 0;
  min-height: 0;
  height: auto;
  border: 0;
  background: transparent;
}
.chamber header {
  justify-content: space-between;
  border-bottom: 1px solid #cbb47970;
  padding-bottom: 0.6em;
}
header strong {
  font: 1.4em serif;
  letter-spacing: 0.2em;
}
p {
  margin: 0.6em 0;
}
small,
.cost {
  color: #a5e1d6;
}
.chamber button {
  font: inherit;
  padding: 0.35em 0.65em;
  border: 1px solid #baa9769c;
  border-radius: 5px;
  background: #102631;
  color: inherit;
  cursor: pointer;
}
.chamber button:disabled {
  opacity: 0.48;
  cursor: default;
}
.chamber button:hover:not(:disabled),
.chamber button:focus-visible {
  outline: 2px solid #f9e4ad;
  background: #68502f;
}
.board {
  position: relative;
  height: min(25vh, 13em);
  margin: 0.65em auto;
  gap: 1em;
}
.board button {
  position: relative;
  font: 1.1em serif;
}
.chamber .lit {
  background: #1e5052;
  border-color: #7cd7ca;
  box-shadow: 0 0 1.2em #63e1d545;
}
.walk {
  width: min(21em, 100%);
  height: min(30vh, 15em);
}
.walk svg {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
}
.walk button {
  position: absolute;
  transform: translate(-50%, -50%);
  border-radius: 2em;
  white-space: nowrap;
}
.echo button {
  width: min(6em, 21vw, 23vh);
  padding: 0;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 3px double #d6bd80;
  box-shadow: inset 0 0 1.8em #8cb7ae45;
}
.glyph {
  display: block;
  margin: 0 auto 0.2em;
  width: 38%;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
}
.chamber .latest {
  color: #ffe6a1;
  border-color: #ffd288;
  box-shadow:
    0 0 1em #f5bd5544,
    inset 0 0 1em #ecb55035;
}
.ripple {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
}
.heavenScale .vessel i {
  background: linear-gradient(#fae6ae, #946230);
}
.thunderWell .vessel i {
  background: linear-gradient(#ece6ff, #624b9e);
}
.chamber .vessel i.spill {
  background: #aa5131;
}
@media (prefers-reduced-motion: no-preference) {
  .ripple {
    border: 2px solid #ffe6a0;
    animation: echo 0.52s ease-out both;
  }
  .share .ripple {
    animation-name: infuse;
  }
  .vessel i {
    transition: height 0.34s ease-out;
  }
  .walk line {
    stroke-dasharray: 1;
    animation: trace 0.42s ease-out;
  }
  .order .filled {
    animation: ink 0.3s ease-out;
  }
}
@keyframes echo {
  to {
    scale: 1.36;
    opacity: 0;
  }
}
@keyframes infuse {
  from {
    inset: 0 45% 95%;
    background: #fff5cb;
  }
  to {
    inset: 65% 47% 30%;
    opacity: 0;
  }
}
@keyframes trace {
  from {
    stroke-dashoffset: 1;
  }
}
@keyframes ink {
  from {
    translate: 0 -0.25em;
    color: white;
  }
}
@media (prefers-reduced-motion: reduce) {
  .walk circle {
    display: none;
  }
}
.share button {
  display: grid;
  gap: 0.7em;
  justify-items: center;
  width: 25%;
}
.vessel {
  display: grid;
  align-items: center;
  position: relative;
  height: min(6em, 14vh);
  width: 2.6em;
  border: 1px solid #e7d59d99;
  border-top: none;
  border-radius: 0 0 1.2em 1.2em;
  overflow: hidden;
}
.vessel i {
  position: absolute;
  bottom: 0;
  width: 100%;
  background: linear-gradient(#78e3dc92, #3481a157);
}
.vessel b {
  position: relative;
}
.order {
  gap: 0.25em;
}
.order span {
  flex: 1;
  text-align: center;
  background: #081b1eb5;
  padding: 0.35em 0;
  min-width: 0;
  font-size: 0.95em;
  color: #aaa;
  border-bottom: 1px solid #9d9f7f8f;
}
.order .filled {
  color: #ffe7a2;
  border-color: #f3cc7a;
}
.cost {
  font-size: 0.92em;
}
footer button:last-child {
  background: #e7c487;
  color: #202419;
  margin-left: auto;
}
footer button:last-child:hover:not(:disabled),
footer button:last-child:focus-visible {
  color: #fff;
}
</style>
