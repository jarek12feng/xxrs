<script setup lang="ts">
import { deliveryScene } from "./expedition/cargo";
import ManualGiftChoices from "./ManualGiftChoices.vue";

import { computed, ref } from "vue";
import NarrativeStage from "./scene2d/NarrativeStage.vue";
import WoodenArrow from "./presentation/WoodenArrow.vue";
import { relics, type State, type Intent } from "./core";
import { rescueEcho } from "./adventure";
import { hasCultivationKit } from './initiation/rules';
import { learningBlocked } from "./learning";
const props = withDefaults(
  defineProps<{ game: State; busy: boolean; standalone?: boolean; relicOnly?: boolean }>(),
  { standalone: false },
);
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const selected = ref("");
const arrayGiftHint = {
  sword: "交锋增伤。装配后可在古阵截断主涌。",
  vial: "交锋减伤。装配后可在古阵耗一株灵草，引回水取签。",
};
const bookAvailable = computed(
  () =>
    !props.relicOnly && hasCultivationKit(props.game) && props.game.adventure.step === "done" && !props.game.journey.learning.book,
);
const relicAvailable = computed(
  () =>
    props.game.expedition.cleared >= 1 && !props.game.journey.learning.relic,
);
const delivery = computed(() => relicAvailable.value && !bookAvailable.value
  ? deliveryScene(props.game.expedition.cargo) : null);
const hotspots = computed(() => [
  ...(bookAvailable.value
    ? [{ id: "book", label: "入道功法木匣", x: 39, y: 63 }]
    : []),
  ...(relicAvailable.value
    ? [{ id: "relic", label: "药队留下的法器木匣", x: bookAvailable.value ? 72 : 57, y: 65 }]
    : []),
  { id: "exit", label: "回到山路", x: 19, y: 78 },
]);
function inspect(id: string) {
  if (id === "exit") emit("close");
  else selected.value = id;
}
</script>
<template>
  <NarrativeStage
    v-if="standalone"
    class="learning-choices learning-scene"
    aria-label="挑选谢礼"
    stage-key="learning-gifts"
    :image="bookAvailable ? '/art/initiation/tingsong-admission-court.webp' : delivery ? '/scenes/mist-path.jpg' : '/scenes/shrine-relit.jpg'"
    :title="bookAvailable ? '听松药坪 · 入门抄本' : delivery ? '青嶂关 · 药车抵达' : '山祠归途 · 药队谢礼'"
    :goal="
      bookAvailable
        ? '药坪的木匣里放着三册抄本，你可以翻开挑一册。'
        : relicAvailable
          ? '药队把剑和灵瓶放在木匣里，请你挑一件。'
          : '谢礼已收妥，可以继续上路了。'
    "
    :hotspots="hotspots"
    :active="selected"
    @select="inspect"
    @close="selected = ''"
  >
    <template #prop-exit><WoodenArrow signpost /></template>
    <template #prop-book>
      <span class="book-gift prop-art" aria-hidden="true">
        <img v-for="t in ['spring', 'blade', 'breath']" :key="t" :src="`/art/items/manual-${t}.webp`" alt="" />
      </span>
    </template>
    <template #prop-relic>
      <span class="relic-gift" aria-hidden="true">
        <img src="/art/items/sword.webp" alt="" />
        <img src="/art/items/vial.webp" alt="" />
      </span>
    </template>
    <template v-if="selected === 'book' && bookAvailable">
      <ManualGiftChoices :game="game" :busy="busy" @act="emit('act', $event)" />
    </template>
    <template v-else-if="selected === 'relic' && relicAvailable">
      <h3>选一件护送谢礼</h3>
      <div v-for="r in ['sword', 'vial'] as const" :key="r" class="gift-option">
        <img :src="`/art/items/${r}.webp`" :alt="relics[r].name" />
        <div>
          <p>
            {{ game.expedition.cleared === 1 ? arrayGiftHint[r] : relics[r].hint
            }}<span v-if="game.journey.relics[r]">；已有此物，折为灵石 12</span>
          </p>
          <button
            :disabled="busy || learningBlocked(game)"
            @click="emit('act', { type: 'learning', choice: r })"
          >
            收下{{ relics[r].name }}
          </button>
        </div>
      </div>
      <details v-if="game.expedition.cleared === 1" class="relic-gift-details">
        <summary>查看法器的精炼与远行效果</summary>
        <p v-for="r in ['sword', 'vial'] as const" :key="r">{{ relics[r].name }} · {{ relics[r].hint }}</p>
      </details>
    </template>
    <template v-else
      ><p>已收进随身行囊。</p>
      <button @click="emit('close')">继续上路</button></template
    >
    <template v-if="selected !== 'book' && (delivery || rescueEcho(game.adventure))" #status>
      <details class="gift-echo">
        <summary>{{ delivery ? '药车到关时' : '回想山祠' }}</summary>
        <p>{{ delivery?.text || rescueEcho(game.adventure) }}</p>
      </details>
    </template>
    <template #notes
      ><p>{{ rescueEcho(game.adventure) }}</p>
      <p>
        首册与法器谢礼各选一次。若已有相同之物，便依礼折作灵石；领取功法会设为主修，原功法保留。
      </p></template
    >
  </NarrativeStage>
  <template v-else>
    <section
      v-if="bookAvailable"
      class="learning-choices"
      aria-label="挑选入门功法"
    >
      <h3>初入修行 · 选一册基础功法</h3>
      <p>{{ rescueEcho(game.adventure) }}</p>
      <ManualGiftChoices :game="game" :busy="busy" @act="emit('act', $event)" />
    </section>
    <section
      v-if="game.expedition.cleared >= 1 && !game.journey.learning.relic"
      class="learning-choices"
      aria-label="挑选护送谢礼"
    >
      <h3>药队的谢礼 · 选一件法器</h3>
      <button
        v-for="r in ['sword', 'vial'] as const"
        :key="r"
        :disabled="busy || learningBlocked(game)"
        @click="emit('act', { type: 'learning', choice: r })"
      >
        收下{{ relics[r].name }}<small>{{
          game.expedition.cleared === 1 ? arrayGiftHint[r] : relics[r].hint
        }}{{ game.journey.relics[r] ? "；已有此物，折为灵石 12" : "" }}</small>
      </button>
      <details v-if="game.expedition.cleared === 1" class="relic-gift-details">
        <summary>查看法器的精炼与远行效果</summary>
        <p v-for="r in ['sword', 'vial'] as const" :key="r">{{ relics[r].name }} · {{ relics[r].hint }}</p>
      </details>
    </section>
  </template>
</template>

<style scoped>
.learning-choices:not(.learning-scene) {
  position: relative;
  margin: 16px 0;
  padding: 18px;
  background: #142b24;
  color: #f3ecda;
  border: 1px solid #a99667;
  border-radius: 8px;
  line-height: 1.7;
}
.learning-choices h3 {
  margin: 0 0 8px;
  color: #f0d7a4;
  font-size: 17px;
}
.learning-choices p {
  margin: 0 0 12px;
}
.learning-choices button {
  display: block;
  width: 100%;
  min-height: 48px;
  margin-top: 10px;
  padding: 12px;
  white-space: normal;
  text-align: left;
  background: #233d32;
  color: #fff5dc;
  border: 1px solid #a99667;
  border-radius: 6px;
  font-size: 16px;
  line-height: 1.6;
}
.learning-choices small {
  display: block;
  margin-top: 5px;
  color: #e3dbc6;
  font-size: 13px;
}
</style>

<style scoped>
.book-gift,
.relic-gift {
  display: flex;
  align-items: flex-end;
  filter: drop-shadow(0 10px 6px #0008);
}
/* The cloth-bound copies rest inside a shallow wooden case on the courtyard stones. */
.book-gift {
  box-sizing: border-box;
  width: clamp(94px, 13vw, 200px);
  height: clamp(70px, 6vw, 96px);
  align-items: center;
  justify-content: center;
  gap: 2%;
  padding: 5px;
  background: linear-gradient(110deg, #3e2e22, #594231 65%, #36281d);
  border: 4px solid #775a40;
  border-top-color: #a18763;
  border-radius: 2px;
  box-shadow: inset 0 4px 9px #241a15, 0 5px #4c3828, 0 9px #34271e, 0 13px 9px #1e1a1599;
  transform: perspective(260px) rotateX(44deg) rotateZ(-5deg);
}
.book-gift img {
  width: 31%;
  height: 100%;
  object-fit: contain;
}

.relic-gift {
  padding: 3px;
  background: #513c2b;
  border: 3px ridge #8c7150;
}
.relic-gift img {
  width: clamp(38px, 6vw, 88px);
  height: clamp(45px, 7vw, 100px);
  object-fit: contain;
}
.gift-option {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 14px 0;
  border-bottom: 1px solid #af9e7255;
  padding-bottom: 12px;
}
.gift-option > img {
  width: 60px;
  height: 76px;
  object-fit: contain;
  flex-shrink: 0;
}
.gift-option p {
  font-size: 13px;
}
@media (max-width: 900px) {
  .learning-scene.inspecting :deep(.narrative-inspector:has(.manual-gifts)) {
    top: auto;
    max-height: calc(100% - 92px);
  }
}
.learning-scene button {
  font-size: 14px;
}
</style>
