<script setup lang="ts">
import { computed, ref } from "vue";
import type { tideLetter } from "../progression/tide-letters";
import type { State, Intent } from "../world";
import OccasionScene from "./OccasionScene.vue";
import { characterArt, characterFlip, heroArt } from "./art";

type Visit = NonNullable<ReturnType<typeof tideLetter>>;
const props = defineProps<{ game: State; visit: Visit; busy: boolean }>();
defineEmits<{ close: []; act: [action: Intent] }>();
const gold = computed(() => props.game.realm === 2);
const speaker = computed(() =>
  gold.value
    ? "守闸人"
    : props.visit.options[0]?.choice === "study"
      ? "药行掌柜"
      : "掌船人",
);
const partner = computed(() =>
  gold.value
    ? "/art/foundation-journey/ferry-guard.webp"
    : speaker.value === "药行掌柜"
      ? "/art/characters/market-steward.webp"
      : "/art/foundation-journey/frontier-boatman.webp",
);
const selected = ref<Visit["options"][number]>();
const options = computed(() =>
  props.visit.options.map((o) => {
    const helped = props.game.tideLetters?.skiff?.choice === "crew";
    const [art, speech] = (
      {
        crew: gold.value
          ? [
              "items/spirit-lantern",
              helped
                ? "认得这红绳么？药舟上的人也来了。有他们扶舵，一年就能走完这一趟。"
                : "铜盘一响就点一盏灯。您把船带进港，我便把您的名字写进轮值簿。",
            ]
          : [
              "treasures/cord",
              "您搭把手，替我稳住船头！来日凭这红绳结，来寻我船上的药篓。",
            ],
        chart: [
          "items/route-map",
          gold.value
            ? "那一列石纹，照着拓下来。日后开匣，还得靠它。"
            : "快看石壁！等水漫过那道白痕，再好的纸也拓不下来了。",
        ],
        study: [
          "items/manual-" + props.visit.form,
          "先看回流，再看这道折痕。浸过水的纸只消一搓，墨就散了。",
        ],
        sell: [
          "items/spirit-stone",
          props.game.tideLetters?.skiff?.choice === "crew"
            ? "药篓搁这儿，灵石您点一点。"
            : "原图交给我。这一袋灵石，您过过手。",
        ],
        medicine: [
          "items/ziyun-root",
          "掰开这层苔，里头那一点白，拿去凝丹正好。",
        ],
        watch: [
          "items/spirit-lantern",
          "铜灯我替您传下去。到了续守的日子，您还得亲自来。",
        ],
        relic: [
          o.relic === "lamp"
            ? "items/spirit-lantern"
            : "treasures/" + (o.relic ?? "seal"),
          props.game.tideLetters?.light?.choice === "crew"
            ? "您若取了匣里的宝物，铜灯就得留给下一班船。来日续守，还得自备灵石。"
            : "开匣前可要想好。匣盖一动，潮水便会抹去上头的字。",
        ],
      } as const
    )[o.choice];
    return { ...o, art, speech };
  }),
);
</script>

<template>
  <OccasionScene
    :title="'渡口来讯 · ' + visit.title"
    :speaker="speaker"
    :background="
      gold
        ? '/art/foundation-journey/ferry-return.webp'
        : '/art/foundation-journey/wuming-ferry.webp'
    "
    :hero="characterArt(heroArt(game))"
    :hero-facing="characterFlip(heroArt(game), 'idle', 1)"
    :partner="partner"
    :partner-facing="-1"
    actor-top="23%"
    :scene-class="visit.stage === 'light' ? 'lamps' : undefined"
    :busy="busy"
    :opening="visit.scene"
    :choices="[]"
    @close="$emit('close')"
  >
    <template #objects="{ choose }">
      <div class="terms">
        察看不耗月 · 只能应下一件 ·
        {{ visit.until ? "修为到 " + visit.until + " 前" : "破境前" }}可回话
      </div>
      <button
        v-for="(o, i) in options"
        :key="o.choice"
        type="button"
        class="object"
        :class="{ right: i }"
        :disabled="busy"
        :aria-pressed="selected?.choice === o.choice"
        @click="
          selected = o;
          choose({ id: o.choice, label: o.label, speech: o.speech });
        "
      >
        <img :src="'/art/' + o.art + '.webp'" alt="" />
        <b>{{ o.label }}</b>
        <small>{{ o.detail }}</small>
        <small v-if="o.error">{{ o.error }}</small>
      </button>
    </template>
    <template #actions>
      <button
        v-if="selected"
        class="accept"
        type="button"
        :disabled="busy || !!selected.error"
        @click="
          $emit('act', {
            type: 'tideLetter',
            stage: visit.stage,
            form: visit.form,
            choice: selected.choice,
          })
        "
      >
        {{ selected.error || "应下 · " + selected.label }}
      </button>
    </template>
  </OccasionScene>
</template>

<style scoped>
:global(.occasion-scene.lamps::after) {
  background: linear-gradient(
    #16293f88,
    #78939970 35%,
    #e1ede969 58%,
    #1226219e
  );
}
.terms,
.object {
  position: absolute;
  background: #102b2aee;
  color: #fff2ca;
  border: 1px solid #bba36c;
  border-radius: 6px;
  padding: 9px 14px;
  line-height: 1.5;
}
.terms {
  right: 3%;
  top: 3%;
  font-size: 14px;
}
.object {
  left: 4%;
  top: 39%;
  width: 23%;
  font-size: clamp(16px, 1.25vw, 20px);
  cursor: pointer;
  text-align: center;
}
.object.right {
  left: auto;
  right: 4%;
}
.object img {
  display: block;
  height: 14vh;
  max-width: 100%;
  object-fit: contain;
  margin: -13vh auto 6px;
  filter: drop-shadow(0 4px 6px #091c1e);
}
.object small {
  display: block;
  color: #e8e4c8;
  font-size: clamp(14px, 1vw, 18px);
}
.object[aria-pressed="true"],
.object:hover {
  box-shadow: 0 0 0 2px #ffdf93;
  background: #335342;
}
.accept {
  color: #fbe3a0;
  background: #164739;
  border: 1px solid #d6aa68;
  padding: 8px;
  font: inherit;
}
@media (prefers-reduced-motion: no-preference) {
  .object img {
    transition: transform 0.35s;
  }
  .object[aria-pressed="true"] img {
    transform: translateY(-8px) rotate(7deg);
  }
}
@media (max-width: 800px) {
  .terms {
    top: 10%;
    font-size: 13px;
    padding: 4px;
  }
  .object,
  .object.right {
    top: 32%;
    width: 45%;
    left: 3%;
    padding: 5px;
    max-height: 28%;
    overflow: auto;
  }
  .object.right {
    left: auto;
    right: 3%;
  }
  .object img {
    display: none;
  }
}
</style>
