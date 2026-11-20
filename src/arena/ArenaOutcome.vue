<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from "vue";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { characterArt, rivalArt, type CharacterId } from "../presentation/art";
import { opponentFlip } from "../scene2d/combat/facing";

const props = defineProps<{
  receipt: string;
  hero: CharacterId;
  name: string;
  arrival?: { foe: string; result: "win" | "loss" | "withdraw" };
}>();
const stage = ref<HTMLElement>();
onMounted(async () => {
  if (!props.arrival) return;
  await nextTick();
  stage.value?.focus({ preventScroll: true });
  stage.value?.scrollIntoView({ block: "center", behavior: "instant" });
});
// Older saves can contain a receipt with no appended exchange log.
const parts = computed(() => props.receipt.split("本场交锋："));
const foeImage = computed(() => {
  const id = props.arrival && rivalArt[props.arrival.foe];
  return id ? characterArt(id) : undefined;
});
</script>

<template>
  <section ref="stage" tabindex="-1" class="arena-outcome" aria-label="本场擂台结果" :data-result="arrival?.result">
    <div v-if="arrival" class="aftermath">
      <CharacterSprite :character="hero" :label="name" :facing="1" :pose="arrival.result === 'loss' ? 'hurt' : 'idle'" />
      <div class="opponent"><img v-if="foeImage" :src="foeImage" :alt="arrival.foe" :style="{ transform: 'scaleX(' + opponentFlip(foeImage) + ')' }" /></div>
      <strong>{{ arrival.result === 'win' ? '胜' : arrival.result === 'loss' ? '负' : '收势认负' }}</strong>
    </div>
    <p role="status">{{ parts[0] }}</p>
    <details v-if="parts[1]"><summary>回看本场交锋</summary><p>{{ parts[1] }}</p></details>
  </section>
</template>

<style scoped>
.arena-outcome {margin-block:12px;padding:12px;background:#152b27;color:#f3e6c8;border-bottom:2px solid #bba06e;}
.arena-outcome p {color:inherit;line-height:1.6;}
.aftermath {position:relative;display:flex;justify-content:space-evenly;height:175px;background:linear-gradient(0deg,#13272099,transparent),url(/scenes/sect-arena.png) center 55% / cover;}
.aftermath :deep(.character-sprite),.opponent {width:26%;height:100%;}
.opponent img {width:100%;height:100%;object-fit:contain;object-position:bottom;}
.aftermath strong {position:absolute;left:50%;bottom:14%;translate:-50%;padding:4px 13px;background:#16302bee;color:#f9e4a1;font:600 24px/1.25 serif;}
[data-result="win"] .opponent {rotate:4deg;opacity:.72;transform-origin:50% 92%;}
[data-result="loss"] .aftermath :deep(.character-sprite) {rotate:-4deg;transform-origin:50% 92%;}
</style>
