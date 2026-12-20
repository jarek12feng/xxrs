<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

defineProps<{ audible: boolean }>();
const emit = defineEmits<{ finish: []; toggleSound: [] }>();
const verses = [
  ["你生在江畔的药乡。", "家里晒的药，年年送往听松山。", "听松宗的修士沿江护船。"],
  ["十四岁这年，你又上了药船。", "这回，怀里多了一封引荐信。", "温蘅邀你上山学道。"],
];
const page = ref(0);
const panel = ref<HTMLButtonElement>();
const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const paused = ref(document.hidden);
let remaining = 6600;
let start = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
function schedule() {
  if (paused.value || reduced) return;
  start = performance.now();
  timer = setTimeout(advance, remaining);
}
function visibility() {
  if (paused.value === document.hidden) return;
  paused.value = document.hidden;
  if (paused.value) {
    clearTimeout(timer);
    remaining = Math.max(0, remaining - (performance.now() - start));
  } else schedule();
}
function advance() {
  clearTimeout(timer);
  if (reduced || page.value === verses.length - 1) return emit("finish");
  page.value++;
  remaining = 6600;
  schedule();
}
onMounted(() => {
  panel.value?.focus({ preventScroll:true });
  document.addEventListener("visibilitychange", visibility);
  schedule();
});
onBeforeUnmount(() => {
  clearTimeout(timer);
  document.removeEventListener("visibilitychange", visibility);
});
</script>

<template>
  <section class="arrival-verse" :class="{ paused, still: reduced, last: page === 1 }" aria-label="药乡来客">
    <button ref="panel" class="verse-page" type="button" @click="advance"
      @keydown.space.prevent="!$event.repeat && advance()" @keydown.enter.prevent="!$event.repeat && advance()">
      <span class="inscription">
        <span class="place"><small>青玄界</small><i></i>听松渡<span class="seal" aria-hidden="true">听松</span></span>
        <span :key="page" class="lines" aria-live="polite">
          <span v-for="(line, i) in reduced ? verses.flat() : verses[page]" :key="line"
            :style="{ animationDelay: (.18 + i * .88) + 's' }">{{ line }}</span>
        </span>
      </span>
      <span class="turn">{{ !reduced && !page ? '继续' : '上岸' }} <i></i></span>
    </button>
    <button type="button" class="verse-sound" :aria-pressed="audible" @click="emit('toggleSound')">
      <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z" />
        <path v-if="audible" d="M15 9q3 3 0 6M18 6q6 6 0 12"/><path v-else d="m16 10 5 5m-5 0 5-5"/>
      </svg>{{ audible ? '声音已开' : '开启声音' }}
    </button>
  </section>
</template>

<style>
:is(.cloud-prologue,.arrival-verse) ~ .immersive-shell :is(.game-hud,.quick-dock,.scene-heading,.arrival-pouch .pouch-label) {
  visibility:hidden;
  opacity:0;
}
.scene-first:has(.opening-stage.ferry-bank) > .game-hud {
  background:linear-gradient(#081e20ce, #081e2052 65%, transparent);
  backdrop-filter:none;
  border:0;
}
.scene-first:has(.opening-stage.ferry-bank) > .quick-dock {
  background:linear-gradient(transparent, #081e20aa);
  backdrop-filter:none;
  border:0;
}
@media (prefers-reduced-motion:no-preference) {
  .scene-first:has(.opening-stage.ferry-bank) :is(.game-hud,.quick-dock,.scene-heading,.pouch-label) {
    transition:opacity .75s ease;
  }
}
</style>
<style scoped>
.arrival-verse {
  position:fixed; inset:0; z-index:1200; isolation:isolate;
  color:#fff2cf; font-family:"STKaiti","KaiTi","FangSong","Songti SC","SimSun",serif;
  background:linear-gradient(90deg,#06181728,transparent 32%,#091c2044 50%,#062022d9 83%,#071b1ee8),
    linear-gradient(#08191877,transparent 22% 76%,#06161294);
}
.arrival-verse button {
  background:transparent; border:none; border-radius:0; box-shadow:none; color:inherit;
  font:inherit; padding:0; margin:0;
}
.verse-page { position:absolute; inset:0; width:100%; height:100%; outline:none; }
.inscription {
  position:absolute; top:17%; right:10.5%; display:flex; flex-direction:row-reverse;
  gap:clamp(24px,3.4vw,74px); text-align:left; align-items:start;
  text-shadow:0 2px 7px #03161a,0 1px 2px #03161a;
}
.place,.lines { writing-mode:vertical-rl; text-orientation:upright; }
.place {
  display:flex; align-items:center; gap:.65em; font-size:clamp(24px,min(2.55vw,4.9vh),56px);
  color:#f1d6a0; letter-spacing:.18em; white-space:nowrap;
}
.place small { font-size:.54em; letter-spacing:.33em; }
.place i { width:1px; height:1.6em; background:linear-gradient(transparent,#edca89 30% 70%,transparent); }
.seal {
  font-family:"SimSun",serif; font-size:.43em; line-height:1.15; letter-spacing:.07em; padding:.24em .12em;
  color:#ffe8bf; border:1px solid #e19c70; background:#9c3926; border-radius:3px; text-shadow:none;
  box-shadow:inset 0 0 0 2px #8a2b1a; transform:rotate(-4deg);
}
.lines {
  margin-top:4vh; display:flex; flex-direction:column; gap:1.25em;
  font-size:clamp(17px,min(1.92vw,3.32vh),40px); line-height:1.35; letter-spacing:.12em;
  color:#fff6db; white-space:nowrap; animation:leave 6.6s ease-in both;
}
.lines > span { animation:write 1.12s ease-out both; }
.lines > span:nth-child(2) { padding-inline-start:1.1em; }
.lines > span:nth-child(3) { padding-inline-start:2.1em; }
@keyframes write { from { opacity:0; transform:translateY(-.3em); filter:blur(4px) } to { opacity:1; transform:none; filter:none } }
@keyframes leave { 0%,89% {opacity:1} 100% {opacity:0} }
@media (prefers-reduced-motion:no-preference) {
  .arrival-verse { animation:ink-in .68s ease-in-out both; }
  .arrival-verse.last { animation:leave 6.6s ease-in both; }
  @keyframes ink-in { from { opacity:0 } to { opacity:1 } }
}
.paused,.paused .lines,.paused .lines > span { animation-play-state:paused; }
.still .lines,.still .lines > span { animation:none; }
.turn,.arrival-verse .verse-sound {
  position:absolute; display:flex; align-items:center; justify-content:center; gap:.7em;
  color:#f8eacb; font:15px/1.5 "SimSun",serif; letter-spacing:.12em; text-shadow:0 1px 4px #000;
  min-height:44px; padding:0 12px;
}
.turn { bottom:5%; right:6%; }
.turn i { width:7px; height:7px; transform:rotate(-45deg); border-right:1px solid currentColor; border-bottom:1px solid currentColor; }
.arrival-verse .verse-sound { top:3%; right:5%; }
.verse-sound svg { fill:none; stroke:currentColor; stroke-linejoin:round; stroke-width:1.5; }
.verse-page:focus-visible .turn,.verse-sound:focus-visible { border-bottom:1px solid #ecd39f; }
@media(max-aspect-ratio: 4/3) {
  .inscription { right:6%; gap:18px; }
  .lines { gap:.68em; }
  .arrival-verse { background:linear-gradient(90deg,#07191936,#071919df); }
}
@media(max-height:550px) {
  .inscription { top:12%; }
  .lines { margin-top:1vh; font-size:3.35vh; letter-spacing:.09em; }
  .place { font-size:5vh; }
}
</style>
