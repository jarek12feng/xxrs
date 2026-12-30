<script setup lang="ts">
import { usePeerArt } from "../../presentation/use-peer-art";
const outfit = usePeerArt();
import { useSceneBackdrop } from "../../presentation/scene-backdrop";
import SpecialConversation from "../../presentation/dialogue/SpecialConversation.vue";
import PlayerLine from "../../presentation/dialogue/PlayerLine.vue";
import { courtReply } from "./player";
import { computed, ref } from "vue";
import type { State } from "../../world";
import { nascentJourneyQuote } from "../rules";
import { suAttire } from "../../presentation/su-attire";
import { labels, pass, owes, type HearingMove } from "./record";
import { choices } from "./rules";
import { archival, ruanStatement, suStatement, rulings } from "./story";
import { preview, docket, vaultScene } from "./view";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{
  close: [];
  act: [{ type: "nascentJourney"; action: { kind: HearingMove } }];
}>();
const selected = ref<HearingMove>(),
  speaking = ref<"su" | "ruan">();
const j = computed(() => props.game.nascentJourney);
const h = computed(() => j.value.hearing);
const vault = computed(() => j.value.location === "furnace");
useSceneBackdrop(() => vault.value ? "/art/bell-grotto/landing.webp" : "/art/conclave/court-empty-v1.webp");
const options = computed(() => choices(props.game));
const su = computed(() => !!h.value?.su || options.value.includes("callSu"));
const archive = computed(() => su.value && archival(props.game));
const current = computed(() => speaking.value ?? (h.value?.su ? "su" : "ruan"));
const quote = computed(() =>
  selected.value ? nascentJourneyQuote(props.game, selected.value).error : "",
);
const title = computed(() =>
  vault.value
    ? "鸣潮密库 · " +
      (pass(h.value) === "inner" ? "内库" : owes(h.value) ? "封门" : "外库")
    : "古渡公堂 · 两宗公议",
);
function take(k: HearingMove) {
  if (props.busy || nascentJourneyQuote(props.game, k).error) return;
  if (k === "callRuan" || k === "callSu")
    speaking.value = k === "callSu" ? "su" : "ruan";
  selected.value = undefined;
  emit("act", { type: "nascentJourney", action: { kind: k } });
}
const replay = ref(0);
const statement = computed(() => {
  if (vault.value) return;
  if (!h.value) return { speaker: "澄渊宗掌案", speech: "两宗今日同审北台旧案。守台弟子阮芷，上前回话。" };
  if (current.value === "su") return { speaker: archive.value ? undefined : "苏婉宁", speech: suStatement(props.game) };
  return { speaker: "阮芷", speech: ruanStatement(props.game) };
});
function witness(person: "su" | "ruan") {
  replay.value++;
  const k = person === "su" ? "callSu" : "callRuan";
  if (options.value.includes(k)) take(k);
  else speaking.value = person;
}
</script>
<template>
  <section
    class="narrative-stage hearing"
    :class="{ vault }"
    :aria-label="title"
  >
    <h3>{{ title }}</h3>
    <button class="back" @click="emit('close')" :disabled="busy">
      {{ vault ? "回到炉前" : "回到归舟" }}
    </button>
    <template v-if="!vault">
      <button
        class="actor disciple"
        :disabled="busy || !!selected"
        @click="witness('ruan')"
      >
        <img :src="outfit('阮芷') ?? '/art/shadow-trail/ruan-zhi.webp'" alt="" /><span>{{
          h ? "阮芷 · 复听" : "请阮芷陈述"
        }}</span>
      </button>
      <button
        v-if="su"
        class="actor woman"
        :disabled="busy || !!selected"
        @click="witness('su')"
      >
        <img
          :src="
            archive
              ? '/art/items/family-letter.webp'
              : outfit('苏婉宁', 'tea') ?? (game.ties?.loss?.cause === 'betray'
                ? '/art/companionship/shentinglan-disagree.webp'
                : suAttire.jade)
          "
          alt=""
        /><span>{{
          archive ? "读苏婉宁的存证" : h?.su ? "苏婉宁 · 复听" : "请苏婉宁出证"
        }}</span>
      </button>
    </template>
    <template v-else-if="options.includes('drawEast')">
      <button
        v-for="m in ['drawWest', 'drawEast'] as const"
        :key="m"
        class="channel"
        :class="m"
        :disabled="busy"
        @click="take(m)"
      >
        {{ labels[m] }}
      </button>
    </template>
    <SpecialConversation :speaker-x="!h ? 50 : current === 'su' ? 65 : 35" :key="replay" :speaker="statement?.speaker" :speech="statement?.speech"
      :title="statement && !statement.speaker ? '苏婉宁的旧卷' : undefined">
      <b>{{
        vault
          ? "守库铜牌"
          : h?.served
            ? "船债已清 · 外库渡牌"
            : h?.decision
              ? rulings[h.decision]
              : "北台遗案"
      }}</b>
      <p>{{ vault ? vaultScene(game) : docket(game) }}</p>
      <small v-if="!vault && h?.su && !h.decision"
        >掌案摊平卷边。苏婉宁描的潮纹，和守库铜牌上的暗槽很像。</small
      >
      <p v-if="j.boat.lifted" class="error">先回归舟，将残刃按回鞘中。</p>
      <small
        v-if="
          !vault && h && !h.decision && game.ties?.loss && !game.ties.loss.proof
        "
        >苏婉宁还在等原簿或证词。可先离席，日后再来。</small
      >
      <template v-if="selected">
        <PlayerLine :name="game.name" :line="courtReply(game, selected)" />
        <p class="terms">{{ preview(game, selected) }}</p>
        <p v-if="quote" class="error">{{ quote }}</p>
        <div class="row conversation-actions">
          <button :disabled="busy" @click="selected = undefined">
            再想一想
          </button>
          <button :disabled="busy || !!quote" @click="take(selected)">
            确认 · {{ labels[selected] }}
          </button>
        </div>
      </template>
      <div v-else class="row conversation-actions">
        <template v-for="k in options" :key="k">
          <button
            v-if="!['callSu', 'callRuan', 'drawEast', 'drawWest'].includes(k)"
            :disabled="busy"
            @click="selected = k"
          >
            {{ labels[k] }}
          </button>
        </template>
        <button v-if="!options.length" :disabled="busy" @click="emit('close')">
          {{ vault ? "离开密库" : "收起裁书" }}
        </button>
      </div>
      <small v-if="!selected && options.length">{{
        vault
          ? options.includes("drawWest")
            ? "选一道石槽引潮。"
            : "可先察看代价。"
          : h?.decision
            ? "可先查看代价，稍后再来。"
            : "点人听证。落印之前可暂离。"
      }}</small>
    </SpecialConversation>
  </section>
</template>
<style scoped>
.hearing {
  position: relative;
  isolation: isolate;
  height: 100%;
  width: 100%;
  min-height: 450px;
  color: #fff0d4;
  font: clamp(15px, 1.18vw, 22px)/1.65 serif;
  overflow: hidden;
}
.hearing::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(0deg, #0a1f2da8, transparent 55%, #12283293),
    url(/art/conclave/court-empty-v1.webp) center/cover;
}
.hearing.vault::before {
  background:
    linear-gradient(0deg, #0a1f2da8, transparent 60%, #12283293),
    url(/art/bell-grotto/landing.webp) center/cover;
}
button,
h3 {
  background: #10282af5;
  border: 1px solid #bca172;
  color: inherit;
  box-shadow: 0 0.35em 1em #04181d50;
  border-radius: 4px;
}
h3,
.back,
.actor,
.channel {
  position: absolute;
}
h3 {
  margin: 0;
  left: 4%;
  top: 5%;
  letter-spacing: 0.14em;
  padding: 0.45em 0.9em;
}
.back {
  right: 4%;
  top: 5%;
}
button {
  font: inherit;
  padding: 0.5em 0.85em;
  cursor: pointer;
}
button:enabled:is(:hover, :focus-visible) {
  outline: 2px solid #efd192;
  background-color: #51432c;
}
button:disabled {
  opacity: 0.65;
}
.actor:disabled {
  opacity: 1;
}
.actor:disabled span {
  opacity: 0.65;
}
button.actor {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  bottom: 52%;
  height: 32%;
  width: 20%;
  padding: 0;
  border: none;
  box-shadow: none;
  background: transparent;
}
button.actor:enabled:is(:hover, :focus-visible) {
  background: radial-gradient(ellipse, #f3cc722f, transparent 70%);
  outline: none;
}
.actor img {
  height: 88%;
  max-width: 100%;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 8px 6px #091b1b60);
}
.actor span {
  background: #153332f5;
  border: 1px solid #dbbd83;
  padding: 0.3em 0.9em;
  white-space: nowrap;
}
.actor:enabled:is(:hover, :focus-visible) span {
  outline: 2px solid #ffd98c;
}
.disciple {
  left: 25%;
}
.disciple img {
  transform: scaleX(-1);
}
.woman {
  left: 55%;
}
p {
  margin: 0.4em 0;
}
b,
.terms {
  color: #f6d292;
}
small {
  display: block;
  color: #c4ded4;
  margin-top: 0.7em;
}
.row {
  display: flex;
  gap: 0.65em;
  flex-wrap: wrap;
  margin-top: 0.75em;
}
.error {
  color: #ffb58f;
}
.channel {
  top: 35%;
  border-radius: 50%;
  width: 5.2em;
  aspect-ratio: 1;
  outline: 1px solid #ceaa68;
  outline-offset: 5px;
  box-shadow: 0 0 32px #81d4c479;
}
.drawWest {
  left: 24%;
}
.drawEast {
  left: 64%;
}
</style>
