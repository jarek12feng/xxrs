<script setup lang="ts">
import { firstAnswer } from "../qi-journey/first-answer";
import type { QiNarrative } from "../qi-journey/narrative-state";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { filmMusic, films, finale, useFilmClock, type Screening } from "./cinema";
import type { Gender } from "../social";
import type { SoundCue } from "../sound-cues";
import EnvironmentFilm from "./EnvironmentFilm.vue";

const props = defineProps<{ film: Screening; game?: import("../world").State; gender: Gender; motive?: QiNarrative["motive"]; intoVerse?: boolean }>();
const answer = props.gender === "male" ? firstAnswer(props.motive, props.film.kind) : "";
const speaking = ref(false);
const info = props.film.kind === "moment" ? props.film.moment : props.film.kind === "ascend" && props.gender === "male" ? finale : films[props.film.kind];
const music = filmMusic(props.film);
const musicPosition = useFilmClock();
const emit = defineEmits<{ ready: []; covered: []; returning: []; finish: []; cue: [SoundCue]; prime: [SoundCue[]] }>();
const canvas = ref<HTMLCanvasElement>();
const skip = ref<HTMLButtonElement>();
const curtain = ref<HTMLDialogElement>();
const rescue = props.film.kind === "stillRiver" && props.game?.qiJourney.volume?.scene === "shore"
  && props.game.qiJourney.volume.flags;
const sounds: readonly (readonly [number, SoundCue])[] = rescue && (rescue.boat || rescue.rope)
  ? [[.78, rescue.boat ? "cloth-lift" : "wet-wicker"], ...info.cues.slice(1)]
  : info.cues;
const prelude = ref(props.film.kind === "nascent" && !!props.game?.high);
const showingClouds = ref(false);
const painted = ref(false);
const parting = ref(false);
const hasFrame = ref(false);
const textOnly = ref(false);
const revealed = ref(false);
const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
let frame = 0, elapsed = 0, previous = 0, lastDraw = -1, cueIndex = 0;
let starting = true, waited = 0;
const followsScore = ["foundation", "golden", "nascent", "cloudWall", "halfGate", "conclave", "stillRiver", "homecoming", "heart", "north"].includes(props.film.kind)
  || props.film.kind === "oneness" || info === finale;
const fadeSeconds = props.film.kind === "moment" ? Math.min(.75,info.seconds*.13) : props.film.kind === "halfGate" ? .45 : 1.4;
const enterSeconds = props.film.kind === "moment" ? .25 : .42;
let lastScorePosition = 0;
let loading: ReturnType<typeof setTimeout>;
let closed = false, skipping = false, paused = document.hidden;
let draw: ((seconds: number) => void) | undefined;

function play(now: number) {
  if (closed || skipping || paused || !draw || !hasFrame.value) return;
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
    if (!painted.value && elapsed >= enterSeconds) {
      painted.value = true;
      emit("covered");
    }
    // Pass through a single layer of mist. Two sets of actors and faces
    // should never be visible at once, even on a slow frame.
    if (elapsed <= enterSeconds || left < fadeSeconds || canvas.value?.style.opacity) {
      const out = Math.min(1, left / fadeSeconds);
      const opacity = Math.min(elapsed / enterSeconds, Math.max(0, (out - .48) / .52), 1);
      if (canvas.value) canvas.value.style.opacity = opacity >= 1 ? "" : String(opacity);
      // Keep the mist over the next scene until its volume inscription takes over.
      if (out < 1 && curtain.value && !props.intoVerse) curtain.value.style.opacity = String(Math.min(1, out / .48));
      if (out <= .48 && !parting.value) {
        parting.value = true;
        emit("returning");
      }
    }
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
  if (hasFrame.value) frame = requestAnimationFrame(play);
}
function visibility() { if (document.hidden) pause(); else resume(); }
function finish() {
  if (closed) return;
  closed = true;
  emit("finish");
}
function skipFilm() {
  const el = curtain.value;
  if (closed || skipping) return;
  if (props.intoVerse || !el?.offsetWidth || paused || reduced?.matches || !el.animate || (!hasFrame.value && !showingClouds.value))
    return finish();
  skipping = true;
  cancelAnimationFrame(frame);
  clearTimeout(loading);
  if (hasFrame.value) emit("returning");
  // Skip never waits for another decoded frame, or dispatches a game action.
  loading = setTimeout(finish, 190);
  el.animate([{ opacity: el.style.opacity || 1 }, { opacity: 0 }], {
    duration: 145, easing: "ease-out", fill: "forwards",
  }).onfinish = finish;
}
function keyboard(event: KeyboardEvent) {
  event.stopImmediatePropagation();
  if (event.key === "Escape") { event.preventDefault(); skipFilm(); }
}
function startPaint() {
  if (!draw || prelude.value || closed || skipping || hasFrame.value) return;
  hasFrame.value = true;
  emit("ready");
  if (!paused) frame = requestAnimationFrame(play);
}
function cloudsDone() {
  prelude.value = false;
  startPaint();
}
function cloudsPlaying() {
  if (showingClouds.value || !prelude.value || closed || skipping) return;
  showingClouds.value = true;
  emit("cue", "old-thunder");
}
function unavailable() {
  if (closed || textOnly.value) return;
  if (props.film.kind !== "stillRiver" && props.film.kind !== "oneness") return finish();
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
  // Allow cold chunks and large backdrops to decode. Escape stays available.
  loading = setTimeout(unavailable, 15000);
  emit("prime", sounds.map(([, cue]) => cue));
  try {
    const { prepareFilm } = await import("./prepare-film");
    if (closed || skipping || textOnly.value) return;
    const paint = await prepareFilm(canvas.value!, props.film, props.gender, props.game);
    if (closed || skipping || textOnly.value) return;
    clearTimeout(loading);
    paint(0);
    draw = paint;
    startPaint();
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
  <dialog ref="curtain" class="cinema-screen" :class="{ 'cloud-prologue': film.kind === 'opening', painted }"
    :data-cinema="film.kind" :data-shot="film.kind === 'moment' ? film.moment.shot : undefined" :aria-label="info.title" :aria-busy="!hasFrame && !textOnly" @cancel.prevent="skipFilm">
    <EnvironmentFilm v-if="!painted && (prelude || showingClouds)" class="cloudbreak" :class="{ flowing: showingClouds }"
      src="/video/thunder-cloudbreak-v1.mp4" @playing="cloudsPlaying" @finished="cloudsDone" @fallback="cloudsDone" />
    <canvas ref="canvas" style="opacity:0" width="1600" height="900" role="img" :aria-label="info.description" />
    <div v-if="!hasFrame && !showingClouds" class="opening-curtain" :class="{ fallback: textOnly }" role="status">
      <span v-if="textOnly" class="river-verse">{{ info.description }}</span>
      <template v-else>{{ info.title }}</template>
    </div>
    <p v-if="film.kind === 'comingOfAge' && !revealed && !speaking" class="years first-answer">{{ info.title }}</p>
    <p v-if="speaking" class="years first-answer">{{ answer }}</p>
    <div v-if="revealed && film.years && game?.qiJourney.volume" class="inscribed" :class="film.kind">
      <span>{{ Math.floor(game.age / 12) }} 岁</span>
      <strong>{{ info.title }}</strong>
      <span>添寿 {{ film.years }} 年</span>
    </div>
    <p v-else-if="revealed && film.years" class="years">{{ info.title }} · 寿元上限 +{{ film.years }} 年</p>
    <button v-if="film.kind !== 'opening' && film.kind !== 'stillRiver'" ref="skip" type="button" aria-keyshortcuts="Escape" @click="skipFilm">
      跳过演出<span>Esc</span>
    </button>
  </dialog>
</template>

<style scoped>
.cinema-screen {
  position: fixed; inset: 0; z-index: 1000;
  width: 100vw; height: 100vh; max-width: none; max-height: none;
  margin: 0; border: 0; padding: 0; overflow: hidden;
  display: grid; place-items: center; background: transparent;
  --mist: #40616b; --deep: #0e252e;
}
.cinema-screen::backdrop { background: transparent; }
.cloud-prologue:not(.painted) {
  background: #122634 url("/art/scene2d/creation-cloud-gate.webp") center / cover;
}
.cinema-screen:is([data-cinema="golden"],[data-cinema="homecoming"],[data-cinema="vow"],[data-cinema="teach"],[data-shot="lamp"],[data-shot="forge"]) {
  --mist: #856341; --deep: #291f1c;
}
.cinema-screen:is([data-cinema="nascent"],[data-cinema="heart"],[data-cinema="gate"],[data-cinema="oneness"],[data-cinema="ascend"],[data-shot="memory"]) {
  --mist: #54587d; --deep: #141e36;
}
.cinema-screen::before {
  content:""; position:absolute; inset:0;
  background: url("/art/ui/cloud-bank.svg") center / cover,
    radial-gradient(ellipse at 58% 38%,var(--mist),var(--deep) 85%);
  background-blend-mode: soft-light;
  opacity:.82;
  animation: gather .62s ease-out backwards;
}
.cinema-screen.painted::before { opacity:1; }
@keyframes gather { from { opacity:0; transform:scale(1.09); } }
.cloudbreak { opacity:0; transition:opacity .38s; }
.cloudbreak.flowing {opacity:1}
.cinema-screen canvas { position: relative; }
.cinema-screen[aria-busy="true"] canvas { visibility: hidden; }
.opening-curtain {
  position: absolute; inset: 0; display: grid; place-items: center;
  color: #ffefcb; letter-spacing: .25em;
  animation: recall .42s .95s both;
}
.opening-curtain.fallback { background: #06131b; animation-delay:0s; }
.river-verse { max-width: min(25em, 85vw); font: 1.2em/2.3 var(--font-serif, serif); }
.years {
  position: absolute; bottom: 12%; text-align: center; color: #ffedbc;
  background: linear-gradient(90deg,transparent,#121e26ce 24% 76%,transparent);
  margin: 0; padding: .65em 10vw; font-size: clamp(15px,1.55vw,30px); letter-spacing:.09em;
}
.first-answer { animation:recall .6s ease-out both; font-family:var(--font-serif,serif); color:#fff6df; }
.inscribed {
  position:absolute;bottom:12%;left:0;right:0;display:flex;justify-content:center;align-items:center;
  color:#fff0c5;text-shadow:0 2px 5px #101414;
  background:linear-gradient(90deg,transparent 6%,#0a181fbb 40% 60%,transparent 94%);
  font:clamp(15px,1.5vw,28px)/1.55 KaiTi,serif;letter-spacing:.1em;padding:.42em 0;animation:recall .62s ease-out both;
}
.inscribed strong {font-size:1.85em;font-weight:normal;letter-spacing:.23em;padding:0 .6em 0 .83em;margin:0 .6em;border-inline:1px solid #d8ab69aa}
.inscribed.foundation strong {color:#b8fff2}
.inscribed.nascent strong {color:#ece2ff}
@media(max-width:600px){.inscribed {letter-spacing:0}.inscribed strong {font-size:1.25em;margin:0 .3em;padding:0 .35em;letter-spacing:.08em}}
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
