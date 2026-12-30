<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import PlayerLine from "../presentation/dialogue/PlayerLine.vue";
import { tieReply } from "./player";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import type { State, Intent } from "../world";
import { journeyActionError } from "../foundation-journey/progression";
import { suAttire } from "../presentation/su-attire";
import { companionPresent, suNewsPastLimit } from "../friend-journey/presence";
import { bereaved, tieTitle, trained, former, married, type TieAction } from "./record";
import { tieMoves, tieError, tieCost } from "./rules";
import { actions, reading, receipt, tieBenefit } from "./story";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const selected = ref<TieAction>();
const scene = ref<HTMLElement>();
const paper = ref<HTMLElement>();
const cancel = ref<HTMLButtonElement>();
onMounted(() => scene.value?.focus({ preventScroll: true }));
async function back() {
  if (props.busy) return;
  const previous = selected.value;
  if (!previous) return emit("close");
  selected.value = undefined;
  await nextTick();
  paper.value?.querySelector<HTMLButtonElement>(`[data-reply="${previous}"]`)?.focus();
}
const promise = computed(() =>
  props.game.foundationJourney.bond === "promised"
    ? { kind: "covenant" as const }
    : { kind: "propose" as const },
);
const canSign = computed(
  () =>
    props.game.realm === 1 &&
    options.value.includes("release") &&
    !journeyActionError(props.game, promise.value),
);
const last = ref<{ move: TieAction; month: number }>();
const t = computed(() => props.game.ties);
const l = computed(() => t.value?.loss);
const options = computed(() => tieMoves(props.game));
const mind = computed(() => t.value?.focus === "listen" && !l.value);
const shore = computed(() => !!l.value || !!t.value?.voyage);
const rival = computed(
  () => married(props.game) && !l.value && props.game.realm === 2,
);
const standoff = computed(
  () => rival.value && props.game.conclave.rival?.answer === "refuse",
);
const background = computed(() =>
  mind.value
    ? "/art/moon-pool/terrace.webp"
    : shore.value
      ? "/art/outer-sea/ferry.webp"
      : "/art/companionship/lamp-room.webp",
);
const figure = computed(() =>
  outfit("苏婉宁", shore.value ? "brush" : "tea") ?? (shore.value && !l.value && !bereaved(props.game) ? suAttire.tide : suAttire.jade),
);
const text = computed(() => {
  const s = props.game;
  if (mind.value) return receipt(s, "listen");
  if (s.foundationJourney.bond === "covenant") return reading(s);
  if (
    last.value?.month === s.month &&
    s.log[0]?.text === receipt(s, last.value.move)
  )
    return s.log[0].text;
  return reading(s);
});
const benefit = computed(() => tieBenefit(props.game, selected.value));
watch(text, () => {
  if (paper.value) paper.value.scrollTop = 0;
}, { flush: "post" });
async function choose(a: TieAction) {
  if (props.busy) return;
  if (!actions[a][1]) return take(a);
  selected.value = a;
  await nextTick();
  cancel.value?.focus();
}
function take(a: TieAction) {
  if (props.busy || tieError(props.game, a)) return;
  last.value = { move: a, month: props.game.month };
  selected.value = undefined;
  scene.value?.focus({ preventScroll: true });
  emit("act", { type: "ties", action: a });
}
function sign() {
  if (props.busy || !canSign.value) return;
  scene.value?.focus({ preventScroll: true });
  emit("act", { type: "foundationJourney", action: promise.value });
}
</script>
<template>
  <section
    ref="scene"
    tabindex="-1"
    @keydown.esc.stop.prevent="back"
    class="narrative-stage inspecting ties-scene"
    :style="{ '--bg': 'url(' + background + ')' }"
    aria-label="两封旧信"
  >
    <header>
      <div>
        <h3>
          {{
            mind
              ? "石阶听潮"
              : standoff
                ? "北台 · 界绳"
                : l
                  ? "古渡 · 旧印"
                  : shore
                    ? "药船 · 潮信"
                    : "两封旧信"
          }}
        </h3>
        <p v-if="tieTitle(game)">{{ tieTitle(game) }}</p>
        <p v-if="t?.voyage && !t.voyage.route">
          离回信还有 {{ t.voyage.start + 3 - game.month }} 个月{{
            t.voyage.gift
              ? " · 已寄出" + (t.voyage.gift === "sendBoat" ? "药船" : "原图")
              : ""
          }}
        </p>
      </div>
      <button :disabled="busy" @click="emit('close')">回到原处</button>
    </header>
    <img
      v-if="
        !mind &&
        !standoff &&
        !suNewsPastLimit(game) &&
        (!game.social.bonded || companionPresent(game)) &&
        (!l || l.heard !== undefined) &&
        (!t?.voyage || t.voyage.route)
      "
      class="woman"
      :src="figure"
      alt="苏婉宁"
    />
    <img
      v-if="rival && !mind"
      class="man"
      :class="{ alone: standoff }"
      :src="outfit('贺崇') ?? '/art/secret-pact/he-chong-field-v1.webp'"
      alt="贺崇"
    />
    <div ref="paper" class="paper" aria-live="polite">
      <div class="note">{{ text }}</div>
      <small
        v-if="t?.voyage?.route && game.realm === 2 && !l && !standoff && !mind"
        >船队留下了水尺。日后定界时铺开护持，每段只需一月。</small
      >
      <small
        v-if="trained(game) && !game.nascentSoul.trialWon && !l && !standoff"
        >定潮心 · 金丹六印首轮破印可多耗心神 2，免火伤并破一印。</small
      >
      <small v-if="benefit && !selected">{{ benefit }}</small>
      <small v-if="former(game) && !l && !mind && !standoff && !t?.voyage?.route"
        >旧约已还 · 你们曾经两心相许</small
      >
      <template v-if="selected && options.includes(selected)">
        <PlayerLine :name="game.name" :line="tieReply(game, selected)" />
        <p class="cost">
          {{ actions[selected][1] }}{{ benefit }}<span v-if="tieCost(game, selected)"
            >　灵草 −{{ tieCost(game, selected) }}</span
          >
        </p>
        <div class="choices">
          <button ref="cancel" :disabled="busy" @click="back">
            再想一想
          </button>
          <button
            :disabled="busy || !!tieError(game, selected)"
            @click="take(selected)"
          >
            {{ tieError(game, selected) || "确认 · " + actions[selected][0] }}
          </button>
        </div>
      </template>
      <div v-else class="choices">
        <button
          v-if="canSign"
          :disabled="busy"
          @click="sign"
        >
          {{
            promise.kind === "covenant" ? "明确答应，结为道侣" : "商议结为道侣"
          }}
        </button>
        <button
          v-for="a in options.filter(
            (x) => !mind || ['steady', 'follow', 'withdrawMind'].includes(x),
          )"
          :key="a"
          :data-reply="a"
          :disabled="busy"
          @click="choose(a)"
        >
          {{ actions[a][0] }}
        </button>
      </div>
    </div>
  </section>
</template>
<style scoped>
.ties-scene {
  isolation: isolate;
  position: relative;
  width: 100%;
  height: 100%;
  min-height: clamp(420px, 66vh, 760px);
  overflow: hidden;
  color: #fff1cf;
  background: #10242b;
  outline: none;
}
.ties-scene::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      180deg,
      #061e25cf,
      transparent 32%,
      transparent 64%,
      #021619b8
    ),
    var(--bg) center/cover no-repeat;
  z-index: -1;
}
.ties-scene > header {
  border: 0;
  padding: 0;
  min-height: 0;
  position: absolute;
  inset: 5% 4% auto;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  text-shadow: 1px 2px 4px #0b1114;
  z-index: 2;
}
.ties-scene h3 {
  font: 600 clamp(19px, 1.6vw, 30px) serif;
  letter-spacing: 0.16em;
  color: #ffe1a3;
  margin: 0 0 0.4em;
}
.ties-scene p {
  margin: 0;
  line-height: 1.6;
  color: #fff4d6;
}
img {
  position: absolute;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 5px 7px #04172555);
}
.woman {
  height: 72%;
  left: 4%;
  width: 32%;
  bottom: 5%;
  transform: scaleX(-1);
}
.man {
  height: 61%;
  left: 25%;
  width: 23%;
  bottom: 10%;
  transform: scaleX(-1);
}
.man[src*="/peer-realms/"] { transform:none; }
.man.alone {
  left: 10%;
  height: 72%;
}
.paper {
  position: absolute;
  right: 4%;
  width: 49%;
  bottom: 8%;
  max-height: 68%;
  overflow: auto;
  overscroll-behavior: contain;
  box-sizing: border-box;
  padding: clamp(14px, 1.5vw, 26px);
  background: linear-gradient(122deg, #0c2c32f5, #091e24f7);
  border: 1px solid #bf9c63;
  box-shadow: 0 12px 35px #02161675;
  border-radius: 5px;
  font-size: clamp(14px, 1.05vw, 18px);
}
@media (prefers-reduced-motion: no-preference) {
  .paper, .paper .player-line, .paper .cost {
    animation: letter-appear 200ms ease-out;
  }
  @keyframes letter-appear { from { opacity: 0; } to { opacity: 1; } }
}
.note {
  line-height: 1.85;
  text-align: left;
  letter-spacing: 0.035em;
}
.paper small,
.paper .cost {
  display: block;
  color: #eaca8b;
  margin-top: 0.65em;
  line-height: 1.55;
}
.choices {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 0.9em;
}
.choices:empty {
  display: none;
}
.ties-scene button {
  padding: 0.55em 0.85em;
  margin: 0;
  min-height: 37px;
  border: 1px solid #cbad76;
  background: linear-gradient(#234b4b, #0e3036);
  color: #fff1cf;
  box-shadow: 0 3px 8px #07191463;
  border-radius: 4px;
}
.ties-scene button:enabled:is(:hover, :focus-visible) {
  outline: 2px solid #ffe2a4;
  outline-offset: 1px;
  background: #30615f;
}
@media (max-width: 800px) {
  .paper {
    width: 60%;
    max-height: 65%;
  }
  .woman {
    left: 0;
  }
  .man {
    left: 17%;
  }
}
</style>
