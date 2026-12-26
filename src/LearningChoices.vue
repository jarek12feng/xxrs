<script setup lang="ts">
import { formReading } from "./field-signs/reading";
import { actorAppearance, heroArt } from "./presentation/art";
import { escortRelicPreview } from "./expedition/presentation";
import { giftTrial } from "./first-proof/duel";
import { deliveryScene } from "./expedition/cargo";
import ManualGiftChoices from "./ManualGiftChoices.vue";

import { computed, ref } from "vue";
import NarrativeStage from "./scene2d/NarrativeStage.vue";
import WoodenArrow from "./presentation/WoodenArrow.vue";
import { relics, type State, type Intent } from "./core";
import { rescueEcho } from "./adventure";
import { hasCultivationKit } from './initiation/rules';
import { teacherAt } from './initiation/teacher';
import { duplicateRelicStones, learningBlocked } from "./learning";
const props = withDefaults(
  defineProps<{ game: State; busy: boolean; standalone?: boolean; relicOnly?: boolean }>(),
  { standalone: false },
);
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const selected = ref("");
const guide = computed(() => teacherAt(props.game, 'jian'));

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
const gifts = computed(() => (["sword", "vial"] as const).map(relic => {
  const owned = props.game.journey.relics[relic] > 0;
  const name = relics[relic].name;
  return {
    relic, name, form: owned ? undefined : formReading(props.game,relic),
    trial: giftTrial(props.game, relic),
    label: owned ? `${name}已在袋中 · 折领灵石 ${duplicateRelicStones}` : `收下${name}`,
    hint: owned ? "占用本次谢礼，不再得器" : props.game.expedition.cleared === 1
      ? escortRelicPreview(props.game, relic) : relics[relic].hint,
  };
}));
const student = computed(() => actorAppearance(heroArt(props.game), "idle", -1));
const hotspots = computed(() => [
  ...(bookAvailable.value
    ? [
        { id: "book", label: "入道功法木匣", x: 27, y: 70 },
        { id: "guide", kind: "person" as const, label: guide.value.speaker, x: 15, y: 61,
          actor: guide.value.actor, foot: { x: 15, y: 76 } },
      ]
    : []),
  ...(relicAvailable.value
    ? [{ id: "relic", label: "药队留下的法器木匣", x: bookAvailable.value ? 72 : 57, y: 65 }]
    : []),
  { id: "exit", label: "回到山路", x: bookAvailable.value ? 54 : 19, y: bookAvailable.value ? 51 : 78 },
]);
function inspect(id: string) {
  if (id === "exit") emit("close");
  else selected.value = id === "guide" ? "book" : id;
}
</script>
<template>
  <NarrativeStage
    v-if="standalone"
    class="learning-choices learning-scene"
    aria-label="挑选谢礼"
    stage-key="learning-gifts"
    :compact-inspector="selected === 'book'"
    :focus-scene="bookAvailable && selected === 'book'"
    :image="bookAvailable ? '/art/initiation/tingsong-admission-court.webp' : delivery ? '/scenes/mist-path.jpg' : '/scenes/shrine-relit.jpg'"
    :title="bookAvailable ? '听松药坪 · 入门抄本' : delivery ? '青嶂关 · 药车抵达' : '山祠归途 · 药队谢礼'"
    :goal="
      bookAvailable
        ? guide.speaker + '揭开木匣，三册抄本一字排开。挑一册，去坪上试招。'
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
    <template v-if="bookAvailable" #world>
      <img class="manual-student" :src="student.src" :style="{ transform: student.flipX ? 'scaleX(-1)' : undefined }" alt="你" />
    </template>
    <template #prop-book>
      <img class="book-gift prop-art" src="/art/initiation/manual-desk.webp" alt="木案上的三册功法" />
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
      <div v-for="gift in gifts" :key="gift.relic" class="gift-option">
        <img :src="`/art/items/${gift.relic}.webp`" :alt="gift.name" />
        <div>
          <p>{{ gift.hint }}</p><p v-if="gift.trial">试锋 · {{ gift.trial.line }}</p>
          <p v-else-if="gift.form">{{ gift.form }}</p>
          <button
            :disabled="busy || learningBlocked(game)"
            @click="emit('act', { type: 'learning', choice: gift.relic })"
          >
            {{ gift.label }}
          </button>
        </div>
      </div>
      <details v-if="game.expedition.cleared === 1" class="relic-gift-details">
        <summary>查看法器的精炼与远行效果</summary>
        <p v-for="gift in gifts" :key="gift.relic">{{ gift.name }} · {{ relics[gift.relic].hint }} {{ gift.trial && gift.form || '' }}</p>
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
      v-if="relicAvailable"
      class="learning-choices"
      :class="{ 'cart-gifts': relicOnly }"
      aria-label="挑选护送谢礼"
    >
      <h3>药队的谢礼 · 选一件法器</h3>
      <button
        v-for="gift in gifts"
        :key="gift.relic"
        :disabled="busy || learningBlocked(game)"
        @click="emit('act', { type: 'learning', choice: gift.relic })"
      >
        <img v-if="relicOnly" :src="`/art/items/${gift.relic}.webp`" alt="" />
        <span>{{ gift.label }}<small>{{ gift.hint }}</small><small v-if="gift.trial">试锋 · {{ gift.trial.line }}</small><small v-else-if="gift.form">{{ gift.form }}</small></span>
      </button>
      <details v-if="game.expedition.cleared === 1" class="relic-gift-details">
        <summary>查看法器的精炼与远行效果</summary>
        <p v-for="gift in gifts" :key="gift.relic">{{ gift.name }} · {{ relics[gift.relic].hint }} {{ gift.trial && gift.form || '' }}</p>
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
.learning-choices.cart-gifts { padding: 0; border: none; margin: 0 0 8px; background: none; }
.cart-gifts button { display: flex; align-items: center; gap: 10px; padding: 8px; margin: 6px 0; }
.cart-gifts button img { width: 42px; height: 52px; object-fit: contain; }
.cart-gifts small { margin: 0; }
</style>

<style scoped>
.manual-student {
  position: absolute;
  left: 35%;
  bottom: 18%;
  width: 15%;
  height: 37%;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 6px 4px #261b1399);
}
.learning-scene :deep(.scene-actor[data-hotspot="guide"]) {
  width: 12%;
  height: 32%;
  grid-template-rows: 100%;
}
.learning-scene :deep([data-hotspot="guide"] .hotspot-actor) { transform: scaleX(-1); }
.book-gift {
  display: block;
  width: min(16vw, 27vh);
  filter: drop-shadow(0 6px 3px #1c130dad);
}
.learning-scene :deep([data-hotspot="book"]:is(:hover,:focus-visible,[aria-pressed="true"])) .book-gift {
  filter: drop-shadow(0 6px 4px #241a0caa) brightness(1.13);
}
@media (prefers-reduced-motion:no-preference) {
  .book-gift { transition: filter .2s ease; }
}
.relic-gift {
  display: flex;
  align-items: flex-end;
  filter: drop-shadow(0 10px 6px #0008);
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
@media (min-width: 901px) {
  .learning-scene:has(.gift-option) {
    --story-aside-width: clamp(350px, 35%, 500px);
    --story-inspector-max-height: calc(100dvh - 164px);
  }
  .gift-option {
    margin: 8px 0;
    padding-bottom: 8px;
    gap: 8px;
  }
  .gift-option p { margin: 5px 0; line-height: 1.45; }
  .learning-scene :deep(.narrative-inspector:has(.manual-gifts)) {
    width: min(660px, 50%);
    top: clamp(14px, 5vh, 80px);
    padding: 12px 16px;
    max-height: var(--story-inspector-limit, calc(100% - 32px));
  }
}
.learning-scene button {
  font-size: 14px;
}
</style>
