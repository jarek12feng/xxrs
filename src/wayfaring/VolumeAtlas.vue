<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { worldMaps, currentWorldId } from "../world-geography";
import { chronicleView, swornVow } from "../proof-chronicle/rules";
import { vows } from "../proof-chronicle/content";
import { commitments } from "../proof-chronicle/volume-vows";
import { victoryArtText } from "../equipment/victory-arts";
import { sites, isRoute } from "./volume-atlas";
const props = defineProps<{
  game: State;
  options: readonly {
    id: string;
    text: string;
    hint?: string;
    blocked?: string;
    months?: number;
    side?: boolean;
  }[];
}>();
defineEmits<{ go: [id: string] }>();
const roads = computed(() =>
  props.options.filter((a) => !a.side && isRoute(props.game, a.id)),
);
const history = computed(() =>
  Object.entries(props.game.qiJourney.volume?.trail ?? {})
    .sort((a, b) => a[1] - b[1])
    .map(
      ([k, m]) =>
        sites[k as keyof typeof sites] +
        " · 第" +
        (Math.floor(m / 12) + 1) +
        "年",
    ),
);
const vow = computed(() => swornVow(props.game));
const events = computed(() => {
  const q = props.game.foundationJourney;
  const local = {
    ferryBreak: ["无名渡", "劈开祝庭的封府印，剑上还留着一缕赤焰。"],
    ferryOpen: ["无名渡", "朱印反噬，井底拓纹送回了听松。"],
    suMap: [
      "照玄水路",
      q.heroine.map === "public"
        ? "与苏婉宁同署水图。"
        : "两张图叠在一处，各自留下了一条暗道。",
    ],
    suRescue: [
      "断潮崖",
      q.cliff?.turns?.includes("rope")
        ? "腕绳攥在掌中，苏婉宁保住了量脉尺。"
        : "苏婉宁折尺自脱，深处那一页图没了。",
    ],
  } as const;
  return chronicleView(props.game)
    .filter((e) => e.fact !== vow.value)
    .map((e) => {
      if (!props.game.second || !Object.hasOwn(local, e.fact)) return e;
      const [title, sentence] = local[e.fact as keyof typeof local];
      return { ...e, title, sentence };
    });
});
const j = computed(() => props.game.journey);
</script>
<template>
  <details class="atlas">
    <summary>山河行迹 · 道誓与师承</summary>
    <img
      loading="lazy"
      :src="worldMaps[currentWorldId].image"
      alt="青玄界山河图"
    />

    <h3 v-if="roads.length">眼下可行</h3>
    <button
      :data-road="a.id"
      v-for="a in roads"
      :key="a.id"
      :disabled="!!a.blocked"
      @click="$emit('go', a.id)"
    >
      {{ a.text }} {{ a.months ? a.months + "月" : ""
      }}<small>{{ a.blocked || a.hint }}</small>
    </button>
    <p v-if="history.length">{{ history.join("　→　") }}</p>
    <p v-if="vow">
      道誓 · {{ vows[vow].title }}　{{ vows[vow].words }}
      {{
        vow === "shelter" || vow === "keeping" || vow === "witness"
          ? commitments[vow]
          : ""
      }}
    </p>
    <p v-if="j.branch !== 'none'">
      {{ j.branch === "jian" ? "剑院" : "丹堂" }} ·
      {{ j.rank ? "已入门" : j.mentor ? "执事引荐" : "尚未拜师" }} · 历练
      {{ j.duties }} 回 · 贡献 {{ j.contribution }}
    </p>
    <p v-for="art in game.victoryArts" :key="art.main + art.tool">
      合招留式 · {{ victoryArtText(art) }}
    </p>
    <p v-for="e in events" :key="e.fact">
      {{ e.date }}　{{ e.title }} · {{ e.sentence }}
    </p>
  </details>
</template>
<style scoped>
.atlas {
  clear: both;
  padding: 0.8em 0;
  border-block: 1px solid #ddc39655;
}
summary {
  cursor: pointer;
  color: #ecd49d;
}
img {
  display: block;
  width: 100%;
  max-height: 30vh;
  object-fit: contain;
  margin: 0.65em 0;
}
.atlas button {
  float: none;
  position: static;
  display: block;
  width: 100%;
  margin: 0.35em 0;
  text-align: left;
  white-space: normal;
  padding: 0.38em 0.8em;
  border-radius: 4px;
  border: 1px solid #ae945f;
  background: #153633;
  font: inherit;
  color: #fff1ce;
  cursor: pointer;
}
.atlas button:focus-visible,
.atlas button:hover:not(:disabled) {
  outline: 1px solid #f8d999;
  background: #34564a;
}
.atlas button:disabled {
  opacity: 0.65;
  cursor: default;
}
small {
  display: block;
  opacity: 0.85;
}
</style>
