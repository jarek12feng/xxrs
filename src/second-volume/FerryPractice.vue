<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from "vue";
import type { State } from "../world";
import { realmSoundKey, stopRealmSoundKey } from "../presentation/realm-effects";
import { useRoadSound } from "./road-sound";
import { ferryCast } from "../high-realms/ferry-spar";
import { combatArts, type CombatArt } from "../combat";

interface Action {
  id: string;
  text: string;
  hint: string;
  blocked: string;
}
const props = defineProps<{ game: State; actions: readonly Action[]; locked: boolean }>();
const emit = defineEmits<{ take: [id: string] }>();
const play = inject(realmSoundKey, null);
const stop = inject(stopRealmSoundKey, null);
const sound = useRoadSound();
const field = ref<HTMLElement>();
const action = computed(() => props.actions[0]?.id.slice(5));
const path = computed(() => props.game.high?.homeward?.path ?? []);
const staff = computed(() => ["staffParry", "staffSweep"].includes(action.value));
const spar = computed(() => path.value.at(-1)?.endsWith(":spar"));
const lastMove = computed(() => path.value.at(-1)?.split(":")[0]);
const exchange = computed(() => spar.value && (lastMove.value === "staffAuto" || lastMove.value?.startsWith("staffTurn-")));
const pose = computed(() => {
  if (!exchange.value) return "";
  const key = lastMove.value!.slice("staffTurn-".length);
  if (Object.hasOwn(combatArts, key)) return combatArts[key as CombatArt].move;
  return key === "guard" || key === "herb" ? "guard" : key === "discern" ? "discern" : "strike";
});
const tea = computed(() => action.value === "staffTea");
const memory = computed(() => spar.value || ["staffSword", "staffMatch", "staffTable"].includes(action.value));
const token = computed(() => lastMove.value === "staffBottle" ? "foundation-pill" :
  lastMove.value === "staffLetter" ? "family-letter" : "");
const parry = computed(() => action.value === "staffMatch" && !token.value || exchange.value);
const rising = computed(() => path.value.includes("staffSweep:young"));
const head = computed(() => ferryCast(props.game) === "staffParry");
const legacy = computed(() => path.value[0] === "staffRiver:ferrier");
const cast = ref(0);
const half = computed(() => !pouring.value && fill.value >= .38 && fill.value <= .68 &&
  props.actions.some(a => a.id === "road-staffHalfTea"));

function take(id: string) {
  if (!props.locked && props.actions.some(a => a.id === id && !a.blocked)) emit("take", id);
}
function catchEnd(upper: boolean) {
  if (props.locked) return;
  if (upper === head.value) return take(upper ? "road-staffParry" : "road-staffSweep");
  if (path.value.at(-1)?.endsWith(":miss")) {
    sound("water-drop");
    cast.value++;
    return;
  }
  take(legacy.value ? "road-staffDrop" : upper ? "road-staffParry" : "road-staffSweep");
}
const fill = ref(0);
const pouring = ref(false);
let frame = 0;
let last = 0;
let source = "";
function pause() {
  cancelAnimationFrame(frame);
  if (pouring.value) stop?.("spring-rill");
  pouring.value = false;
  source = "";
}
function pour(time: number) {
  if (props.locked || !tea.value || !pouring.value) return pause();
  if (last) fill.value = Math.min(1, fill.value + Math.min(55, time - last) / 1500);
  last = time;
  if (fill.value >= 1) {
    pause();
    take("road-staffTea");
  } else frame = requestAnimationFrame(pour);
}
function start(input: string) {
  if (props.locked || pouring.value || !tea.value) return;
  source = input;
  last = 0;
  pouring.value = true;
  play?.("spring-rill");
  frame = requestAnimationFrame(pour);
}
function lift(e: PointerEvent) {
  if (e.button !== 0 || !e.isPrimary) return;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  start("pointer");
}
function tabStops() {
  return Array.from(field.value?.querySelectorAll("button") ?? []).filter(b => b.tabIndex >= 0 && !b.disabled);
}
function down(e: KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey || props.locked) return;
  if (tea.value && (e.code === "KeyF" || e.code === "Enter" && (e.target as HTMLElement).classList.contains("lift"))) {
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) start(e.code);
    return;
  }
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
  const buttons = tabStops();
  if (buttons.length < 2) return;
  e.preventDefault();
  e.stopPropagation();
  const at = buttons.findIndex(b => b === document.activeElement);
  const step = ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1;
  buttons[(at + step + buttons.length) % buttons.length]?.focus({ preventScroll: true });
}
function up(e: KeyboardEvent) {
  if (source === e.code) pause();
}
const step = computed(() => props.game.qiJourney.volume?.step);
watch(step, () => {
  cast.value = 0;
  fill.value = 0;
  pause();
});
watch([step, action, () => props.locked], async () => {
  if (props.locked) return pause();
  await nextTick();
  tabStops()[0]?.focus({ preventScroll: true });
}, { immediate: true });
onBeforeUnmount(pause);
</script>

<template>
  <section ref="field" class="ferry-play" aria-label="青石渡" :class="[{ memory, parry, staff, spar }, pose]"
    @keydown="down" @keyup="up" @focusout="pause">
    <template v-if="tea">
      <div class="desk" aria-hidden="true"></div>
      <div class="ware" :class="{ pouring }" :style="{ '--tea': fill }">
        <div class="cup" aria-hidden="true"><i></i></div>
        <div class="pot" aria-hidden="true"></div>
        <i v-if="pouring" class="drops" aria-hidden="true"></i>
        <button class="lift" type="button" :disabled="locked" aria-label="按住茶壶为陆迟斟茶"
          :aria-pressed="pouring" data-step="road-staffTea" @pointerdown.prevent="lift"
          @pointerup="pause" @pointercancel="pause" @lostpointercapture="pause" @blur="pause"></button>
        <button v-if="half" class="offer" type="button" :disabled="locked" aria-label="递出半盏茶"
          @click="take('road-staffHalfTea')"></button>
      </div>
      <div class="guide" aria-live="polite">
        {{ pouring ? fill < .38 ? "茶入盏" : fill <= .68 ? "半盏了，松手可留" : "将满" :
          half ? "点杯递茶，或提壶续满" : fill ? "再提壶，续满这一盏" : "按住茶壶或 F 斟茶 · 半盏可停" }}
        <progress :value="fill" max="1" aria-label="杯中茶"></progress>
        <button v-if="half" type="button" :disabled="locked" class="half" data-step="road-staffHalfTea"
          @click="take('road-staffHalfTea')">半盏便好</button>
      </div>
    </template>
    <template v-else>
      <div v-if="memory" class="river" aria-hidden="true"></div>
      <img v-if="spar && lastMove==='staffRead'" class="echo-oar" src="/art/scene-people/qingshi-ferrywoman.webp" alt="收篙的倒影"
        @animationstart="!locked && sound('water-drop')">
      <img v-if="token" :key="token" class="memory-item" :src="'/art/items/' + token + '.webp'" alt="">
      <div :key="'me' + step" class="player" :class="{ crossing: parry }" aria-hidden="true"></div>
      <div v-if="memory" :key="'lu' + step" class="boy" :class="{ fading: action === 'staffTable', rising }" aria-label="江中少年陆迟的倒影" role="img">
        <img class="luc" src="/art/characters/luchi.webp" alt="">
        <img class="old-blade" src="/art/items/sword.webp" alt="">
        <img class="fist" src="/art/characters/luchi.webp" alt="">
      </div>
      <img v-if="parry" :key="'hit' + step" class="contact" :src="pose==='discern' || pose==='guard' ? '/art/scene-signs/water.webp' : '/art/scene-signs/slash.webp'" alt=""
        @animationstart="!locked && sound(pose==='discern' || pose==='guard' ? pose : 'blade-ring')">
      <div v-if="!memory" class="woman">
        <div :key="step + '-' + cast" :class="{ dipping: staff, head }" class="oar">
          <img src="/art/scene-people/qingshi-ferrywoman.webp" alt="撑篙的姑娘">
          <template v-if="staff">
            <i class="bead" aria-hidden="true" @animationstart="!locked && sound('water-drop', .34)"></i>
            <button v-for="part in ['head','tail']" :key="part" type="button" :class="['reach',part]"
              :aria-label="part === 'head' ? '接篙头' : '接篙尾'" :disabled="locked" tabindex="-1"
              @click="catchEnd(part==='head')"></button>
          </template>
        </div>
      </div>
      <div v-if="staff" class="moves catch">
        <button type="button" data-step="road-staffParry" :disabled="locked" @click="catchEnd(true)">接篙头，沉腕卸力</button>
        <button type="button" :disabled="locked" @click="cast++">再看一遍</button>
        <button type="button" data-step="road-staffSweep" :disabled="locked" @click="catchEnd(false)">接篙尾，翻腕回挑</button>
      </div>
      <div v-else class="moves">
        <button v-for="a of actions" :key="a.id" :disabled="locked || !!a.blocked"
          type="button" :data-step="a.id" @click="take(a.id)">
          <img v-if="a.id === 'road-staffBottle' || a.id === 'road-staffLetter'" class="clue"
            :src="a.id === 'road-staffBottle' ? '/art/items/foundation-pill.webp' : '/art/items/family-letter.webp'" alt="">
          {{ a.text }}
          <small v-if="a.hint && (spar || a.id==='road-staffMatch')">{{ a.hint }}</small>
        </button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.ferry-play {
  position: absolute; inset: 0; z-index: 6; pointer-events: none;
  container-type: size; overflow: hidden;
  background: linear-gradient(transparent 70%, #091c24a8);
}
.ferry-play img { display: block; pointer-events:none; user-select: none; }
.ferry-play button { pointer-events: auto; touch-action: manipulation; cursor:pointer; color:#fff4d5; }
.ferry-play button:focus-visible { outline: 3px solid #ffdc86; outline-offset: 4px; }
.ferry-play button:disabled { pointer-events:none; }
.woman, .player, .boy {
  position:absolute; left:65%; bottom:17%; height:51%; transform:translateX(-50%);
  filter:drop-shadow(0 6px 5px #141d24a3);
}
.woman { aspect-ratio:2/3; transform-origin:50% 100%; transition:height .5s; }
.oar, .oar > img { height:100%; width:100%; }
.staff .woman { height:57%; left:62%; }
.dipping { animation: recoil .94s ease-out; transform-origin:50% 97%; }
.player { height:56%; left:30%; aspect-ratio:3/4; background:url('/art/hero-life/nascent-idle.webp') center/contain no-repeat; }
.reach, .bead {position:absolute; left:74%; top:94%; transform:translate(-50%,-50%)}
.reach.head, .head .bead {left:17%;top:3%}
.reach {width:9cqh;min-width:42px;aspect-ratio:1;border:none;border-radius:50%;background:transparent}
.reach:hover {box-shadow:0 0 20px 3px #cefcff inset}
.bead {
  width:3.8cqh; aspect-ratio:.78; border-radius:55% 55% 70% 70%; pointer-events:none;
  background:radial-gradient(circle at 35% 30%,#fff 9%,#5cd5ff 23%,#05304f 58%,#b7ffff 75%);
  box-shadow:0 1px 4px 2px #022737,0 0 16px 5px #71eeff; animation:drip 1.15s .38s 2 both;
}
.bead:after { content:"";position:absolute;inset:-85%;background:url('/art/scene-signs/water.webp') center/contain no-repeat;opacity:.44 }
@keyframes drip {
  0% {translate:0 -2cqh;scale:.25;opacity:.5}
  45% {translate:0 0;scale:1.15;opacity:1}
  82% {translate:0 5cqh;opacity:0}
  83% {translate:0 0;opacity:0}
  100% {opacity:1}
}
.moves,.guide { position:absolute; bottom:4%; width:max-content; max-width:96%; left:50%; transform:translateX(-50%); display:flex; align-items:center; justify-content:center; gap:.8em; }
.moves button, .guide {
  padding:.65em 1.45em; min-height:40px; border:1px solid #e1c895b8; border-radius:4px;
  background:linear-gradient(100deg,#0a2934ee,#163b42fa,#102736ee); box-shadow:0 4px 20px #08182375;
  font:600 clamp(15px,2.9cqh,24px)/1.3 "STKaiti","KaiTi","SimSun",serif; color:#ffe5b4;
}
.moves button:hover { background:#325554; }
.moves img.clue {display:inline-block;width:1.9em;height:1.9em;object-fit:contain;vertical-align:middle;margin-right:.3em}
.memory-item {position:absolute;top:46%;height:18%;left:48%;transform:translateX(-50%);filter:drop-shadow(0 0 15px #f0ce91);animation:emerge .5s ease both}
.echo-oar {position:absolute;left:42%;height:40%;bottom:27%;opacity:.52;filter:drop-shadow(0 0 6px #94ffff);mask-image:linear-gradient(#000 60%,transparent);animation:recall 1.4s ease both}
@keyframes recall {from {opacity:0;translate:12% 8%} to {opacity:.52;translate:0 0}}
.moves small {display:block;color:#cde2db;font-size:.76em;font-weight:400}
.spar .moves { width:96%;flex-wrap:wrap;gap:.5em;bottom:3% }
.spar .moves button {padding:.45em .65em;font-size:clamp(14px,2.45cqh,21px)}
.spar .moves button[data-step="road-staffRead"] {background:#145355eb;border-color:#94e5dc}
.spar .moves button:last-child,.catch button:nth-child(2) {background:#142933db;color:#d2e4dc}
.guide .half {background:#79441d;border:1px solid #ffcc7d;border-radius:4px;padding:.35em 1em;font:inherit}
.guide small { color:#d5ece5; font-size:.85em; font-weight:400; }
.guide progress { accent-color:#e6bf71; width:8em; height:.55em; }
.river { position:absolute; inset:0; background:linear-gradient(#0c283b42,#09243212 60%,#03132866),url('/art/cloud-prologue/river.webp') center/cover; animation: emerge 1s ease both; }
.memory .player { left:34%; }
.boy { left:62%; height:52%; aspect-ratio:427/640; filter:drop-shadow(0 0 14px #8cf1ff); animation:emerge 1.2s ease both; }
.luc,.fist { transform:scaleX(-1); height:100%; width:100%; opacity:.9; mask-image:linear-gradient(#000 68%,transparent 100%); }
.fist { position:absolute; inset:0; opacity:1; clip-path:ellipse(3.5% 2.6% at 38% 52.5%); }
.old-blade { position:absolute; width:70%; left:6.5%; top:44.8%; transform-origin:78.6% 16.7%; filter:drop-shadow(0 0 5px #7ce3ff); }
.player.crossing { height:62%; aspect-ratio:2/1; background-image:url('/art/hero-life/nascent-blade.webp'); background-size:200% 200%; background-position:0 0; animation:advance .75s ease-out both; }
.spar .player {background-image:url('/art/hero-life/qi-idle.webp')}
.spar .player.crossing {background-image:url('/art/hero-life/qi-blade.webp')}
.guard .player.crossing,.discern .player.crossing {height:57%;aspect-ratio:3/4;background:url('/art/hero-life/qi-guard.webp') center/contain no-repeat;left:39%}
.discern .player.crossing {background-image:url('/art/hero-life/qi-awaken.webp')}
.guard .contact,.discern .contact {height:30cqh;object-fit:contain}
.spar .boy:not(.fading) {opacity:.96}
.parry .boy { left:calc(34% + 54cqh); animation:reply .8s ease-out both; }
.parry .old-blade { animation:catch .7s ease-out both; }
.parry .rising .old-blade { animation-name:lift; }
.spar:is(.guard,.discern) .boy .old-blade {animation-name:ward}
.contact { position:absolute; left:calc(34% + 12cqh); top:38%; width:34cqh; mix-blend-mode:screen; animation:spray .75s .4s both; }
.boy.fading { animation:fade 2.4s ease-out both; }
@keyframes recoil { 45% { transform:rotate(4deg); } }
@keyframes emerge { from {opacity:0} }
@keyframes advance { from { transform:translateX(-66%) } to { transform:translateX(-46%) } }
@keyframes reply { from { transform:translateX(-50%) } to { transform:translateX(-84%) } }
@keyframes catch { from { transform:rotate(80deg) } to {transform:rotate(50deg)} }
@keyframes lift { from { transform:rotate(0) } to {transform:rotate(51deg)} }
@keyframes ward { from { transform:rotate(20deg) } to {transform:rotate(89deg)} }
@keyframes spray { 0% {transform:scale(.15);opacity:0} 20% {opacity:1} 100%{opacity:0;transform:scale(1.5)} }
@keyframes fade { to {opacity:0;filter:blur(10px);transform:translate(-50%,12%)} }

/* Use the original celadon set as two separate sprites. The tea follows
   the spout as it tilts over the cup. */
.desk { position:absolute; inset:0; background:linear-gradient(#0d161faa,transparent 48%,#140a0670),url('/art/memory-cinema/table.webp') 43% 20%/cover; animation:emerge .55s ease-out; }
.ware { position:absolute; height:130%; aspect-ratio:512/342; top:33%; left:50%; transform:translateX(-33%); filter:drop-shadow(0 9px 6px #391a0b99); }
.pot, .cup { position:absolute; inset:0; background:url('/art/nascent-crossing/ceremony-tea-v1.webp') center/contain no-repeat; }
.pot { clip-path:polygon(18.36% 17.11%,19.14% 14.47%,20.41% 13.01%,21.29% 12.57%,22.46% 13.16%,22.95% 13.89%,23.44% 12.28%,25.20% 11.11%,26.95% 10.53%,26.46% 9.06%,26.95% 7.46%,27.83% 7.16%,28.81% 7.75%,29.30% 9.06%,28.91% 10.53%,30.57% 11.11%,32.13% 12.28%,32.71% 13.30%,32.71% 14.47%,33.69% 15.35%,35.94% 12.28%,36.91% 12.28%,37.99% 13.16%,36.91% 13.74%,35.94% 15.94%,35.74% 18.71%,35.16% 21.05%,34.57% 21.93%,33.98% 24.12%,33.01% 25.73%,31.64% 27.05%,31.35% 28.36%,29.69% 28.95%,27.83% 29.09%,25.98% 28.95%,24.12% 28.36%,23.93% 27.19%,22.17% 24.85%,21.58% 23.68%,20.31% 22.81%,19.34% 21.64%,18.65% 19.74%,18.36% 17.11%,19.73% 17.11%,20.02% 19.44%,21.09% 21.20%,21.39% 17.98%,22.27% 15.35%,21.48% 14.18%,20.70% 14.47%,20.02% 15.64%,19.73% 17.11%); transform-origin:28% 18%; transition:transform .25s; }
.pouring .pot { transform:translate(2.4%,-9%) rotate(36deg); }
.cup { clip-path:polygon(35.16% 25.88%,35.64% 25.00%,37.21% 24.27%,40.04% 23.68%,42.68% 24.12%,44.34% 24.71%,45.31% 26.02%,44.53% 29.39%,43.36% 31.73%,42.38% 32.89%,42.19% 34.06%,40.63% 34.50%,38.09% 34.06%,37.79% 32.89%,36.72% 31.58%,35.74% 29.24%); }
.cup i { position:absolute; left:35.9%; width:8.8%; top:24.3%; height:3.8%; border-radius:50%; background:radial-gradient(ellipse at 40% 60%,#ae6a1d,#58310a); transform:translateY(calc((1 - var(--tea)) * 60%)) scale(var(--tea)); }
.drops { position:absolute; left:39.55%; top:13.5%; height:14%; width:.75%; border-radius:50%; background:linear-gradient(90deg,#753502,#ffe2a1,#b46515); animation:flow .27s ease-in both; transform-origin:50% 0; }
@keyframes flow { from { transform:scaleY(0) } }
.lift { position:absolute; left:17%; top:4%; width:22%; height:28%; border:none; padding:0; border-radius:50%; background:transparent; touch-action:none; }
.offer {position:absolute;left:35%;top:23.5%;width:10.5%;height:11.5%;padding:0;border:none;background:transparent;border-radius:45%}
.ware:has(.offer) .cup {filter:brightness(1.14)}
.offer:is(:hover,:focus-visible) {box-shadow:0 0 18px 5px #ffdc86}
.ferry-play .lift:focus-visible { outline:none; }
.ware:has(.lift:focus-visible,.lift:hover) { filter:drop-shadow(0 0 9px #ffe9b6) drop-shadow(0 8px 7px #301a0c); }
@media (prefers-reduced-motion:reduce) {
  .ferry-play * { animation:none!important;transition:none!important; }
  .parry .old-blade { transform:rotate(57deg) }
  .parry .boy { transform:translateX(-84%); }
  .contact,.boy.fading {display:none}
}
</style>
