<script setup lang="ts">
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import { computed, nextTick, ref, watch } from "vue";
import NarrativeStage from "./NarrativeStage.vue";
import type { State } from "../core";
import { techniques } from "../core";
import { combatStyle } from "../combat/game";
import { practiceComparison } from "./practice-comparison";
import { workshopQuote } from "../workshop/rules";
import { loopDef } from "../short-loop/content";
import PracticeComparison from "./PracticeComparison.vue";
import { actorAppearance, heroArt } from "../presentation/art";
import type { Move } from "../expedition/content";
// The yard projects a training silhouette, independent of the player's equipment.
const targetArt = actorAppearance('hero-male-qi', 'attack', -1);
const props = withDefaults(
  defineProps<{ game: State; busy: boolean; standalone?: boolean }>(),
  { standalone: false },
);
const emit = defineEmits<{ close: []; cultivate: []; forge: [] }>();
const stroke = ref(0);
const playback=useActorPlayback<Move>();
const appearance=computed(()=>actorAppearance(heroArt(props.game.social.gender,props.game.realm),playback.frame.value==='strike'?'attack':playback.frame.value?'guard':'idle',1));
const borrowedHerb = ref(false);
const practiceMoves = ref<HTMLElement>();
function practice(id: Move, borrow = borrowedHerb.value) {
  if (props.busy) return;
  borrowedHerb.value = borrow;
  move.value = id;
  stroke.value++;
  // Reduced motion skips the lunge but still holds the chosen pose long enough to read.
  playback.play([{value:id,durationMs:650}],[{value:id,durationMs:1200}]);
}

async function borrowForFirstGuard() {
  practice("guard", true);
  await nextTick();
  practiceMoves.value?.querySelector('button')?.focus({ preventScroll: true });
}

const move = ref<Move | null>(null);
const reply = {
  guard: "你沉下重心，阵影的锋沿在身前顿了一顿。",
  strike: "你迎着剑影抢进半步，两道锋芒一错而过。",
  discern: "你定睛看住阵影的后脚，扫来的剑路渐渐分明。",
};
const practiceTell = computed(() => {
  if (borrowedHerb.value && move.value === "guard") return "你借草气稳住脚跟，吐息又接上了一轮。";
  return move.value ? reply[move.value] : "坪上浮起一道剑影，剑尖压低，横扫你的脚踝。";
});
const open = ref(false);
watch(
  () => props.game.journey.main,
  () => {
    playback.stop();
    move.value = null;
    borrowedHerb.value = false;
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
const comparison = computed(() => move.value || main.value === "spring"
  ? practiceComparison(props.game, move.value ?? "guard") : null);
const swordOffer = computed(() => {
  const s = props.game;
  if (move.value !== "strike" || s.journey.main !== "blade" || s.realm || s.journey.relics.sword) return "";
  if (s.expedition.cleared >= 1 && !s.journey.learning.relic) return "";
  const quote = workshopQuote(s, {product: "sword", method: "commission"});
  const stones = Math.max(0, quote.stones - s.stones);
  const herbs = Math.max(0, quote.herbs - s.herbs);
  const price = `炉房替人打第一把听松灵剑，收灵石 ${quote.stones}、灵草 ${quote.herbs}。`;
  const purse = stones ? `还差 ${stones} 枚灵石。坊市兴和堂请人校药单，一单给 ${loopDef("ledger")!.reward.stones} 枚。` : "";
  const medicine = herbs ? `还少 ${herbs} 株灵草。药铺缺人分拣潮药，肯拿四株好草付工钱。` : "";
  const preview = comparison.value?.withFirstSword;
  const benefit = preview ? `换上一阶听松灵剑，刚才那一击预计能伤敌 ${preview.damage}。` : "";
  return benefit + "实剑有锋，追剑时能挑开贴身的刀。" + price + (purse || medicine ? purse + medicine : "行囊里的钱和草都够了。");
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
    :hotspots="[]"
    active="practice"
    @close="emit('close')"
  >
    <template #status
      ><span>自由试招 · 不耗年月与物资 · 不留伤势 · 无奖励</span></template
    >
    <template #world
      ><div class="practice-actors" :class="[playback.frame.value, { 'borrowed-herb': borrowedHerb && move === 'guard' }]" :key="stroke">
        <img
          :src="appearance.src" :style="{transform:`scaleX(${appearance.flipX ? -1 : 1})`}"
          alt="主角试演所学功法"
        />
        <div class="practice-target">
          <div class="target-shadow"></div>
          <img class="array-shadow" :src="targetArt.src" :style="{transform:targetArt.flipX ? 'scaleX(-1)' : undefined}" alt="横剑扫来的练习阵影" />
          <span>练习阵影</span>
        </div>
        <i v-if="playback.frame.value" class="practice-trace" aria-hidden="true"></i>
      </div></template
    >
    <div class="practice-console">
      <div>
        <p class="practice-tell">{{ practiceTell }}</p>
        <button v-if="move !== 'guard' && !borrowedHerb && comparison?.needsHerb" class="practice-borrow" :disabled="busy" @click="borrowForFirstGuard">
          借一株草，试守回气
        </button>
        <div ref="practiceMoves" class="practice-moves">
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
        <details><summary>{{ techniques[main].name }}的用法</summary><p>{{ style.description }}</p></details>
      </div>
    </div>
    <template #inspector-footer>
      <div class="practice-departure">
        <button class="practice-exit" @click="emit('close')">
          {{ game.adventure.road.thanked ? "收剑，返回行旅" : "结束试招，回访药工问路" }}
        </button>
        <button class="practice-exit" :disabled="busy" @click="emit('cultivate')">先回山居修炼</button>
        <p v-if="!game.adventure.road.thanked" class="practice-next">药工的旧图指向青嶂关前的药道。图角在坊市郁青手里。</p>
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
      <p>{{ practiceTell }}</p>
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
  filter:grayscale(1) sepia(.6) hue-rotate(96deg) saturate(.85) drop-shadow(0 0 6px #97d4c1);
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
.practice-target span {
  position: absolute;
  bottom: 0;
  left: 0;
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
.practice-stage :deep(.narrative-inspector) {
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
.practice-stage :deep(.inspector-status) { padding: 6px 0; margin-bottom: 8px; }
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
.practice-picture .practice-trace { left:36%; bottom:18%; }
.borrowed-herb.guard .practice-trace { border-color:#bfdca4; box-shadow:0 7px 12px -7px #aee29e; }
.practice-console .practice-tell { color:#f2dfa9; line-height:1.65; margin:0 0 8px; }
.practice-console .practice-borrow { margin-bottom: 8px; }
.practice-departure { padding-top:8px; border-top:1px solid #baa77655; }
.practice-departure .practice-next { flex-basis:100%; margin:0; }
@media (min-width:901px) {
  .practice-stage :deep(.narrative-inspector) {
    left:auto; right:3%; top:auto; bottom:72px;
    width:min(430px,39%); max-height:calc(100% - 178px);
    box-sizing:border-box; padding:18px 22px;
  }
  .practice-stage :deep(.narrative-inspector:not(.narrative-notes)) {
    display:grid; grid-template-rows:minmax(0,auto) auto; gap:8px;
    overflow:hidden;
  }
  .practice-stage :deep(.narrative-inspector:not(.narrative-notes) .scene-observation) {
    min-height:0; overflow:auto; scrollbar-width:thin; padding-inline-end:4px;
  }
  .practice-actors > img { left:16%; bottom:23%; height:35%; }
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
  .first-practice-yard > :deep(.narrative-overview) { position:absolute; inset:12px auto auto 12px; }
  .first-practice-yard :deep(.narrative-heading) { position:static; padding:0; }
  .first-practice-yard > :deep(.narrative-inspector) {
    position:relative; grid-row:2; grid-column:1; inset:auto; width:auto; max-height:none; box-sizing:border-box;
    overflow:visible; margin:0 8px 8px; padding:14px 16px;
  }
  .practice-actors > img { left:20%; bottom:8%; height:55%; width:25%; object-position:bottom; }
  .practice-target { left:55%; bottom:8%; height:50%; width:25%; }
  .practice-trace { left:34%; bottom:16%; width:25%; }
  .strike .practice-trace { left:37%; bottom:43%; width:22%; height:2%; transform:rotate(-2deg); }
}
@media(prefers-reduced-motion:reduce) {
  .practice-actors.strike > img { animation:none; }
}
</style>
