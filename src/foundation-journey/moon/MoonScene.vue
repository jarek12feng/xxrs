<script setup lang="ts">
import { useSceneBackdrop } from "../../presentation/scene-backdrop";
import SpecialConversation from "../../presentation/dialogue/SpecialConversation.vue";
import { computed, nextTick, onMounted, ref } from "vue";
import { suAttire } from "../../presentation/su-attire";
import type { State, Intent } from "../../world";
import { journeyActionError } from "../progression";
import { late, type MoonMove, type Prize } from "./record";
import { poolMoves, poolCost, poolError } from "./rules";
import {
  arts,
  labels,
  observation,
  invitation,
  raceLine,
  use,
  names,
} from "./story";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const m = computed(() => props.game.foundationJourney.moon);
const moves = computed(() => poolMoves(props.game));
const won = computed(() => m.value?.wonAt !== undefined);
const rival = computed(() => m.value && late(m.value, props.game.month));
const other = computed(() => (rival.value ? "echo" : "edge"));
const selected = ref<Prize>();
const scene = ref<HTMLElement>();
const cancel = ref<HTMLButtonElement>();
onMounted(() => scene.value?.focus({ preventScroll: true }));
async function preview(prize: Prize) {
  if (props.busy) return;
  selected.value = prize;
  await nextTick();
  cancel.value?.focus();
}
async function back() {
  if (props.busy) return;
  const previous = selected.value;
  if (!previous) return emit("close");
  selected.value = undefined;
  await nextTick();
  scene.value?.querySelector<HTMLButtonElement>(`[data-prize="${previous}"]`)?.focus();
}
const read = ref<"mirror" | "lamp">();
const action = { kind: "battle", battle: "moon" } as const;
const blocked = computed(() => journeyActionError(props.game, action));
const speech = computed(() => {
  const x = m.value;
  if (!x) return "丢的路标找到了。你瞧，天上没有月亮，水里却有一个。贺崇把护潮房的船都调来了。咱们从水下走，你敢不敢？";
  if (x.prize || selected.value) return;
  if (won.value) return x.lotus ? undefined : "方才水里有个月亮，怎么现在有两个？";
  if (x.bank && !x.pulled) return "若你撑不住，我拉你一回。";
});
const line = computed(() => {
  const x = m.value,
    s = props.game;
  if (!x) return invitation(s);
  if (x.prize) return observation(s, x.prize);
  if (selected.value)
    return (
      names[selected.value] +
      " · " +
      arts[selected.value] +
      use +
      (selected.value === "echo" ? " 归潮再遇，能认出贺崇的镜光。" : "")
    );
  if (won.value)
    return x.lotus
      ? observation(s, "dive")
      : "灵虺沉了下去。苏婉宁指间多了一瓣白莲。";
  if (x.bank)
    return (
      (x.pulled ? "" : observation(s, x.bank)) +
      (x.pulled
        ? " 归索已断，这回须自己避浪。"
        : " 苏婉宁扣紧归索。")
    );
  if (read.value && x[read.value])
    return observation(s, read.value) + (x.measured ? observation(s, "measure") : "");
  if (x.measured) return observation(s, "measure");
  if (x.lamp && x.mirror)
    return observation(s, "mirror") + observation(s, "lamp");
  if (x.lamp || x.mirror) return observation(s, x.lamp ? "lamp" : "mirror");
  return observation(s, "reply");
});
function take(a: MoonMove) {
  if (props.busy || poolError(props.game, a)) return;
  read.value = undefined;
  scene.value?.focus({ preventScroll: true });
  emit("act", { type: "moonPool", action: a });
  selected.value = undefined;
}
function check(a: "mirror" | "lamp") {
  if (m.value?.[a]) read.value = read.value === a ? undefined : a;
  else take(a);
}
const backdrop = "/art/moon-pool/terrace.webp";
useSceneBackdrop(() => backdrop);
</script>
<template>
  <section ref="scene" tabindex="-1" @keydown.esc.stop.prevent="back"
    class="narrative-stage inspecting moon-scene" aria-label="沉月台" :style="{ '--moon-place': 'url(' + backdrop + ')' }">
    <header>
      <div>
        <h3>沉月台 <span>· 倒月潭</span></h3>
        <p>{{ m?.prize ? "水门已合 · " + names[m.prize] : raceLine(game) }}</p>
      </div>
      <button :disabled="busy" @click="emit('close')">回云外古道</button>
    </header>
    <img class="companion" :src="suAttire.tide" alt="苏婉宁" />
    <img
      v-if="rival"
      class="rival"
      src="/art/secret-pact/he-chong-field-v1.webp"
      alt="贺崇"
    />
    <template v-if="m && !m.bank">
      <button
        v-for="a in ['mirror', 'lamp'] as const"
        :key="a"
        :class="['spot', a]"
        :aria-pressed="read === a"
        :disabled="busy"
        @click="check(a)"
      >
        {{ m[a] ? "已察 · " : "" }}{{ labels[a] }}
      </button>
      <template v-if="m.lamp && m.mirror">
        <button
          v-for="a in ['disc', 'flame'] as const"
          :key="a"
          :class="['spot', a]"
          :disabled="busy"
          @click="take(a)"
        >
          {{ labels[a] }}
        </button>
        <button
          class="spot center"
          v-if="moves.includes('measure')"
          :disabled="busy"
          @click="take('measure')"
        >
          {{ game.treasures.equipped.includes("mirror") ? "照隙镜" : "分念诀" }}
          · 照出实路
        </button>
      </template>
    </template>
    <template v-if="won && !m?.prize && !selected">
      <button class="spot mirror" :data-prize="other" :disabled="busy" @click="preview(other)">
        {{ labels[other] }}
      </button>
      <button
        class="spot center"
        v-if="!m?.lotus"
        :disabled="busy"
        @click="take('dive')"
      >
        {{ labels.dive }}
      </button>
      <button
        v-else
        class="spot center"
        :disabled="busy"
        data-prize="bloom"
        @click="preview('bloom')"
      >
        {{ labels.bloom }}
      </button>
    </template>
    <SpecialConversation :speaker-x="36" class="words" speaker="苏婉宁" :speech="speech">
      <p>{{ line }}</p>
      <button
        v-if="!m"
        :disabled="busy || !!poolError(game, 'reply')"
        @click="take('reply')"
      >
        {{ poolError(game, "reply") || labels.reply }}
      </button>
      <small v-else-if="m.prize">{{ arts[m.prize] }}{{ use }}</small>
      <div v-else-if="selected" class="confirm conversation-actions">
        <small
          >只能留一式{{ poolCost(game, selected) ? " · 灵草 −3" : "" }}</small
        >
        <button ref="cancel" :disabled="busy" @click="back">再看看</button>
        <button
          :disabled="busy || !!poolError(game, selected)"
          @click="take(selected)"
        >
          {{ poolError(game, selected) || "只取" + names[selected] }}
        </button>
      </div>
      <small v-else-if="won">先看招式再取舍 · 只能带走一式</small>
      <button
        v-else-if="m.bank"
        :disabled="busy || !!blocked"
        @click="emit('act', { type: 'foundationJourney', action })"
      >
        {{ blocked || "挑战衔月灵虺 · 一月" }}
      </button>
      <small v-else-if="m.mirror && m.lamp"
        >落脚后不能换路 · 踏实首合伤害 +60，踏空首合承伤 +50</small
      >
      <small v-else>沿岸查探铜镜与灯穗 · 不耗年月</small>
    </SpecialConversation>
  </section>
</template>
<style scoped>
.moon-scene {
  position: relative;
  isolation: isolate;
  height: 100%;
  width: 100%;
  min-height: 460px;
  overflow: hidden;
  color: #fff6d9;
  background: #091f28;
}
.moon-scene::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(#04151de8, transparent 32%, transparent 61%, #061a26ba),
    var(--moon-place) center/100% 100% no-repeat;
}
header {
  position: absolute;
  inset: 4% 4% auto;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  text-shadow: 0 2px 4px #02151d;
}
h3 {
  margin: 0;
  font: 600 clamp(20px, 1.55vw, 29px) serif;
  letter-spacing: 0.13em;
  color: #ffe8a8;
}
h3 span {
  font-size: 0.74em;
}
p {
  margin: 0.4em 0 0;
  line-height: 1.65;
  font-size: clamp(14px, 1.06vw, 19px);
}
img {
  position: absolute;
  pointer-events: none;
  object-fit: contain;
  object-position: center bottom;
  filter: drop-shadow(0 6px 5px #04121c90);
}
.companion {
  transform: scaleX(-1);
  height: 54%;
  bottom: 14%;
  width: 24%;
  left: 24%;
}
.rival {
  height: 42%;
  bottom: 24%;
  width: 19%;
  right: 23%;
}
.moon-scene button {
  flex-shrink: 0;
  min-height: 38px;
  border: 1px solid #e0bd74;
  color: #ffedbd;
  background: linear-gradient(#19404aef, #091e27f7);
  padding: 0.55em 1.12em;
  border-radius: 6px;
  box-shadow: 0 4px 12px #0316238c;
  font-size: clamp(14px, 1vw, 18px);
}
.moon-scene button:enabled:is(:hover, :focus-visible) {
  background: #225a62;
  box-shadow: 0 0 12px #ffd49f99;
  outline: 1px solid #ffdfa5;
  outline-offset: 2px;
}
.spot {
  position: absolute;
  translate: -50% -50%;
  white-space: nowrap;
}
.spot:before {
  content: "";
  position: absolute;
  left: 50%;
  top: -14px;
  width: 7px;
  height: 7px;
  background: #ffedbd;
  transform: rotate(45deg);
  box-shadow: 0 0 9px #ffc777;
}
.mirror {
  left: 16%;
  top: 46%;
}
.lamp {
  left: 81%;
  top: 46%;
}
.disc {
  left: 22%;
  top: 61%;
}
.flame {
  left: 76%;
  top: 61%;
}
.center {
  left: 51%;
  top: 61%;
}
.moon-scene:has(.spot) .words { max-height: 30%; }
.words p {
  margin: 0 0 0.52em;
  text-align: left;
}
.words small {
  color: #e7cd92;
  font-size: clamp(13px, 0.96vw, 18px);
}
.confirm {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
}
</style>
