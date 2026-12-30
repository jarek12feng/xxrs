<script setup lang="ts">
import { firstAnswer } from "../qi-journey/first-answer";
import type { QiNarrative } from "../qi-journey/narrative-state";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { filmMusic, films, finale, useFilmClock, type Screening } from "./cinema";
import type { Gender } from "../social";
import type { SoundCue } from "../sound-cues";

const props = defineProps<{ film: Screening; game?: import("../world").State; gender: Gender; motive?: QiNarrative["motive"] }>();
const answer = props.gender === "male" ? firstAnswer(props.motive, props.film.kind) : "";
const speaking = ref(false);
const info = props.film.kind === "moment" ? props.film.moment : props.film.kind === "ascend" && props.gender === "male" ? finale : films[props.film.kind];
const music = filmMusic(props.film);
const musicPosition = useFilmClock();
const emit = defineEmits<{ ready: []; finish: []; cue: [SoundCue] }>();
const canvas = ref<HTMLCanvasElement>();
const skip = ref<HTMLButtonElement>();
const curtain = ref<HTMLDialogElement>();
const sounds = info.cues;
const hasFrame = ref(false);
const textOnly = ref(false);
const revealed = ref(false);
const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
let frame = 0, elapsed = 0, previous = 0, lastDraw = -1, cueIndex = 0;
let starting = true, waited = 0;
const followsScore = ["cloudWall", "halfGate", "conclave", "stillRiver", "homecoming", "heart", "north"].includes(props.film.kind)
  || info === finale;
const fadeSeconds = props.film.kind === "moment" ? Math.min(.75,info.seconds*.13) : props.film.kind === "halfGate" ? .45 : 1.4;
let lastScorePosition = 0;
let loading: ReturnType<typeof setTimeout>;
let closed = false, paused = document.hidden;
let draw: ((seconds: number) => void) | undefined;

function play(now: number) {
  if (closed || paused || !draw) return;
  const dt = previous ? (now - previous) / 1000 : 0;
  previous = now;
  // Decoder startup varies by device. Hold the painted first frame only while
  // a real music voice is at zero, then let the visual clock run independently.
  if (starting && musicPosition) {
    const position = musicPosition(music);
    if (position === 0 && waited + dt < .55) {
      waited += dt;
      frame = requestAnimationFrame(play);
      return;
    }
    starting = false;
    elapsed = position && position < .55 ? position : dt;
  } else elapsed += dt;
  // Follow the recorded swells without stalling a muted or interrupted screening.
  if (followsScore && musicPosition) {
    const beat = musicPosition(music);
    if (beat && beat > lastScorePosition && Math.abs(beat - elapsed) < .55) {
      elapsed += Math.max(-dt * .25, Math.min(dt * .25, beat - elapsed));
      lastScorePosition = beat;
    }
  }
  if (elapsed >= info.seconds) return finish();
  if (elapsed - lastDraw >= 1 / 30 - 0.001) {
    try { draw(elapsed); } catch { return finish(); }
    lastDraw = elapsed;
    const left = info.seconds - elapsed;
    if (answer) speaking.value = elapsed >= Math.min(2, info.seconds / 4) && left > 1.7 && elapsed < 6.6;
    if (left < 4) revealed.value = true;
    if (left < fadeSeconds && curtain.value) curtain.value.style.opacity = String(left / fadeSeconds);
    while (cueIndex < sounds.length && elapsed >= sounds[cueIndex][0]) {
      emit("cue", sounds[cueIndex++][1]);
    }
  }
  frame = requestAnimationFrame(play);
}
function pause() {
  paused = true;
  cancelAnimationFrame(frame);
  previous = 0;
}
function resume() {
  if (document.hidden || !paused || closed) return;
  paused = false;
  if (draw) frame = requestAnimationFrame(play);
}
function visibility() { if (document.hidden) pause(); else resume(); }
function finish() {
  if (closed) return;
  closed = true;
  emit("finish");
}
function keyboard(event: KeyboardEvent) {
  event.stopImmediatePropagation();
  if (event.key === "Escape") { event.preventDefault(); finish(); }
}
function unavailable() {
  if (closed || textOnly.value) return;
  if (props.film.kind !== "stillRiver") return finish();
  // The first volume has already dismissed its second page in favour of this film.
  clearTimeout(loading);
  textOnly.value = true;
  loading = setTimeout(finish, 6600);
}
onMounted(async () => {
  curtain.value?.showModal();
  skip.value?.focus({ preventScroll: true });
  window.addEventListener("keydown", keyboard, true);
  window.addEventListener("blur", pause);
  window.addEventListener("focus", resume);
  document.addEventListener("visibilitychange", visibility);
  reduced?.addEventListener("change", finish);
  loading = setTimeout(unavailable, 4000);
  try {
    const { prepareFilm } = await import("./prepare-film");
    if (closed || textOnly.value) return;
    const paint = await prepareFilm(canvas.value!, props.film, props.gender, props.game);
    if (closed || textOnly.value) return;
    clearTimeout(loading);
    paint(0);
    draw = paint;
    hasFrame.value = true;
    emit("ready");
    if (!paused) frame = requestAnimationFrame(play);
  } catch { unavailable(); }
});
onBeforeUnmount(() => {
  closed = true;
  curtain.value?.close();
  window.removeEventListener("keydown", keyboard, true);
  pause();
  clearTimeout(loading);
  window.removeEventListener("blur", pause);
  window.removeEventListener("focus", resume);
  document.removeEventListener("visibilitychange", visibility);
  reduced?.removeEventListener("change", finish);
});
</script>

<template>
  <dialog ref="curtain" class="cinema-screen" :class="{ 'cloud-prologue': film.kind === 'opening' }"
    :data-cinema="film.kind" :data-shot="film.kind === 'moment' ? film.moment.shot : undefined" :aria-label="info.title" :aria-busy="!hasFrame && !textOnly" @cancel.prevent="finish">
    <canvas ref="canvas" width="1600" height="900" role="img" :aria-label="info.description" />
    <div v-if="!hasFrame && (film.kind === 'opening' || film.kind === 'stillRiver')" class="opening-curtain" role="status">
      <span v-if="textOnly" class="river-verse">{{ info.description }}</span>
      <template v-else>{{ info.title }}</template>
    </div>
    <p v-if="film.kind === 'comingOfAge' && !revealed && !speaking" class="years first-answer">{{ info.title }}</p>
    <p v-if="speaking" class="years first-answer">{{ answer }}</p>
    <p v-if="revealed && film.years" class="years">{{ info.title }} · 寿元上限 +{{ film.years }} 年</p>
    <button ref="skip" type="button" aria-keyshortcuts="Escape" @click="finish">
      跳过演出<span>Esc</span>
    </button>
  </dialog>
</template>

<style scoped>
.cinema-screen {
  position: fixed; inset: 0; z-index: 1000;
  width: 100vw; height: 100vh; max-width: none; max-height: none;
  margin: 0; border: 0; padding: 0; overflow: hidden;
  display: grid; place-items: center; background: #06131b;
}
.cinema-screen::backdrop { background: transparent; }
.cinema-screen[aria-busy="true"] { background: transparent; }
.cinema-screen[aria-busy="true"] canvas { visibility: hidden; }
.opening-curtain {
  position: absolute; inset: 0; display: grid; place-items: center;
  background: #06131b; color: #ffefcb; letter-spacing: .25em;
}
.river-verse { max-width: min(25em, 85vw); font: 1.2em/2.3 var(--font-serif, serif); }
.years {
  position: absolute; bottom: 12%; text-align: center; color: #ffedbc;
  background: linear-gradient(90deg,transparent,#121e26ce 24% 76%,transparent);
  margin: 0; padding: .65em 10vw; font-size: clamp(15px,1.55vw,30px); letter-spacing:.09em;
}
.first-answer { animation:recall .6s ease-out both; font-family:var(--font-serif,serif); color:#fff6df; }
@keyframes recall { from {opacity:0; transform:translateY(6px)} }
canvas { display: block; width: min(100vw, 177.77778vh); height: auto; }
button {
  position: absolute; bottom: 4.5%; right: 3.2%;
  display: flex; align-items: center; gap: 12px;
  color: #ffefcb; background: #0c1a20b8; border: 1px solid #dfc99285;
  border-radius: 3px; font-size: 15px; letter-spacing: .12em; padding: 9px 16px;
}
button span { font: 12px Georgia, serif; letter-spacing: .04em; padding: 2px 5px; border: 1px solid #dac49987; border-radius: 3px; }
button:hover, button:focus-visible { border-color: #f4dfb4; background: #142d37; }
</style>
