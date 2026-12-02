<script setup lang="ts">
import { computed } from "vue";
import type { Move } from "../combat";
import type { CombatBeat } from "../scene2d/combat/sequence";

const props = defineProps<{ tell: Move; beat: CombatBeat | null; incoming?: number }>();
const current = computed(() => props.beat?.incomingTell ?? props.tell);
const phase = computed(() => props.beat?.phase ?? "ready");
const descriptions: Record<Move, string> = {
  guard: "三道石阶的缝隙同时亮起，水光向脚下压来。",
  discern: "两路倒光在湿石地交错，其中一路映着壁上的假阵眼。",
  strike: "两侧水光消退，只剩一道亮纹露在石阶脚下。",
};
</script>

<template>
  <div class="well-array-light" :data-incoming="current" :data-phase="phase" role="img"
    :aria-label="`沉井试法阵。${descriptions[current]}`">
    <div class="room-plane">
      <i class="step-light" />
      <i class="floor-reflection" />
      <div v-if="current === 'guard'" class="flow pressure">
        <i /><i /><i />
      </div>
      <div v-else-if="current === 'discern'" class="flow crossed">
        <i /><i /><b class="wall-glint" />
      </div>
      <div v-else class="flow opening">
        <i />
      </div>
      <i v-if="phase === 'impact' && beat?.enemyLost" class="well-impact" data-impact="array" />
    </div>
    <i v-if="phase === 'impact' && (incoming ?? beat?.playerLost ?? 0) > 0"
      class="well-impact" data-impact="player" />
  </div>
</template>

<style scoped>
.well-array-light {
  position: absolute;
  inset: 0;
  z-index: -1;
  container-type: size;
  pointer-events: none;
  --oil: #b49558;
  --glow: #eddea4;
  --water: #a9d7ce;
}
/* Use the same centered cover crop as inheritance-room.webp so the light stays on its stonework. */
.room-plane {
  position: absolute;
  top: 50%;
  left: 50%;
  width: max(100cqw, calc(100cqh * 1280 / 721));
  aspect-ratio: 1280 / 721;
  transform: translate(-50%, -50%);
}
.step-light, .floor-reflection, .flow, .well-impact { position: absolute; }
.step-light {
  inset: 57% 23% 27% 44%;
  background: radial-gradient(ellipse at 60% 59%, #e7c47667, transparent 64%);
  clip-path: polygon(3% 15%, 99% 18%, 96% 43%, 91% 45%, 88% 67%, 84% 67%, 83% 90%, 10% 83%, 10% 76%, 13% 76%, 13% 50%, 17% 48%, 17% 34%, 4% 28%);
}
.floor-reflection {
  inset: 65% 22% 13% 27%;
  background:
    radial-gradient(ellipse at 67% 37%, #d5bc7e71 0%, #d5bc7e38 22%, transparent 66%),
    radial-gradient(ellipse at 51% 65%, #b5dbcd59 0%, transparent 61%);
  mask-image: linear-gradient(179deg, transparent 16%, #0007 26%, transparent 29%, #000 38% 56%, #0004 58%, #000b 64%, transparent 68%, #0005 73%, transparent 92%);
}
.flow { inset: 0; filter: drop-shadow(0 0 5px #eddda87d) drop-shadow(0 2px 1px #29241dc4); }
.flow i { position: absolute; }
.pressure { filter: none; }
.pressure i {
  inset: 58% 25% 36% 49%;
  background:
    radial-gradient(ellipse at 23% 32%, #f3d89aa3 1%, #d7ad644e 27%, transparent 54%),
    radial-gradient(ellipse at 72% 63%, #edd9a170, transparent 59%);
  mask-image: linear-gradient(178deg, transparent 10%, #0005 27%, #000d 38% 50%, #0006 53%, #000a 67%, transparent 87%);
}
.pressure i:nth-child(2) {
  inset: 61% 31% 32% 51%;
  background: radial-gradient(ellipse at 63% 47%, #efd18d99, #c8a86c53 28%, transparent 67%);
  rotate: 1.2deg;
}
.pressure i:nth-child(3) {
  inset: 66% 27% 26% 45%;
  background:
    radial-gradient(ellipse at 32% 46%, #dbc08278, transparent 48%),
    radial-gradient(ellipse at 75% 39%, #e8c98c94, transparent 54%);
  rotate: 1.7deg;
}
.crossed { filter: drop-shadow(0 0 5px #9dd8c77d) drop-shadow(0 2px 1px #29241dbb); }
.crossed i {
  inset: 69% 23% 18% 32%;
  background: linear-gradient(90deg, transparent 8%, #a9d7cebd 42%, #d9edc99e 62%, transparent 96%);
  clip-path: polygon(0 79%, 18% 69%, 28% 55%, 43% 48%, 58% 34%, 71% 27%, 84% 10%, 99% 4%, 85% 13%, 73% 30%, 61% 37%, 44% 53%, 29% 57%, 19% 72%);
  mask-image: repeating-linear-gradient(176deg, #000 0 5%, #0007 7%, #000 9% 13%, #0002 14%, #000 16%);
}
.crossed i + i {
  inset: 69.8% 23% 16% 41%;
  opacity: .72;
  clip-path: polygon(0 4%, 19% 13%, 35% 34%, 47% 41%, 58% 58%, 72% 61%, 84% 78%, 100% 92%, 82% 80%, 71% 64%, 58% 61%, 46% 45%, 34% 37%, 18% 17%);
}
.wall-glint {
  position: absolute;
  inset: 15% 25.3% 76.6% 70.7%;
  background: radial-gradient(ellipse, #e5edb890 0%, #e5edb827 32%, transparent 67%);
}
.opening i {
  inset: 68.8% 24% 28.9% 48%;
  background: linear-gradient(90deg, transparent 10%, var(--oil) 27%, var(--glow) 61%, #e2c887 73%, transparent 96%);
  clip-path: polygon(0 60%, 18% 53%, 36% 61%, 56% 47%, 69% 50%, 81% 60%, 100% 45%, 82% 69%, 68% 65%, 55% 60%, 36% 75%, 18% 64%);
  mask-image: linear-gradient(90deg, #000 0 32%, #0006 34%, #000 36% 65%, #0006 67%, #000 69%);
}
[data-incoming="discern"] .step-light, [data-incoming="discern"] .floor-reflection { filter: hue-rotate(78deg); opacity: .68; }
[data-incoming="strike"] .step-light, [data-incoming="strike"] .floor-reflection { opacity: .55; }
[data-phase="approach"] .floor-reflection { opacity: .58; }
[data-phase="strike"] .floor-reflection { filter: brightness(1.35); }
[data-phase="return"] .flow, [data-phase="return"] .floor-reflection { opacity: .4; }
[data-impact="array"] {
  inset: 60% 22% 22% 48%;
  background: radial-gradient(ellipse at 58% 53%, #fff2bad9 0%, #e7c88782 24%, transparent 67%);
  mask-image: linear-gradient(180deg, transparent, #000 43% 46%, #0003 55%, #0008 68%, transparent 92%);
}
[data-impact="player"] {
  inset: 70% 47% 15% 37%;
  background: radial-gradient(ellipse, #d6e6cb96, #acd1bd31 36%, transparent 65%);
}
@media (max-width: 1099px) {
  [data-impact="player"] { inset: 52% 59% 32% 14%; }
}
@media (prefers-reduced-motion: no-preference) {
  [data-phase="strike"] .flow { animation: draw-light 240ms ease-out both; }
  .well-impact { animation: ground-impact 300ms ease-out both; }
  @keyframes draw-light { from { opacity: .45; } to { opacity: 1; } }
  @keyframes ground-impact {
    from { opacity: .55; }
    30% { opacity: 1; }
    to { opacity: .15; }
  }
}
</style>
