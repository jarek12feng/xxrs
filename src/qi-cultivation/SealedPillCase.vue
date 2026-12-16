<script setup lang="ts">
import ThreadDiagram from "./ThreadDiagram.vue";
defineProps<{ loosened: number; crossed: boolean; leftLoose: boolean | null }>();
</script>

<template>
  <span class="pill-case" :class="{ crossed }" aria-hidden="true">
    <span class="case-base"></span>
    <span class="case-lid">
      <i v-for="n in 6" :key="n" :class="{ loosened: n <= loosened }"></i>
    </span>
    <span class="clasp"></span>
    <ThreadDiagram v-if="leftLoose != null" class="clasp-knot" :left-loose="leftLoose" />
  </span>
</template>

<style scoped>
.pill-case {
  display: block;
  position: relative;
  width: clamp(96px, 12vw, 158px);
  aspect-ratio: 2.2;
  filter: drop-shadow(1px 5px 3px #171910bb);
}
.case-base, .case-lid, .clasp { position: absolute; }
.case-base {
  inset: 19% 0 6%;
  clip-path: polygon(0 30%, 77% 0, 100% 18%, 98% 73%, 22% 100%, 1% 80%);
  background: repeating-linear-gradient(171deg, transparent 0 6px, #c9925121 7px 8px),
    conic-gradient(from 84deg at 22% 53%, #4a281e 0 94deg, #764736 95deg 180deg, #432b23 181deg);
}
.case-lid {
  inset: 6% 1% 40%;
  transform: skewY(-9deg);
  clip-path: polygon(0 25%, 76% 11%, 100% 46%, 99% 64%, 22% 88%, 0 53%);
  background: linear-gradient(172deg, #936e40, #5c3927 30%, #825039 55%, #be9c61 60%, #493223 68%);
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6%;
}
.case-lid i {
  width: 4%;
  height: 45%;
  border-inline: 1px solid #f4edbc;
  transform: skewX(34deg);
  background: #98b9a1;
  box-shadow: 0 0 4px #a3d7ae;
}
.case-lid i.loosened { opacity: .22; box-shadow: none; }
.crossed .case-lid i:nth-child(4) { transform: translateX(-40%) skewX(-34deg); }
.pill-case .clasp-knot { position:absolute; top:48%; left:33%; width:60%; transform:rotate(-8deg); }
.clasp { left: 59%; top: 55%; width: 8%; height: 19%; border: 1px solid #ba9b5e; background: #5d5437; transform: skewY(-9deg); }
</style>
