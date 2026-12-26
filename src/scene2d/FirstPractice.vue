<script setup lang="ts">
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { styleSoundKey } from "./combat/style-sound";
import NarrativeStage, { type SceneHotspot } from "./NarrativeStage.vue";
import type { State } from "../core";
import { techniques } from "../core";
import { combatStyle } from "../combat/game";
import { practiceComparison, practiceLesson } from "./practice-comparison";
import { workshopQuote } from "../workshop/rules";
import { practicePair } from "./practice-pair";
import { teacherAt } from "../initiation/teacher";
import PracticePair from "./PracticePair.vue";
import PracticeComparison from "./PracticeComparison.vue";
import { actorAppearance, heroArt } from "../presentation/art";
import type { Move } from "../expedition/content";
// The yard projects a training silhouette, independent of the player's equipment.
const targetArt = actorAppearance('hero-male-qi', 'attack', -1);
const yardPoints = computed<SceneHotspot[]>(() => [
  { id: "guide", kind: "person", label: guide.value.speaker, speaker: guide.value.speaker, actorControl: true, x: 9, y: 65,
    speech: lesson.value ? {
      guard: "站稳。剑锋扫到脚边，先架住这一剑，再借草气。押车时，身后可没地方退。",
      strike: "看它的后脚。等这一剑扫空，抢进半步。剑尖抵到胸前就收住。",
      discern: "两道剑影，你盯着剑尖做什么？看脚底。哪边扬了尘，哪边才落了脚。",
    }[lesson.value.move] : "看它的后脚。剑尖压下来，稳住脚跟，等它扫空再进半步。" },
  { id: "target", label: "练习阵影", actorControl: true, x: 46, y: 65 },
]);
const selected = ref("target");
const props = withDefaults(
  defineProps<{ game: State; busy: boolean; standalone?: boolean }>(),
  { standalone: false },
);
const emit = defineEmits<{ close: []; cultivate: []; forge: [] }>();
const guide = computed(() => teacherAt(props.game, 'jian'));
const stroke = ref(0);
const paired = ref(false);
const dispersed = ref(false);
const scattered = ref(false);
const guardStart = ref(false);
function beginPair() {
  if (props.busy) return;
  guardStart.value = move.value === "guard" && (borrowedHerb.value || !lesson.value?.needsHerb);
  paired.value = true;
  scattered.value = dispersed.value = borrowedHerb.value = false;
}
const pair = computed(() => props.game.realm ? null : practicePair(props.game));
watch(selected, () => { paired.value = false; dispersed.value = false; });
const audio = inject(styleSoundKey, null);
const playback = useActorPlayback<Move>();
// A cue can outlast the pose. The combat channel replaces it on the next move.
onBeforeUnmount(() => { if (stroke.value) audio?.stop(); });
const appearance=computed(()=>actorAppearance(heroArt(props.game),playback.frame.value==='strike'?'attack':playback.frame.value?'guard':'idle',1));
const borrowedHerb = ref(false);
const practiceMoves = ref<HTMLElement>();
function practice(id: Move, borrow = borrowedHerb.value) {
  if (props.busy) return;
  borrowedHerb.value = id === "guard" && borrow;
  move.value = id;
  stroke.value++;
  // Reduced motion skips the lunge but still holds the chosen pose long enough to read.
  playback.play([{value:id,durationMs:650}],[{value:id,durationMs:1200}]);
  if (playback.frame.value) audio?.play(borrowedHerb.value ? "spring-return" : id);
}

async function borrowForFirstGuard() {
  practice("guard", true);
  await nextTick();
  practiceMoves.value?.querySelector('button')?.focus({ preventScroll: true });
}

const move = ref<Move | null>(null);
const lesson = computed(() => practiceLesson(props.game));
const practiceTell = computed(() => {
  const cue = lesson.value;
  if (!cue) return style.value.description;
  if (!move.value) return cue.opening;
  if (move.value !== cue.move) return cue.retry;
  const reply = borrowedHerb.value ? "你借草气稳住脚跟，吐息又接上了一轮。" : cue.response;
  return props.game.expedition.cleared === 0 ? reply + cue.escort : reply;
});
const open = ref(false);
watch(
  () => props.game.journey.main,
  () => {
    playback.stop();
    paired.value = false;
    move.value = null;
    borrowedHerb.value = false;
    selected.value = "target";
    open.value = false;
  },
);
watch(() => props.game.herbs, () => { borrowedHerb.value = false; });
const main = computed(() => props.game.journey.main);
const style = computed(() => combatStyle(props.game));
const moves = [
  ["guard", "守势"],
  ["strike", "反击"],
  ["discern", "辨影"],
] as const;
const comparison = computed(() => move.value ? practiceComparison(props.game, move.value) : null);
const swordOffer = computed(() => {
  const s = props.game;
  if (move.value !== "strike" || s.journey.main !== "blade" || s.realm || s.journey.relics.sword) return "";
  if (s.expedition.cleared >= 1 && !s.journey.learning.relic) return "";
  const quote = workshopQuote(s, {product: "sword", method: "commission"});
  const stones = Math.max(0, quote.stones - s.stones);
  const herbs = Math.max(0, quote.herbs - s.herbs);
  const price = `炉房替人打第一把听松灵剑，收灵石 ${quote.stones}、灵草 ${quote.herbs}。`;
  const purse = stones ? `还差 ${stones} 枚灵石，可在炉房劳作筹钱。` : "";
  const medicine = herbs ? `还少 ${herbs} 株灵草。药铺缺人分拣潮药，肯拿四株好草付工钱。` : "";
  const preview = comparison.value?.withFirstSword;
  const benefit = preview ? `换上一阶听松灵剑，刚才那一击预计能伤敌 ${preview.damage}。` : "";
  const timing = s.expedition.cleared ? "" : "先炼能在护车时挑刀，也可等护送成功再选剑作谢礼。";
  return benefit + timing + price + (purse || medicine ? purse + medicine : "行囊里的钱和草都够了。");
});
</script>
<template>
  <NarrativeStage
    v-if="standalone && main && game.journey.learning.book"
    class="practice-stage first-practice-yard"
    aria-label="第一册功法试招"
    stage-key="first-practice"
    image="/art/initiation/tingsong-admission-court.webp"
    :title="`${techniques[main].name} · 药坪试招`"
    :goal="guide.speaker + '在坪边候着，点他听指点，点阵影挑一招。'"
    :hotspots="yardPoints"
    :active="selected"
    @select="selected = $event"
    @close="selected = ''"
  >
    <template v-if="selected !== 'target'" #heading-actions>
      <button @click="emit('close')">离开药坪</button>
    </template>
    <template #status
      ><span>自由试招 · 不耗年月与物资 · 不留伤势 · 无奖励</span></template
    >
    <template #world="{ choose }">
      <div class="practice-actors" :data-pair="paired ? main : undefined" :class="[playback.frame.value, { 'borrowed-herb': borrowedHerb && move === 'guard' }]">
        <button type="button" class="yard-point practice-guide" data-hotspot="guide" :aria-label="guide.speaker" :aria-pressed="selected === 'guide'" @click="choose('guide')">
          <img :src="guide.actor" :alt="guide.speaker" />
          <span>{{ guide.speaker }}</span>
        </button>
        <img
          :key="`stroke-${stroke}`" :src="appearance.src" :style="{transform:`scaleX(${appearance.flipX ? -1 : 1})`}"
          alt="主角试演所学功法"
        />
        <span v-if="paired" class="practice-cart" :class="{ scattered }" aria-hidden="true"><img src="/art/escort/cart.webp" alt="" /><img src="/art/items/herbs.webp" alt="" /></span>
        <button type="button" class="yard-point practice-target" :class="{dispersed: paired && dispersed}" :disabled="paired && dispersed" data-hotspot="target" aria-label="练习阵影" :aria-pressed="selected === 'target'" @click="choose('target')">
          <i class="target-shadow" aria-hidden="true"></i>
          <img class="array-shadow" :src="targetArt.src" :style="{transform:targetArt.flipX ? 'scaleX(-1)' : undefined}" alt="横剑扫来的练习阵影" />
          <span>练习阵影</span>
        </button>
        <i v-if="playback.frame.value" class="practice-trace" aria-hidden="true"></i>
      </div>
    </template>
    <div v-if="selected === 'guide'" class="conversation-actions">
      <button type="button" :disabled="busy" @click="selected = 'target'">照{{ guide.speaker }}的指点试一招</button>
    </div>
    <div v-else class="practice-console">
      <PracticePair v-if="paired && pair" :pair="pair" :game="game" :guard-start="guardStart" @scatter="scattered = $event" @disperse="dispersed = $event" :busy="busy" @pose="practice($event, false)" @close="paired = false; move = null" />
      <div v-else>
        <p class="practice-tell" aria-live="polite">{{ practiceTell }}</p>
        <div ref="practiceMoves" class="practice-moves">
          <button
            v-for="[id, label] in moves"
            :key="id"
            :class="{ 'lesson-move': lesson?.move === id && (!lesson.needsHerb || borrowedHerb) }"
            :disabled="busy"
            :aria-pressed="move === id"
            @click="practice(id)"
          >
            {{ label }}
          </button>
        </div>
        <button v-if="move !== 'guard' && lesson?.needsHerb" class="practice-borrow lesson-move" :disabled="busy" @click="borrowForFirstGuard">
          借一株草，试守回气
        </button>
        <PracticeComparison v-if="comparison && move" :comparison="comparison" :move="move" :technique="techniques[main].name" :borrowed-herb="borrowedHerb" :busy="busy" @compare-herb="practice('guard', $event)" />
        <button v-if="lesson && pair" class="practice-pair" :disabled="busy" @click="beginPair">{{ move === "guard" && (borrowedHerb || !lesson.needsHerb) ? "守住车尾，接第二招" : "与阵影拆两招 · 护篓接招" }}</button>
        <details v-if="swordOffer"><summary>看看实剑能做什么</summary><p>{{ swordOffer }}</p><button :disabled="busy" @click="emit('forge')">去炉房看剑</button></details>
        <details><summary>{{ techniques[main].name }}的用法</summary><p>{{ style.description }}</p></details>
      </div>
    </div>
    <template v-if="selected === 'target'" #inspector-footer>
      <div class="practice-departure">
        <button class="practice-exit" @click="emit('close')">
          {{ game.adventure.road.thanked ? "收剑，返回行旅" : "结束试招，回访药工问路" }}
        </button>
        <button class="practice-exit" :disabled="busy" @click="emit('cultivate')">先回山居修炼</button>
        <p v-if="!game.adventure.road.thanked" class="practice-next">旧图指向青嶂关药道，缺角在坊市郁青手里。</p>
      </div>
    </template>
    <template #notes
      ><p>
        绳阵扫到身前便会收住。你可以换个招式再试，练熟了再下山。
      </p></template
    >
  </NarrativeStage>

  <section
    v-else-if="
      main && game.journey.learning.book && !game.adventure.road.thanked
    "
    class="first-practice"
    aria-label="第一册功法试招"
  >
    <h3>{{ techniques[main].name }} · 已设为主修</h3>
    <p>{{ style.description }}</p>
    <button :disabled="busy" @click="open = !open">
      {{ open ? "收起试招" : "在药坪试一招 · 可选" }}
    </button>
    <div v-if="open" class="practice-area">
      <div class="practice-picture" :class="[playback.frame.value, { 'borrowed-herb': borrowedHerb && move === 'guard' }]" :key="stroke">
        <img
          :src="appearance.src" :style="{transform:`scaleX(${appearance.flipX ? -1 : 1})`}"
          alt="主角试演所学功法"
        />
        <img class="array-shadow" :src="targetArt.src" :style="{transform:targetArt.flipX ? 'scaleX(-1)' : undefined}" alt="横剑扫来的练习阵影" />
        <span>练习阵影</span>
        <i v-if="playback.frame.value" class="practice-trace" aria-hidden="true"></i>
      </div>
      <p class="practice-tell" aria-live="polite">{{ practiceTell }}</p>
      <div class="practice-moves">
        <button
          v-for="[id, label] in moves"
          :key="id"
          :disabled="busy"
          :aria-pressed="move === id"
          @click="practice(id)"
        >
          {{ label }}
        </button>
      </div>
      <PracticeComparison v-if="comparison && move" :comparison="comparison" :move="move" :technique="techniques[main].name" :borrowed-herb="borrowedHerb" :busy="busy" @compare-herb="practice('guard', $event)" />
      <details v-if="swordOffer"><summary>看看实剑能做什么</summary><p>{{ swordOffer }}</p><button :disabled="busy" @click="emit('forge')">去炉房看剑</button></details>
      <small
        >药坪试演不耗灵草和年月，也不会受伤。</small
      >
    </div>
  </section>
</template>
<style scoped>
.first-practice {
  padding: 18px;
  border: 1px solid #a59061;
  border-radius: 8px;
  background: #18352c;
  color: #eee4ce;
  margin: 12px 0;
}
.first-practice h3 {
  margin: 0;
  color: #e6cd91;
}
.first-practice p {
  line-height: 1.65;
}
.first-practice button {
  background: #345443;
  color: #fff0cc;
  border: 1px solid #ad996d;
  padding: 10px 15px;
  min-height: 44px;
}
.practice-moves {
  display: flex;
  gap: 8px;
}
.practice-moves button[aria-pressed="true"] {
  outline: 2px solid #edcf89;
}
.practice-picture {
  position: relative;
  height: 200px;
  overflow: hidden;
  margin-top: 12px;
  background:
    linear-gradient(0deg, #061d1abf, #061d1a44),
    url("/art/initiation/tingsong-admission-court.webp") center/cover;
}
.practice-picture img {
  position: absolute;
  bottom: 0;
  left: 15%;
  height: 180px;
  width: 120px;
  object-fit: contain;
}
.practice-picture.strike > img:first-child {
  animation: lunge 0.5s ease-out;
}
.array-shadow {
  opacity:.63;
  filter:grayscale(1) sepia(.6) hue-rotate(96deg) saturate(.85) drop-shadow(0 0 6px #97d4c1) var(--yard-focus, brightness(1));
}
.practice-picture img.array-shadow { left:auto; right:16%; }
.practice-picture span {
  position: absolute;
  bottom: 10px;
  right: 8%;
  font-size: 12px;
  color: #fff2d4;
}
.practice-area small {
  display: block;
  line-height: 1.6;
  color: #d6d1c1;
}
@keyframes lunge {
  50% {
    translate: 30px 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .practice-picture.strike > img:first-child {
    animation: none;
  }
}
</style>

<style scoped>
.practice-actors {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.practice-actors > img {
  position: absolute;
  left: 25%;
  bottom: 43%;
  height: 32%;
  width: 19%;
  object-fit: contain;
  filter: drop-shadow(0 12px 8px #06130daa);
}
.yard-point {
  position:absolute;
  padding:0;
  border:0;
  background:transparent;
  pointer-events:auto;
  cursor:pointer;
}
.first-practice-yard button.yard-point:focus-visible {
  outline:none;
  --yard-focus:drop-shadow(0 0 2px #fff3ca) drop-shadow(0 1px 3px #201c14);
}
.yard-point:focus-visible span {text-decoration:underline; text-underline-offset:3px}
.practice-guide {left:3%; bottom:23%; width:13%; height:30%}
.practice-guide img {
  width:100%; height:100%; object-fit:contain; object-position:bottom;
  filter:drop-shadow(0 5px 3px #251d1a66) var(--yard-focus, brightness(1));
}
.practice-cart { position:absolute; left:20%; bottom:41%; width:14%; }
.practice-cart img { width:100%; filter:drop-shadow(0 6px 5px #1428209c); }
.practice-cart img + img { position:absolute; width:45%; left:22%; bottom:55%; }
.practice-cart.scattered img + img { transform: translate(-63%, 112%) rotate(-57deg); }
@media (prefers-reduced-motion:no-preference) {
  .practice-cart img + img { transition: transform .42s ease-in; }
}
.practice-target { transition:opacity .42s ease .22s,filter .42s ease .22s; }
.practice-target.dispersed { opacity:0; filter:blur(8px); pointer-events:none; }
.practice-target {
  position: absolute;
  left: 57%;
  bottom: 43%;
  width: 19%;
  height: 28%;
}
.practice-target .array-shadow {
  position:absolute;
  left:0;
  bottom:8%;
  width:90%;
  height:100%;
  object-fit:contain;
  object-position:bottom;
}
.yard-point span {
  position: absolute;
  bottom: 0;
  left: 50%;
  translate: -50% 0;
  white-space: nowrap;
  color: #f3dfb7;
  background: #142b24bf;
  padding: 5px 10px;
}
.target-shadow {
  position: absolute;
  bottom: 0;
  left: -10%;
  width: 90%;
  height: 16%;
  border-radius: 50%;
  background: #041712aa;
  filter: blur(6px);
}
.practice-actors.strike > img {
  animation: lunge 0.5s ease-out;
}
.practice-actors.discern .array-shadow {
  opacity:.85;
}
.practice-stage :deep(.narrative-inspector:not(.conversation-dock)) {
  left: 5%;
  right: 5%;
  bottom: 88px;
  top: auto;
  width: auto;
  max-height: 52%;
  padding: 20px 26px;
}
.practice-stage :deep(.narrative-inspector-heading) {
  display: none;
}
.practice-stage :deep(.narrative-notes .narrative-inspector-heading) {
  display: flex;
}
.practice-stage :deep(.inspector-status) { padding: 0 0 6px; }
.practice-console {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}
.practice-departure { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.practice-console p {
  margin: 8px 0;
}
.practice-console strong {
  color: #efd69e;
  font-size: 18px;
}
.practice-console small {
  color: #d6d1c1;
}
.practice-console button {
  background: #345443;
  color: #fff0cc;
  border: 1px solid #ad996d;
  padding: 10px 18px;
  min-height: 44px;
  cursor: pointer;
}
.practice-departure .practice-exit {
  padding: 7px 12px;
  min-height: 36px;
  font-size: 13px;
  background: transparent;
}
.practice-console button:disabled {
  opacity: 0.55;
  cursor: default;
}
.practice-console button:focus-visible,
.practice-departure button:focus-visible {
  outline: 2px solid #edcf89;
  outline-offset: 3px;
}
/* Align the footwork and its response in the open yard. */
.practice-trace {
  pointer-events:none;
  position:absolute;
  left:38%; bottom:42%; width:22%; height:5%;
  border-bottom:2px solid #ede0b1; border-radius:50%;
  filter:drop-shadow(0 0 3px #f1d596);
  transform-origin:left bottom;
}
.guard .practice-trace { width:12%; border-left:3px solid #b7dbbb; transform:rotate(-7deg); }
.strike .practice-trace { border-color:#f1cf8f; transform:rotate(-16deg); }
.discern .practice-trace { border-color:#c5e0d8; border-style:none none dashed; }
.practice-actors[data-pair="spring"].guard .practice-trace { border-color:#b6ed82; filter:drop-shadow(0 6px 5px #68d98d); }
.practice-actors.strike[data-pair="blade"] .practice-trace { box-shadow:0 6px 1px #fff6bf,0 0 12px #ffe198; }
.practice-actors.discern[data-pair="breath"] .practice-trace { border-bottom:4px solid #bafaff; filter:drop-shadow(0 0 8px #60e5ff); }
.practice-picture .practice-trace { left:36%; bottom:18%; }
.borrowed-herb.guard .practice-trace { border-color:#bfdca4; box-shadow:0 7px 12px -7px #aee29e; }
.practice-console .practice-tell { color:#f2dfa9; line-height:1.65; margin:0 0 8px; }
.practice-stage .practice-console .practice-moves button {
  flex: 1; width: auto; padding: 8px 4px; text-align: center;
}
.practice-stage .practice-console button.lesson-move {
  background: #dfc181; color: #182a20; font-weight: 700;
}
.practice-stage .practice-console .practice-borrow,
.practice-stage .practice-console .practice-pair {
  margin-top: 8px; min-height: 38px; padding: 6px 12px;
}
.practice-stage .practice-console .practice-pair {
  background: transparent; border-color: #ac9e746e;
}
.practice-stage .practice-console button:hover:enabled { filter:brightness(1.14); }
.practice-stage .practice-console details:last-child { margin-bottom:0; }
.practice-departure { padding-top:8px; border-top:1px solid #baa77655; }
.practice-departure .practice-next { flex-basis:100%; margin:0; font-size:var(--scene-panel-detail,14px); line-height:1.5; }
@media (min-width:901px) {
  .practice-stage :deep(.narrative-inspector:not(.conversation-dock)) {
    left:auto; right:3%; top:auto; bottom:72px;
    width:min(430px,39%); max-height:calc(100% - 178px);
    box-sizing:border-box; padding:18px 22px;
  }
  .practice-stage :deep(.narrative-inspector:not(.narrative-notes,.conversation-dock)) {
    display:flex; flex-direction:column; gap:8px;
    overflow:hidden;
  }
  .practice-stage :deep(.narrative-inspector:not(.narrative-notes,.conversation-dock) .scene-observation) {
    min-height:0; overflow:auto; scrollbar-width:thin; padding-inline-end:4px; gap:8px;
  }
  .practice-departure { flex-shrink:0; }
  .practice-actors > img { left:16%; bottom:23%; height:35%; }
  .practice-cart { left:11%; bottom:20%; width:13%; }
  .practice-target { left:38%; bottom:23%; width:17%; height:31%; }
  .practice-trace { left:28%; bottom:28%; width:17%; }
  .strike .practice-trace { left:31%; bottom:49%; width:12%; height:1%; transform:rotate(-2deg); }
}
@media (max-width:900px) {
  .first-practice-yard.first-practice-yard {
    display:grid; grid-template-rows:clamp(240px,36dvh,345px) auto; height:auto; min-height:0; overflow:visible;
    background:#122b23;
  }
  .first-practice-yard > :deep(.narrative-world) { grid-row:1; grid-column:1; position:relative; inset:auto; height:100%; overflow:hidden; }
  .first-practice-yard > :deep(.narrative-overview) { display:contents; }
  .first-practice-yard :deep(.narrative-heading) { position:absolute; inset:12px auto auto 12px; padding:0; }
  .first-practice-yard :deep(.narrative-goal) {
    position:static; grid-area:2 / 1; align-self:start; width:auto; max-width:none; margin:0 8px 8px;
  }
  .first-practice-yard[data-stage="first-practice"] > :deep(.narrative-inspector) {
    position:relative; grid-row:2; grid-column:1; inset:auto; transform:none; width:auto; max-height:none; box-sizing:border-box;
    overflow:visible; margin:0 8px 8px; padding:14px 16px;
  }
  .practice-actors > img { left:20%; bottom:8%; height:55%; width:25%; object-position:bottom; }
  .practice-guide { left:0; bottom:8%; width:21%; height:45%; }
  .practice-cart { left:10%; bottom:7%; width:22%; }
  .practice-target { left:55%; bottom:8%; height:50%; width:25%; }
  .practice-trace { left:34%; bottom:16%; width:25%; }
  .strike .practice-trace { left:37%; bottom:43%; width:22%; height:2%; transform:rotate(-2deg); }
}
@media(prefers-reduced-motion:reduce) {
  .practice-actors.strike > img { animation:none; }
  .practice-target { transition:none; }
}
</style>
