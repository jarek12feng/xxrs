<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { observeActionEnvironment } from "../presentation/actor-action/environment";
import { swordFlight, swordGaze, type SwordGaze } from "./sword-flight";

const props = defineProps<{ flightShown?: boolean }>();
const emit = defineEmits<{ start: []; gaze: [value: SwordGaze]; finish: [] }>();
const root = ref<HTMLElement>();
const rider = ref<HTMLElement>();
const image = ref<HTMLImageElement>();
const ready = ref(false);
const still = ref(false);
let frame = 0, started = 0, aspect = 16 / 9;
let previous: SwordGaze | undefined;
let timer: ReturnType<typeof setTimeout>;
let environment: ReturnType<typeof observeActionEnvironment>;

function tick(now: number) {
  const elapsed = now - started;
  const { x, y, size, angle, opacity } = swordFlight(elapsed);
  const el = rider.value!;
  el.style.transform = `translate(${x * 100}cqw, ${y * 100}cqh) translate(-50%, -83%) rotate(${angle}deg) scale(${size})`;
  el.style.opacity = String(opacity);
  if (elapsed >= 320) {
    const gaze = swordGaze(x, y, aspect);
    if (gaze.direction !== previous?.direction || gaze.tilt !== previous.tilt) {
      emit("gaze", gaze);
      previous = gaze;
    }
  }
  if (opacity > 0) frame = requestAnimationFrame(tick);
}

function start(textOnly = false) {
  if (ready.value) return;
  clearTimeout(timer);
  ready.value = true;
  still.value = textOnly;
  if (!textOnly) {
    aspect = root.value!.clientWidth / (root.value!.clientHeight || 1);
    started = performance.now();
    emit("start");
    frame = requestAnimationFrame(tick);
  }
  timer = setTimeout(() => emit("finish"), textOnly ? 3500 : 7500);
}
onMounted(() => {
  environment = observeActionEnvironment(() => emit("finish"));
  if (props.flightShown || environment.reduced()) start(true);
  else if (image.value?.complete && image.value.naturalWidth) start();
  else timer = setTimeout(() => start(true), 2000);
});
onBeforeUnmount(() => {
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  environment.dispose();
});
</script>

<template>
  <div ref="root" class="passing" :class="{ ready, still }">
    <div v-if="!flightShown" ref="rider" class="sword-run" aria-hidden="true">
      <i></i><img ref="image" src="/art/wayfaring/foundation-flight.webp" alt="" @load="start()" @error="start(true)" />
    </div>
    <svg aria-hidden="true" viewBox="0 0 240 80" preserveAspectRatio="none">
      <path d="M-4 56 Q55 60 164 17 M-3 63 Q70 63 212 22" stroke="#d8fffe" stroke-width="2"/>
      <path d="M-5 56 Q37 32 68 44 M13 60 Q47 49 76 54 M68 46 Q99 24 135 31" stroke="#aff5ff" />
    </svg>
    <b v-for="n in 18" :key="n" :style="{
      left: n * .72 + '%', top: 66 - n * .3 + '%',
      '--dx': -(2 + n % 4) + 'cqw', '--lift': -(3 + n * 7 % 8) + 'cqh',
      '--delay': .89 + n * .018 + 's'
    }" />
    <p v-if="ready" role="status">{{ flightShown ? "那一袖……我也学得会么？" : "那道剑光，往山门去了……" }}</p>
  </div>
</template>

<style scoped>
.passing { position:absolute; inset:0; z-index:2; overflow:hidden; pointer-events:none; container-type:size; }
.sword-run {
  position:absolute; left:0; top:0; width:min(24cqw,36cqh); opacity:0;
  transform-origin:50% 83%; will-change:transform,opacity;
}
.sword-run img { width:100%; display:block; filter:drop-shadow(0 2px 4px #c1fffcaa); }
.sword-run i {
  position:absolute; bottom:16%; right:69%; width:125%; height:1.3%; border-radius:60%;
  background:linear-gradient(90deg,transparent,#b3fbff88 67%,#fff);
  filter:drop-shadow(0 0 5px #95e5ff);
}
.passing svg { position:absolute; width:19%; height:11%; top:58%; left:0; fill:none; stroke-linecap:round;
  stroke-dasharray:260; opacity:0; filter:drop-shadow(0 0 3px #c6fbff); }
.passing b { position:absolute; width:3px; height:6px; background:white; border-radius:50%; opacity:0;
  box-shadow:0 0 4px #97e9fc; }
.ready:not(.still) svg { animation:wake 1.05s .85s ease-out; }
.ready:not(.still) b { animation:splash .84s var(--delay); }
.passing p { position:absolute; left:40%; bottom:calc(18% + min(17cqw,27cqh) + 12px); margin:0; white-space:nowrap;
  padding:8px 16px; color:#fff4cd; transform:translateX(-50%); border:1px solid #d7c69266; border-radius:14px;
  background:#10272cee; font-size:clamp(15px,1.15vw,20px); letter-spacing:.06em;
  text-shadow:0 1px 3px black; opacity:0; animation:line 3.1s 4.4s; }
.passing p::after { content:""; position:absolute; top:100%; left:50%; transform:translateX(-50%); border:7px solid transparent; border-top-color:#10272cee; }
.still p { opacity:1; animation:none; }
@keyframes splash { 0% {opacity:0} 25% {opacity:.9} 48% {transform:translate(calc(var(--dx)*.55),var(--lift)) rotate(35deg)} 100% {transform:translate(var(--dx),1cqh);opacity:0} }
@keyframes wake { 0% {stroke-dashoffset:260;opacity:0} 37% {opacity:.86} to {stroke-dashoffset:0;opacity:0} }
@keyframes line { 0%,100% {opacity:0} 16%,84% {opacity:1} }
</style>
