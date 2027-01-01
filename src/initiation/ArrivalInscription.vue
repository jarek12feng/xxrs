<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useCinema } from "../presentation/cinema";
import { prologues, type VolumePrologue } from "./volume-prologue";
import PrologueLandscape from "./PrologueLandscape.vue";

const props = defineProps<{ audible: boolean; riverAhead?: boolean; male?: boolean; volume?: "qi" | VolumePrologue; lostNotes?: boolean; fromFilm?: boolean }>();
const emit = defineEmits<{ finish: []; covered: []; toggleSound: []; accent: [typeof prologues[VolumePrologue]] }>();
const chapters = {
  qi: ["第一卷","少年初入仙门","炼气","上岸"],
  foundation: ["第二卷","初露锋芒","筑基","踏剑出山"],
  golden: ["第三卷","恩怨未了","金丹","推门出关"],
  emergence: ["第四卷","人间绝顶","元婴","步入礼庭"],
  heaven: ["第五卷","天地之外","叩天门","推演破界之法"],
} as const;
const volume = props.volume ?? "qi";
const [number,title,realm,enter] = chapters[volume];
const prelude = props.riverAhead && volume !== "qi" ? prologues[volume] : undefined;
const verses = prelude ? [prelude.lines] : volume === "emergence" ? [[
  "劫云散尽，满座衣冠皆起。",
  "阶前万剑低垂，独有一剑未归鞘。",
  "我抬眼望去，是天门外的星光。",
]] : volume === "golden" ? [[
  "丹成之夜，群峰一齐鸣钟。",
  "故乡寄来的旧帖，纸已泛黄。",
  "折缝里，还藏着半枚朱印。",
]] : volume === "foundation" ? [[
  "出关时，山下才响第一声钟。",
  "剑光落在峰头，钟声还未歇。",
  props.lostNotes ? "云开处，正是当年失书的山口。" : "山外千峰，谁肯来试我这一剑？",
]] : props.riverAhead ? [
  ["十四岁，我从药乡去听松山送药。", "药篓刚挪上船头，江心忽然一亮。", "船家喊了一声。水上有人动剑！"],
] : props.male ? [
  ["你生在江畔的药乡。", "十四岁这年，随船送药去听松山。", "怀里揣着温蘅写的引荐信。"],
  ["渡头二人争一株草，剑气掀翻药篓。", "青岳宗来人一拂袖，满江风浪俱平。", "那两人还在躬身，剑光已过千峰。"],
] : [
  ["你生在江畔的药乡。", "家里晒的药，年年送往听松山。", "青岳宗的修士沿江护船。"],
  ["十四岁这年，你又上了药船。", "这回，怀里多了一封引荐信。", "温蘅邀你上山学道。"],
];
const page = ref(0);
const show = useCinema();
const screening = ref(false);
const panel = ref<HTMLButtonElement>();
const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const paused = ref(document.hidden);
let remaining = 6600;
let start = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let cover: ReturnType<typeof setTimeout> | undefined;
let accent: ReturnType<typeof setTimeout> | undefined;
let sounded = false;
function clearTimers() {
  clearTimeout(cover);
  clearTimeout(timer);
  clearTimeout(accent);
}
function schedule() {
  if (paused.value || reduced || screening.value) return;
  start = performance.now();
  if (prelude && !props.fromFilm && remaining > 5990)
    cover = setTimeout(() => emit("covered"), remaining - 5990);
  if (prelude && !sounded) accent = setTimeout(() => {
    sounded = true;
    if (props.audible) emit("accent", prelude);
  }, Math.max(0, remaining - 4850));
  timer = setTimeout(advance, remaining);
}
function visibility() {
  if (paused.value === document.hidden) return;
  paused.value = document.hidden;
  if (paused.value) {
    clearTimers();
    remaining = Math.max(0, remaining - (performance.now() - start));
  } else schedule();
}
function advance() {
  clearTimers();
  if (screening.value) return;
  if (reduced || page.value === verses.length - 1) return emit("finish");
  // The film tells the second verse. Keep the text when playback is unavailable.
  if (volume === "qi" && props.male && show?.({ kind: "stillRiver" }, () => emit("finish"))) {
    screening.value = true;
    return;
  }
  page.value++;
  remaining = 6600;
  schedule();
}
onMounted(() => {
  if (prelude && reduced) emit("covered");
  panel.value?.focus({ preventScroll:true });
  document.addEventListener("visibilitychange", visibility);
  schedule();
});
onBeforeUnmount(() => {
  clearTimers();
  document.removeEventListener("visibilitychange", visibility);
});
</script>

<template>
  <section v-if="!screening" class="arrival-verse" :class="{ paused, still: reduced, last: page === 1, volume: male, journey: !!prelude, linked: fromFilm }" :data-volume="volume" :aria-label="male ? number + ' · ' + realm + '篇 · ' + title : '药乡来客'">
    <PrologueLandscape v-if="prelude && volume !== 'qi'" :chapter="volume" />
    <button ref="panel" class="verse-page" type="button" @click="advance"
      @keydown.space.prevent="!$event.repeat && advance()" @keydown.enter.prevent="!$event.repeat && advance()">
      <span class="inscription">
        <span v-if="male" class="place"><small>{{number}}</small><i></i>{{title}}<span class="seal">{{realm}}</span></span>
        <span v-else class="place"><small>青玄界</small><i></i>听松渡<span class="seal" aria-hidden="true">听松</span></span>
        <span :key="page" class="lines" aria-live="polite">
          <span v-for="(line, i) in reduced ? verses.flat() : verses[page]" :key="line"
            :style="male ? { animationDelay: (.22 + i * 1.52) + 's', '--glyphs': line.length } : { animationDelay: (.18 + i * .88) + 's' }">{{ line }}</span>
        </span>
      </span>
      <span class="turn">{{ !reduced && page < verses.length-1 ? '继续' : riverAhead && volume==='qi' ? '望向江心' : prelude?.enter ?? enter }} <i></i></span>
    </button>
    <button v-if="male && !reduced && !page" class="skip-volume" type="button" @click="emit('finish')">跳过序幕 <kbd>Esc</kbd></button>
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
.arrival-verse.volume ~ .immersive-shell .volume-view :is(header,.words,.action-bank,.response,h1) {
  visibility:hidden;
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
.arrival-verse[data-volume="emergence"] {
  background:linear-gradient(90deg,#12172640,#161932ed 87%),url("/art/world-story/golden/dao-discussion-terrace.webp") center/cover #171d2b;
}
.arrival-verse[data-volume="golden"] {
  background:linear-gradient(90deg,#26150220,#281a0ee8 87%),url("/scenes/cloud-frontier.jpg") center/cover #26190a;
}
.arrival-verse[data-volume="foundation"] {
  background:linear-gradient(90deg,#061a2640,#081f26ed 87%),url("/art/foundation-journey/journey-fork.webp") center/cover #0c2229;
}
.arrival-verse.journey { background: #0d2026; }
.journey.paused :deep(*) { animation-play-state:paused; }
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
.volume .lines > span { animation:ink-column 1.45s steps(var(--glyphs)) both; }
@keyframes ink-column { from { clip-path:inset(0 0 100%); } to { clip-path:inset(0); } }
.volume:not([data-volume="qi"]) .lines { font-size:min(3.1vh,1.92vw); }
.volume .place { gap:.46em; }
.volume .lines { align-items:start; }
.volume .lines > span { align-self:flex-start; }
.volume .skip-volume {
  position:absolute; bottom:5%; left:4%; padding:0 12px; min-height:44px;
  color:#fff1cf; font-size:15px; text-shadow:0 1px 5px #000,0 1px 2px #000;
}
.skip-volume kbd { font:inherit; margin-left:.4em; border:1px solid #ebcd9188; padding:.12em .3em; }
.lines > span:nth-child(2) { padding-inline-start:1.1em; }
.lines > span:nth-child(3) { padding-inline-start:2.1em; }
@keyframes write { from { opacity:0; transform:translateY(-.3em); filter:blur(4px) } to { opacity:1; transform:none; filter:none } }
@keyframes leave { 0%,89% {opacity:1} 100% {opacity:0} }
@media (prefers-reduced-motion:no-preference) {
  .arrival-verse { animation:ink-in .68s ease-in-out both; }
  .arrival-verse.last { animation:leave 6.6s ease-in both; }
  .arrival-verse.journey { animation:page-turn 6.6s ease-in-out both; }
  .arrival-verse.journey.linked { animation:leave 6.6s ease-in both; }
  .journey.linked::after {
    content:""; position:absolute; inset:0; pointer-events:none;
    background:url("/art/ui/cloud-bank.svg") center/cover,
      radial-gradient(ellipse at 58% 38%,#40616b,#0e252e 85%);
    background-blend-mode:soft-light;
    animation:clear-mist .6s ease-in-out both;
  }
  @keyframes clear-mist { to { opacity:0; } }
  @keyframes page-turn { 0%,100% {opacity:0} 9%,91% {opacity:1} }
  @keyframes ink-in { from { opacity:0 } to { opacity:1 } }
}
.paused,.paused .lines,.paused .lines > span { animation-play-state:paused; }
.still .lines,.still .lines > span { animation:none; }
.volume.still .lines { gap:.82em; }
@media(max-aspect-ratio: 1/1) {
  .volume .lines { font-size:min(3.15vh,4vw); }
  .volume.still .lines { gap:.45em; font-size:min(3.1vh,5vw); }
  .volume .place { font-size:min(5vh,7vw); }
}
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
