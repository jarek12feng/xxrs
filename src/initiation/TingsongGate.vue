<script setup lang="ts">
import { computed, onMounted, onScopeDispose, ref } from "vue";
import { useTravelAudio } from "../wayfaring/travel-audio";
import { createFrameClock } from "../presentation/actor-action/frame-clock";
import { observeActionEnvironment } from "../presentation/actor-action/environment";
import { ascentDuration, gateCamera, ridgeArrival } from "./gate-camera";

const emit = defineEmits<{ enter: [] }>();
const stage = ref<HTMLElement>();
const approaching = ref(false);
const front = ref<HTMLImageElement>();
const peaks = ref<HTMLImageElement>();
const mist = ref<HTMLElement>();
const playing = ref(true);
const manual = ref(false);
const distant = ref(false);
const bridgeVisible = ref(false);
const showBridge = computed(() => playing.value ? bridgeVisible.value : distant.value);
const failed = ref(false);
let elapsed = 0;
let level = gateCamera(0).music;
const score = useTravelAudio()?.enter({
  music: "grand-mountains", ambient: "mountain-wind", quietAmbience: true,
  scoreLevel: () => level,
});
score?.phase("playing");
function draw() {
  const shot = gateCamera(elapsed);
  level = shot.music;
  approaching.value = elapsed >= ridgeArrival;
  if (stage.value) stage.value.style.opacity = String(shot.opacity);
  bridgeVisible.value = elapsed >= 5600;
  if (!front.value || !peaks.value) return;
  front.value.style.transform = `translate3d(-50%, ${-100 * shot.y}%, ${shot.z}px)`;
  if (mist.value) mist.value.style.transform = `translateX(${elapsed / ascentDuration * 9 - 5}%) scale(1.14)`;
  peaks.value.style.transform = `translateY(${shot.ridgeY}%) scale(${shot.ridgeScale})`;
  peaks.value.style.opacity = String(shot.light);
}
const clock = createFrameClock({
  request: cb => requestAnimationFrame(cb),
  cancel: id => cancelAnimationFrame(id),
  now: () => performance.now(),
  advance(ms) {
    elapsed = Math.min(elapsed + ms, ascentDuration);
    draw();
    if (elapsed >= ascentDuration) enter();
    return playing.value;
  },
});
let environment: ReturnType<typeof observeActionEnvironment> | undefined;
function finish() {
  clock.stop();
  if (elapsed < ascentDuration) {
    level = 1;
    approaching.value = false;
    stage.value?.style.removeProperty("opacity");
  }
  distant.value = true;
  playing.value = false;
  front.value?.removeAttribute("style");
  peaks.value?.removeAttribute("style");
}
function enter() {
  finish();
  emit("enter");
}
function changeView() {
  if (playing.value) return finish();
  manual.value = true;
  distant.value = !distant.value;
}
function sync() {
  if (!playing.value) return;
  if (environment?.reduced()) enter();
  else if (document.hidden) clock.stop();
  else if (front.value?.naturalWidth && peaks.value?.naturalWidth) clock.start();
}
function fallback() {
  failed.value = true;
  if (playing.value) enter();
}
onMounted(() => {
  draw();
  environment = observeActionEnvironment(() => {}, sync);
  sync();
});
onScopeDispose(() => {
  clock.dispose();
  environment?.dispose();
  score?.leave();
});
</script>

<template>
  <section ref="stage" class="tingsong-gate" aria-label="初见青岳宗" :class="{ distant, playing, manual }">
    <div v-if="!failed" class="gate-view">
      <div v-if="playing" ref="mist" class="gate-mist" aria-hidden="true" />
      <img ref="peaks" class="gate-peaks" src="/art/initiation/tingsong-peaks.webp"
        alt="云桥横跨山谷，远处群峰间殿宇层层，崖下垂着一道飞瀑。" draggable="false" @load="sync" @error="fallback" />
      <img ref="front" class="gate-front" src="/art/initiation/tingsong-ascent.webp"
        alt="雨后石阶尽头，松枝低垂，青岳宗的金字匾额高悬。" draggable="false" @load="sync" @error="fallback" />
    </div>
    <img v-else class="gate-still" src="/art/initiation/tingsong-gate.webp" alt="青岳宗山门与云海诸峰" />
    <div class="gate-caption">
      <div :key="approaching ? 2 : Number(showBridge)" aria-live="polite">
        <p v-if="approaching">风里多了一缕苦香。陆迟拉了拉你的衣袖。<br />「药庐到了。咱们进去问问温药师。」</p>
        <p v-else-if="showBridge"><b>陆迟</b>「瞧见云里那座桥了么？剑院弟子一路护药到桥头，丹堂的人在那儿接。我爹常在桥边歇脚。」</p>
        <p v-else>在家晒药时，每逢雨过，总见山巅一点金光。<br />今日走到匾下，才看清那是一重又一重的殿檐。</p>
      </div>
      <div class="gate-actions">
        <button type="button" @click="changeView">{{ playing ? '驻足看景' : distant ? '回望山门' : '遥望诸峰' }}</button>
        <button type="button" @click="enter">{{ playing ? "跳过演出" : "继续赶路" }}</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tingsong-gate {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #102423;
  color: #fff4d9;
}
.gate-view {
  position: absolute;
  inset: 0;
  overflow: hidden;
  perspective: 1000px;
  background: radial-gradient(ellipse at 42% 60%, #fffbed, #fbe8d6 40%, #cad8de 80%);
}
.gate-still, .gate-peaks {
  position: relative;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.gate-mist {
  position: absolute;
  inset: 0;
  background: url("/art/initiation/tingsong-mist.webp") center / cover;
}
@media (min-aspect-ratio: 4/3) and (max-aspect-ratio: 9/5) {
  .gate-peaks { transform: translateY(12%) scale(.6); }
}
.gate-front {
  position: absolute;
  left: 50%;
  top: 50%;
  width: max(100vw, 152vh);
  max-width: none;
  height: auto;
  transform: translate3d(-50%, -28%, 0);
  /* The cut follows the underside of the dougong and both post bases. */
  clip-path: polygon(evenodd, 0 0,100% 0,100% 100%,0 100%,0 0,
    30.1% 20.5%,69.9% 20.5%,70% 21.7%,70.7% 22.5%,71.5% 23.1%,
    72.1% 49.1%,71.6% 49.5%,71.6% 50.6%,28.3% 50.6%,28.3% 49.5%,
    27.9% 49.1%,28.45% 23.1%,29.25% 22.7%,30% 21.7%,30.1% 20.5%);
}
.tingsong-gate.playing .gate-front { transform: translate3d(-50%, -73.3%, 185px); }
.tingsong-gate.playing .gate-peaks { opacity: 0; }
.distant .gate-front { transform: translate3d(-50%, -35.6%, 639px); }
.distant .gate-peaks { transform: scale(1.045); }
.distant .gate-still { transform: scale(1.83); transform-origin: 52% 54%; }
.tingsong-gate.playing .gate-actions { opacity: .7; }
.tingsong-gate.playing .gate-actions:is(:hover, :focus-within) { opacity: 1; }
.gate-caption {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  gap: 1.2rem;
  align-items: end;
  justify-content: space-between;
  padding: 10vh 5vw 5vh;
  background: linear-gradient(transparent, #071719bb 55%, #071719f2);
  text-shadow: 0 2px 4px #000;
}
.gate-caption p {
  max-width: 31em;
  margin: 0;
  font: clamp(18px, 1.36vw, 30px)/1.85 "STKaiti", "KaiTi", serif;
  letter-spacing: .05em;
  text-wrap: pretty;
}
.gate-caption b { color: #f2d08d; margin-right: .5em; }
.gate-actions { flex: none; display: flex; gap: 1em; }
.gate-actions button {
  padding: .74em 1.4em;
  background: #102729c9;
  border: 1px solid #ded1ac99;
  border-radius: 4px;
  color: #fff4d9;
  font-size: clamp(16px, 1.06vw, 23px);
  letter-spacing: .08em;
  cursor: pointer;
}
.gate-actions button:last-child { background: #23483eeb; border-color: #e6c484; }
.gate-actions button:is(:focus-visible,:hover) { outline: 2px solid #ffdf9e; outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) {
  .tingsong-gate.manual img { transition: transform 1.7s cubic-bezier(.22,.65,.26,1); }
  .gate-caption [aria-live] { animation: reveal .65s ease-out; }
  @keyframes reveal { from { opacity: 0; } }
}
@media (max-width: 900px) {
  .gate-caption { flex-direction: column; align-items: center; padding-inline: 3vw; }
  .gate-caption p { font-size: 16px; }
  .gate-actions button { padding-inline: .8em; }
}
</style>
