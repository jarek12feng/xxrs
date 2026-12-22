<script setup lang="ts">
import { ref, watch } from "vue";
import { arrayApproaches, type ArrayApproach } from "./array-current";

const props = defineProps<{ approach?: ArrayApproach }>();
const current = ref<HTMLElement>();
const justSettled = ref(false);
watch(() => props.approach, approach => {
  justSettled.value = !!approach;
  if (!approach) return;
  const inspector = current.value?.closest<HTMLElement>(".narrative-inspector");
  if (inspector) inspector.scrollTop = 0;
  current.value?.focus({ preventScroll: true });
}, { flush: "post" });
</script>

<template>
  <figure ref="current" tabindex="-1" class="array-current" :data-approach="approach" :data-settled="justSettled">
    <div class="array-stones" aria-hidden="true">
      <i class="main-flow" />
      <i class="return-flow" />
      <img v-if="approach" :src="`/art/items/${arrayApproaches[approach].relic}.webp`" alt="" />
    </div>
    <figcaption v-if="approach">{{ arrayApproaches[approach].result }}
      <p class="imprint">{{ approach === "sever" ? "断纹 · 筑基再战阵心，第二合用追风连剑，可截下傀儡的重砸。" : "回槽 · 筑基再战阵心，第二合用灵瓶回流，可借水势反伤傀儡。" }}</p>
      <p class="rubbing">药签背面粘着半幅拓纸。迎光一照，墨字透了出来。「{{ arrayApproaches[approach].fragment }}」</p>
    </figcaption>
    <figcaption v-else>主涌沿石缝聚起，拍得第二级石阶发响。另一股灵流贴着草根折回，药签就压在浅槽口。</figcaption>
  </figure>
</template>

<style scoped>
.imprint {color:#abeedb;margin:.3em 0}
.array-current figcaption > p.rubbing { margin:.4rem 0 0; padding:.4rem .7rem; background:#e9dab8; color:#483721; border-left:3px double #8a653a; font-family: "Songti SC",serif; }
.array-current { margin: 0 0 .6rem; }
.array-current figcaption { margin-top: .35rem; line-height: 1.55; }
.array-stones {
  position: relative;
  height: 48px;
  overflow: hidden;
  border: 1px solid #7c826b;
  border-radius: 6px;
  background: repeating-linear-gradient(174deg, #2e3a35 0 15%, #49554d 16%, #1d2d29 18% 25%);
}
.array-stones i { position: absolute; display: block; pointer-events: none; }
.main-flow {
  inset: 0 10%;
  background: linear-gradient(90deg, transparent, #d6ede2e6 40% 58%, transparent);
  clip-path: polygon(0 30%, 34% 28%, 54% 52%, 70% 44%, 100% 60%, 73% 65%, 54% 76%, 30% 46%, 0 44%);
}
.return-flow {
  inset: 4px 14%;
  border-bottom: 2px solid #8fbf90;
  border-radius: 40%;
  rotate: -3deg;
  opacity: .6;
}
.array-stones img {
  position: absolute;
  left: 49%;
  top: 1px;
  width: 44px;
  height: 44px;
  object-fit: contain;
  filter: drop-shadow(0 0 5px #ddf1c0a6);
}
[data-approach="sever"] .main-flow {
  clip-path: polygon(0 30%, 34% 34%, 45% 48%, 39% 67%, 31% 47%, 0 44%);
}
[data-approach="return"] .main-flow { opacity: .35; }
[data-approach="return"] .return-flow {
  opacity: 1;
  border-color: #b4eda7;
  filter: drop-shadow(0 0 4px #91e7b0);
}
@media (prefers-reduced-motion: no-preference) {
  [data-settled="true"] .array-stones img { animation: array-contact .5s ease-out; }
}
@keyframes array-contact {
  from { translate: -35px 9px; opacity: .4; }
  to { translate: 0; opacity: 1; }
}
</style>
