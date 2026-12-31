<script setup lang="ts">
import type { Board } from "./model";
import { computed, ref, watch } from "vue";
const props = defineProps<{
  device: NonNullable<Board["diagram"]>;
  actions: Board["actions"];
}>();
const emit = defineEmits<{ move: [number] }>();
const origin = ref(-1);
const pulse = ref(0);
const changed = ref<number[]>([]);
const stream = ref("");
// Draw only the footsteps the player has already laid. Rebuild on undo or load.
const steps = computed(() => {
  const d = props.device;
  if (d.kind !== "grid" || d.jump) return [];
  const cells: number[] = [];
  d.cells.forEach((c, i) => {
    if (c.value != null && c.value >= 0) cells[c.value] = i;
  });
  return cells.slice(1).map((to, n) => {
    const from = cells[n]!;
    return { from, to, x: (from % 4) + 0.5, y: (from >> 2) + 0.5 };
  });
});
// Compare committed positions so keyboard moves, rollback and borrowed moves
// leave the same traces. No effects on a saved board's initial render.
watch(
  () => props.device,
  (next, prev) => {
    origin.value = -1;
    if (prev.kind !== next.kind) return;
    const delta = next.cells.flatMap((c, i) => {
      const old = prev.cells[i];
      return old && (c.lit !== old.lit || c.value !== old.value) ? [i] : [];
    });
    if (!delta.length) return;
    pulse.value++;
    changed.value = delta;
    stream.value = "";
    if (next.kind === "water" && delta.length === 2) {
      const [a, b] = delta as [number, number];
      const rising = next.cells[a]!.value! > prev.cells[a]!.value!;
      const x = (i: number) => 50 + (i - 1) * 32;
      const from = x(rising ? b : a),
        to = x(rising ? a : b);
      stream.value = `M${from} 21 C${from} -4 ${to} -4 ${to} 21`;
    }
  },
);
function directs(i: number) {
  const { kind } = props.device;
  if (kind === "valves" || kind === "rings")
    return props.actions.some((a) => a.id === i) ? i : -1;
  if (kind === "water" && origin.value >= 0) {
    const id = origin.value * 3 + i;
    return props.actions.some((a) => a.id === id) ? id : -1;
  }
  if (kind === "grid") {
    if (!props.device.jump)
      return props.actions.some((a) => a.id === i) ? i : -1;
    if (origin.value < 0) return -1;
    const jump = props.device.cells[i]!.lit;
    return props.actions.some(
      (a) => a.id === (origin.value < 0 ? i : origin.value * 16 + i),
    ) && !jump
      ? origin.value < 0
        ? i
        : origin.value * 16 + i
      : -1;
  }
  if (kind === "ferry") {
    const j = origin.value;
    const code = j < 0 ? i * 6 : Math.min(i, j) * 5 + Math.max(i, j);
    return props.actions.some((a) => a.id === code) ? code : -1;
  }
  return -1;
}
function pickable(i: number) {
  if (props.device.kind === "water")
    return props.actions.some((a) => Math.floor(a.id / 3) === i);
  if (props.device.kind === "grid")
    return (
      !!props.device.jump &&
      props.device.cells[i]!.lit &&
      props.actions.some((a) => a.id >> 4 === i)
    );
  if (props.device.kind === "ferry")
    return props.actions.some(
      (a) => a.id % 5 === i || Math.floor(a.id / 5) === i,
    );
  return false;
}
function pick(i: number) {
  const id = directs(i);
  if (id >= 0) emit("move", id);
  else origin.value = origin.value === i ? -1 : i;
}
</script>
<template>
  <div class="device" :class="device.kind">
    <svg
      v-if="steps.length"
      class="constellation"
      viewBox="0 0 4 4"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <line
        v-for="p in steps"
        :key="p.from + '-' + p.to"
        :x1="p.x"
        :y1="p.y"
        :x2="(p.to % 4) + 0.5"
        :y2="(p.to >> 2) + 0.5"
        vector-effect="non-scaling-stroke"
        pathLength="1"
      />
    </svg>
    <svg
      v-if="device.kind === 'water' && stream"
      class="stream"
      :key="pulse"
      viewBox="0 0 100 24"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path :d="stream" pathLength="1" />
      <path :d="stream" pathLength="1" class="droplets" />
    </svg>
    <template v-if="device.kind === 'ferry'">
      <small class="shore far">彼岸</small
      ><small class="shore near">此岸</small>
      <i
        class="lamp"
        :class="{ away: device.away, out: device.extinguished }"
        aria-hidden="true"
      />
    </template>
    <div
      v-for="(cell, i) of device.cells"
      :key="i"
      class="piece"
      :class="{
        on: cell.lit,
        marked: cell.value !== undefined && cell.value >= 0,
      }"
      :style="{ '--amount': cell.ticks ?? cell.value ?? 0 }"
    >
      <b
        v-if="changed.includes(i) && ['valves', 'rings'].includes(device.kind)"
        :key="pulse"
        class="surge"
        aria-hidden="true"
      ></b>
      <svg
        v-if="device.kind === 'rings' || device.kind === 'valves'"
        class="rim"
        viewBox="-40 -40 80 80"
        aria-hidden="true"
      >
        <g v-if="device.kind === 'rings'">
          <path
            v-for="j in 5"
            :key="j"
            :transform="'rotate(' + (j - 1) * 72 + ')'"
            d="M-3 -34L0 -39L3 -34Z"
            :class="{ tick: cell.value === j - 1 }"
          />
        </g>
        <g v-else>
          <path d="M-26 -18A32 32 0 0 1 26 -18 M-26 18A32 32 0 0 0 26 18" />
          <path
            v-if="changed.includes(i)"
            :key="pulse"
            class="wave"
            pathLength="1"
            d="M-39 0Q-30 -1 -30 -6A31 31 0 0 1 30 -6Q30 -1 39 0"
          />
        </g>
      </svg>
      <b
        v-if="cell.target !== undefined"
        class="waterline"
        :class="{ aligned: cell.value === cell.target }"
        :style="{ bottom: cell.target * 100 + '%' }"
        aria-hidden="true"
      ></b>
      <small
        v-if="device.kind === 'grid' && !device.jump && cell.value! > 0"
        class="footfall"
        aria-hidden="true"
        >{{ cell.value }}</small
      >
      <template v-if="device.kind === 'scales'">
        <svg
          viewBox="0 0 170 78"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <path d="M65 71H105M76 70L85 21L94 70" />
          <g class="beam">
            <path d="M18 26L85 21L152 26M18 26L4 51H32ZM152 26L138 51H166Z" />
            <circle cx="85" cy="21" r="4" fill="#ecd394" />
          </g>
        </svg>
        <span>{{ cell.label }}</span
        ><small>{{
          cell.value === 0 ? "平" : cell.value === 1 ? "左沉" : "右沉"
        }}</small>
      </template>
      <template v-else>
        <i aria-hidden="true">
          <svg
            v-if="device.kind === 'rings'"
            class="reflection"
            viewBox="0 0 32 80"
          >
            <path
              d="M16 0L22 10L18 54L28 60L18 60L16 80L14 60L4 60L14 54L10 10Z"
              fill="#e9eac6"
            />
          </svg>
        </i>
        <small
          v-if="device.kind === 'valves'"
          class="current"
          :class="{ flowing: cell.lit }"
          >{{ cell.lit ? "流" : "止" }}</small
        >
        <span>{{ cell.label }}</span>
        <svg
          v-if="device.kind === 'ferry'"
          viewBox="0 0 30 30"
          class="wisp"
          aria-hidden="true"
        >
          <circle cx="15" cy="6" r="5" />
          <path d="M11 12H19L27 26L20 22L22 30H8L10 22L3 26Z" />
        </svg>
        <button
          v-if="pickable(i) || directs(i) >= 0"
          type="button"
          :class="{
            chosen: origin === i,
            target: origin >= 0 && directs(i) >= 0,
          }"
          :aria-label="
            (actions.find((a) => a.id === directs(i))?.name ?? '') +
              (device.kind === 'valves'
                ? cell.lit
                  ? '，有水'
                  : '，已止'
                : '') || '选中' + cell.label
          "
          @click="pick(i)"
        />
      </template>
    </div>
  </div>
</template>
<style scoped>
.device.ferry {
  position: relative;
  gap: clamp(5px, 1.8vw, 32px);
  padding-inline: 3em;
}
.device.ferry .piece {
  display: flex;
  align-items: center;
  padding: 0.2em;
  white-space: nowrap;
}
.wisp {
  width: 1.3em;
  fill: #e9dcad;
}
.on .wisp {
  fill: #9dffeb;
}
.shore {
  position: absolute;
  left: 0.4em;
  color: #eee1b1;
}
.near {
  bottom: 0.35em;
}
.far {
  top: 0.35em;
}
.lamp {
  position: absolute;
  right: 1em;
  bottom: 12%;
  width: 0.82em;
  height: 1.5em;
  background: radial-gradient(#fff5b8, #ec7a2d);
  box-shadow: 0 0 13px #ffc447;
  border-radius: 60% 40% 45% 50%;
  transition: bottom 0.52s ease;
}
.lamp.out {
  background: #28393a;
  border: 1px solid #99aaa3;
  box-shadow: none;
}
.lamp.away {
  bottom: 68%;
}
.reflection {
  position: absolute;
  width: 44%;
  height: 90%;
  left: 28%;
  top: 5%;
  opacity: 0.5;
}
.current {
  position: absolute;
  top: 98%;
  font-size: 0.65em;
  line-height: 1.4;
  color: #ddcfad;
}
.flowing {
  color: #92ffef;
}
.valves .on:after {
  content: "";
  position: absolute;
  left: 40%;
  width: 20%;
  height: 40%;
  top: 1%;
  background: linear-gradient(transparent, #7cfbfc);
  border-radius: 100%;
  animation: flow 1.5s linear infinite;
}
@keyframes flow {
  from {
    translate: 0 -20%;
    opacity: 0;
  }
  45% {
    opacity: 0.84;
  }
  to {
    translate: 0 160%;
    opacity: 0;
  }
}

.device .piece button {
  position: absolute;
  inset: 0;
  z-index: 2;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  border-radius: inherit;
  min-height: 0;
}
.device .piece button:is(:hover, :focus-visible, .chosen, .target) {
  outline: 2px solid #ffdf92;
  box-shadow: inset 0 0 12px #fed77088;
}
.device .piece button.chosen {
  outline-color: #95ffde;
}
.device {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0.45em auto;
  gap: 1em;
  isolation: isolate;
}
.piece {
  position: relative;
  display: grid;
  place-items: center;
  color: #bed6cd;
  transition:
    color 0.32s,
    background-color 0.32s,
    box-shadow 0.32s;
}
.piece span {
  z-index: 1;
  text-shadow: 0 1px 4px #021616;
}
.valves,
.rings {
  padding: 1em 0;
  position: relative;
}
.valves:before,
.rings:before {
  content: "";
  position: absolute;
  inset: 48% 5%;
  background: linear-gradient(90deg, transparent, #d4ba80, transparent);
  height: 3px;
  box-shadow: 0 0 9px #99ffed77;
  z-index: -1;
}
.valves .piece,
.rings .piece {
  width: clamp(40px, 4.6vw, 72px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(#294c47, #091818);
  border: 2px double #9b895a;
  font-size: 1.2em;
}
.valves i,
.rings i {
  position: absolute;
  inset: 5%;
  border-radius: 50%;
  border: 3px dashed #695a39;
  transition:
    transform 0.5s cubic-bezier(0.2, 0.84, 0.33, 1.2),
    border-color 0.25s;
}
.valves i:after,
.rings i:after {
  content: "";
  position: absolute;
  top: -5px;
  left: 44%;
  width: 7px;
  height: 7px;
  background: #f2d295;
  transform: rotate(45deg);
}
.valves .on,
.rings .on,
.grid .on {
  color: #fff9c8;
  background-color: #287674;
  background-image: radial-gradient(#24817f, #052929);
  box-shadow:
    inset 0 0 14px #53f7d999,
    0 0 16px #71ffe273;
}
.valves .on i {
  transform: rotate(90deg);
  border-color: #71ffe2;
}
.rings i {
  transform: rotate(calc(var(--amount) * 72deg));
  border-color: #debe7b;
}
.scales .piece {
  width: 31%;
}
.scales svg {
  width: 100%;
  max-height: 12vh;
  color: #debe7b;
}
.beam {
  transform-origin: 85px 21px;
  animation: settle 0.85s ease-out both;
}
.scales span {
  letter-spacing: 0.13em;
}
.scales small {
  color: #eac070;
}
.grid {
  display: grid;
  position: relative;
  width: max-content;
  grid-template-columns: repeat(4, clamp(55px, 5vw, 80px));
  gap: 3px;
}
.constellation {
  position: absolute;
  inset: -1.5px;
  width: calc(100% + 3px);
  height: calc(100% + 3px);
  pointer-events: none;
  z-index: 1;
  stroke: #99ffe0;
  stroke-width: 2;
  filter: drop-shadow(0 0 3px #6dfbe5);
}
.constellation line {
  stroke-dasharray: 1;
  animation: draw 0.25s ease-out;
}
.grid .marked span {
  padding-inline: 0.2em;
  background: #223534;
  border-radius: 0.4em;
}
.grid .on span {
  background: #185e59;
}
.rim {
  position: absolute;
  width: 138%;
  height: 138%;
  fill: none;
  stroke: #b59a62;
  pointer-events: none;
}
.rim .tick {
  fill: #ffe9a5;
  stroke: #fff1ca;
  filter: drop-shadow(0 0 2px #ffcc6b);
}
.rim .wave {
  stroke: #ffdb91;
  stroke-width: 2;
  stroke-dasharray: 0.45 1;
  animation: ripple 0.52s ease-out both;
}
.on .rim .wave {
  stroke: #b4ffed;
}
@keyframes draw {
  from {
    stroke-dashoffset: 1;
  }
}
@keyframes ripple {
  from {
    stroke-dashoffset: 0.45;
  }
  to {
    stroke-dashoffset: -1;
  }
}
.grid .piece {
  height: clamp(26px, 4.3vh, 45px);
  border: 1px solid #97784b70;
  background: #061e1f;
}
.footfall {
  position: absolute;
  right: 3px;
  bottom: 0;
  font: 0.74em/1.2 system-ui;
  color: #ffdf94;
}
.water {
  position: relative;
  gap: 11%;
  margin-top: 3.5vh;
}
.waterline {
  position: absolute;
  width: 100%;
  border-top: 2px dashed #f6cb79;
  translate: 0 100%;
}
.waterline.aligned {
  border-top: 3px solid #cbffea;
  box-shadow: 0 0 9px #32ffe4;
}
.stream {
  pointer-events: none;
  position: absolute;
  width: 100%;
  height: 5vh;
  top: -3.4vh;
  fill: none;
  stroke: #a2ffec;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-dasharray: 0.26 1;
  filter: drop-shadow(0 1px 2px #6ffffa);
}
.stream path {
  animation: pour 0.55s ease-in-out both;
}
.stream .droplets {
  stroke-dasharray: 0.01 0.06 0.04 1;
  stroke-width: 0.88;
  animation-delay: 0.12s;
}
.surge {
  position: absolute;
  inset: -3px;
  border: 2px solid #e1c589;
  border-radius: 50%;
  animation: surge 0.48s ease-out both;
}
.on .surge {
  border-color: #9dffec;
}
@keyframes surge {
  to {
    scale: 1.32;
    opacity: 0;
  }
}
@keyframes pour {
  from {
    stroke-dashoffset: 0.27;
  }
  to {
    stroke-dashoffset: -1;
  }
}
.grid .marked {
  border-color: #edc881;
  color: #ffe4a0;
  background-color: #725a3566;
}
.grid .on i {
  position: absolute;
  inset: 2px 17%;
  border-radius: 100%;
  border: 1px solid #ccffe9;
  animation: drop 0.4s ease-out;
}
.ferry {
  background: repeating-linear-gradient(
    166deg,
    #3a7b7c44 0 5px,
    #0f3c4244 5px 10px
  );
  border-block: 2px solid #c1995c;
  height: 15vh;
  gap: 4%;
}
.ferry .piece {
  border-radius: 48% 48% 12% 12%;
  background: #382914;
  padding: 0.4em;
  box-shadow: 0 1px 6px #f6e39a;
  transform: translateY(4.5vh);
  transition:
    transform 0.6s ease,
    background-color 0.5s;
}
.ferry .on {
  transform: translateY(-4.5vh);
  background: #116258;
}
.water .piece {
  width: 21%;
  height: 11vh;
  overflow: hidden;
  border: 2px solid #b7b788;
  border-top-style: dashed;
  border-radius: 2px 2px 20% 20%;
  background: #101d1c;
}
.water .piece span {
  padding: 0.12em 0.4em;
  background: #061f22cc;
  border-radius: 0.3em;
}
.water i {
  position: absolute;
  inset: 0;
  background: linear-gradient(#99e5da, #15656a 12%);
  transform: translateY(calc((1 - var(--amount)) * 100%));
  transition: transform 0.55s ease-in-out;
}
.water .on i::before,
.water .on i::after {
  content: "";
  position: absolute;
  top: -6px;
  width: 110%;
  left: -5%;
  height: 12px;
  border-radius: 50%;
  background: #affee8;
  opacity: 0.5;
}
.water .on i::after {
  border: 1px solid #cffff3;
  background: none;
  opacity: 0.85;
}
@keyframes drop {
  from {
    transform: scale(1.5);
    opacity: 0.1;
  }
}
@keyframes settle {
  from {
    transform: rotate(0deg);
  }
  65% {
    transform: rotate(calc(var(--amount) * -12deg));
  }
  to {
    transform: rotate(calc(var(--amount) * -8deg));
  }
}
@media (prefers-reduced-motion: reduce) {
  .stream,
  .surge,
  .wave {
    display: none;
  }
  .device *,
  .device *::after {
    animation: none !important;
    transition: none !important;
  }
  .beam {
    transform: rotate(calc(var(--amount) * -8deg));
  }
}
</style>
