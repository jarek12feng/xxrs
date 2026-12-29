<script setup lang="ts">
import { computed } from "vue";
import { condensationFurnace } from "../golden-core/furnace-view";
import type { GoldenCore } from "../golden-core/state";

const props = defineProps<{
  core: GoldenCore;
  herbs: number;
  entering: boolean;
}>();
const item = computed(() => condensationFurnace(props.core));
const room = {
  none: "灵穴未定",
  rented: "凝丹静室",
  repaired: "旧穴已合",
  sect: "师门静室",
};
</script>

<template>
  <figure class="furnace-slip" :class="{ entering }" aria-live="polite">
    <img class="tag" src="/art/items/medicine-tag.webp" alt="" />
    <img :key="item.image" class="offering" :src="item.image" alt="" />
    <figcaption>
      <b>{{
        core.pills
          ? entering
            ? "丹气入脉"
            : "凝丹药瓶 · 已封"
          : core.medicine
            ? "凝露芝心 · 待炼"
            : "药签 · 尚缺芝心"
      }}</b>
      <span>{{
        core.pills ? room[core.site] : "灵蕴草 " + herbs + " 株"
      }}</span>
      <span v-if="core.pills">{{ core.guard ? "护持已备" : "未请护持" }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.furnace-slip {
  position: absolute;
  left: 8%;
  bottom: 27%;
  margin: 0;
  width: 25%;
  text-align: center;
  color: #fff3ca;
  filter: drop-shadow(0 4px 6px #081615);
}
.tag {
  width: 39%;
  transform: rotate(-16deg);
  margin-right: -14%;
  vertical-align: bottom;
}
.offering {
  width: 58%;
  max-height: 18vh;
  object-fit: contain;
  vertical-align: bottom;
  filter: drop-shadow(0 0 10px #f4dd9580);
}
figcaption {
  margin-top: 0.4em;
  background: linear-gradient(
    90deg,
    transparent,
    #0c201fee 15% 85%,
    transparent
  );
  padding: 0.35em 0.2em;
  line-height: 1.4;
  font-size: clamp(14px, 1vw, 19px);
}
figcaption > * {
  display: block;
}
span {
  color: #d9f1e7;
}
@media (prefers-reduced-motion: no-preference) {
  .offering {
    animation: unseal 0.75s ease-out;
  }
  .entering .offering {
    animation: kindle 2.8s ease-in-out infinite alternate;
  }
  @keyframes unseal {
    from {
      opacity: 0;
      transform: translateY(-16%) scale(0.87);
    }
  }
  @keyframes kindle {
    to {
      transform: translateY(-8%);
      filter: drop-shadow(0 0 18px #fff6b4);
    }
  }
}
@media (max-width: 760px) {
  .furnace-slip {
    left: 1%;
    width: 34%;
  }
  .tag {
    display: none;
  }
}
</style>
