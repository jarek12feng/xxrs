<script setup lang="ts">
import PlayerLine from "../../presentation/dialogue/PlayerLine.vue";
import { fourthReply } from "./player";
import { computed, ref } from "vue";
import type { State } from "../../world";
import { nascentJourneyQuote } from "../rules";
import { labels, type FourthMove } from "./record";
import { choices } from "./options";
import { scene, terms } from "./story";
import { titleOf } from "./news";
import { challenger } from "./bout";
import { distant } from "./consequence";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{
  close: [];
  act: [{ type: "nascentJourney"; action: { kind: FourthMove } }];
}>();
const j = computed(() => props.game.nascentJourney);
const f = computed(() => j.value.fourth);
const dock = computed(() => j.value.location === "ferry");
const page = computed(() => scene(props.game));
const moves = computed(() => choices(props.game));
const selected = ref<FourthMove>();
const error = computed(() =>
  selected.value ? nascentJourneyQuote(props.game, selected.value).error : "",
);
const clothes = computed(() => {
  if (dock.value) return f.value?.invitation === "word" ? "work" : "jade";
  if (f.value?.end) return distant(f.value) ? "disagree" : "travel";
  return "tide";
});
const title = computed(() =>
  dock.value
    ? "古渡 · 第四舟"
    : f.value?.end
      ? titleOf(f.value)
      : f.value?.tide
        ? "炉下 · 一卷真解"
        : "炉下 · 两岸分潮",
);
function perform() {
  const kind = selected.value;
  if (!kind || props.busy || error.value) return;
  selected.value = undefined;
  emit("act", { type: "nascentJourney", action: { kind } });
}
</script>
<template>
  <section
    class="narrative-stage fourth"
    :class="{ forge: !dock }"
    aria-label="第四舟"
  >
    <h3>{{ title }}</h3>
    <button class="back" @click="emit('close')" :disabled="busy">
      {{
        dock && f?.invitation === "word" && !f.reply && f.tie === "former"
          ? "暂不作答，回到归舟"
          : dock
            ? "回到归舟"
            : "回到炉前"
      }}
    </button>
    <div class="figures" :class="{ alone: !page.su }">
      <img
        class="he"
        src="/art/secret-pact/he-chong-field-v1.webp"
        alt="贺崇"
      />
      <img
        v-if="page.su"
        class="su"
        :class="{ turn: ['travel', 'work', 'disagree'].includes(clothes) }"
        :src="'/art/companionship/shentinglan-' + clothes + '.webp'"
        alt="苏婉宁"
      />
    </div>
    <div class="voices" aria-live="polite">
      <div>
        <b>贺崇</b><span>{{ page.he }}</span>
      </div>
      <div v-if="page.su">
        <b>苏婉宁</b><span>{{ page.su }}</span>
      </div>
    </div>
    <article aria-live="polite">
      <b>{{
        dock
          ? "澄渊宗 · 同探帖"
          : !f?.tide
            ? "末舟七人 · 潮心一枚"
            : !f.result && !f.end
              ? "争简 · 贺崇气势 " + challenger(game).hp
              : "四渡真解"
      }}</b>
      <p>{{ page.action }}</p>
      <template v-if="selected">
        <PlayerLine :name="game.name" :line="fourthReply(game, selected)" />
        <p class="gold">{{ terms(game, selected) }}</p>
        <p v-if="error" class="error">{{ error }}</p>
        <div class="row">
          <button :disabled="busy" @click="selected = undefined">
            再想一想</button
          ><button :disabled="busy || !!error" @click="perform">
            确认 · {{ labels[selected] }}
          </button>
        </div>
      </template>
      <template v-else-if="moves.length">
        <div class="row">
          <button
            v-for="m in moves"
            :key="m"
            :disabled="busy"
            @click="selected = m"
          >
            {{ labels[m] }}
          </button>
        </div>
        <small>{{
          dock && f
            ? "也可不作答，回到归舟后循云外炉影出发。"
            : f?.result
              ? "拓印前仍可离开。"
              : "可先查看代价，再做决定。"
        }}</small>
      </template>
      <template v-else>
        <p v-if="f?.end" class="gold">
          {{
            terms(
              game,
              f.end === "keep"
                ? "takeOriginal"
                : f.end === "share"
                  ? "copyTogether"
                  : "separate",
            )
          }}
        </p>
        <button :disabled="busy" @click="emit('close')">
          {{ dock ? "收下星图，回到归舟" : "收起同探帖" }}
        </button>
      </template>
    </article>
  </section>
</template>
<style scoped>
.fourth {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 100%;
  min-height: 450px;
  overflow: hidden;
  color: #fff0da;
  font: clamp(15px, 1.18vw, 22px)/1.65 serif;
}
.fourth::before {
  position: absolute;
  inset: 0;
  content: "";
  z-index: -1;
  background:
    linear-gradient(#09232f70, transparent 53%, #0817268f),
    url(/art/nascent-journey/trial-quay.webp) center/cover;
}
.fourth.forge::before {
  background:
    linear-gradient(#09232f77, transparent 53%, #08172682),
    url(/art/nascent-journey/forge-terrace.webp) center/cover;
}
h3,
.voices,
article,
.back,
.figures {
  position: absolute;
}
h3,
.voices,
article,
button {
  background: linear-gradient(120deg, #132e30fa, #10222cf7);
  border: 1px solid #b99866b3;
  box-shadow: 0 0.5em 1.4em #0003;
  border-radius: 5px;
}
h3 {
  top: 4%;
  left: 4%;
  margin: 0;
  letter-spacing: 0.12em;
  font-size: 1.16em;
  padding: 0.4em 1em;
}
.back {
  top: 4%;
  right: 4%;
}
.figures {
  left: 4%;
  width: 49%;
  bottom: 4%;
  height: 49%;
  display: flex;
  justify-content: space-evenly;
  align-items: flex-end;
}
.figures img {
  height: 100%;
  width: 44%;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 0.4em 0.4em #08152395);
}
.figures .su {
  height: 96%;
}
.turn {
  transform: scaleX(-1);
}
.voices,
article {
  box-sizing: border-box;
  padding: 1em 1.25em;
  overflow: auto;
}
.voices {
  left: 4%;
  width: 49%;
  top: 15%;
  max-height: 31%;
}
.voices div {
  display: grid;
  grid-template-columns: 4em 1fr;
}
.voices div + div {
  border-top: 1px solid #e5d0a841;
  margin-top: 0.56em;
  padding-top: 0.56em;
}
.voices div + div b {
  color: #9ce4dc;
}
article {
  top: 53%;
  right: 4%;
  width: 40%;
  transform: translateY(-50%);
  max-height: 73%;
}
p {
  margin: 0.5em 0 0.9em;
}
button {
  font: inherit;
  padding: 0.5em 0.8em;
  cursor: pointer;
  color: inherit;
  background: #21413f;
}
button:enabled:is(:hover, :focus-visible) {
  outline: 2px solid #ffdf93;
  background: #514331;
}
button:disabled {
  opacity: 0.55;
}
b,
.gold {
  color: #f7d796;
}
small {
  color: #bedad1;
  display: block;
  margin-top: 0.8em;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7em;
}
.error {
  color: #ffb689;
}
</style>
