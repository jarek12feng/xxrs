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
function open() {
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
  draft.value
    .map((i) => {
      const p = point(i, plan.value!.objects.length);
      return p.x + "," + p.y;
    })
    .join(" "),
);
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
        <div ref="first" class="board" :class="plan.kind">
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
            <polyline
              :points="trail"
              stroke="#8fede4"
              stroke-width="1"
              fill="none"
            />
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
            :class="{ lit: draft.includes(i) }"
            @click="!ready && !disabled && draft.push(i)"
          >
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
          <button :disabled="!draft.length" @click="draft.pop()">撤一手</button>
          <button :disabled="!draft.length" @click="draft = []">重排</button>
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
svg {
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
  width: min(6em, 21vw);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 3px double #d6bd80;
  box-shadow: inset 0 0 1.8em #8cb7ae45;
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
.vessel i.spill {
  background: #aa5131;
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
