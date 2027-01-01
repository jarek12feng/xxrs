<script setup lang="ts">
import BraidedRope from "../presentation/BraidedRope.vue";
defineProps<{ label: string; selected: boolean; disabled: boolean; searched: boolean; glowing?: boolean }>();
const emit = defineEmits<{ inspect: [] }>();
</script>

<template>
  <button
    type="button"
    class="ferry-basket"
    data-object="basket"
    :aria-pressed="selected"
    :disabled="disabled"
    @click="emit('inspect')"
  >
    <img src="/art/initiation/ferry-drift-basket.webp" width="288" height="258" draggable="false" alt="" />
    <svg v-if="searched" class="basket-cord" viewBox="0 0 288 258" aria-hidden="true">
      <BraidedRope tone="red" :width="10" d="M67 84Q94 92 132 73C195 42 205 72 147 75S71 62 139 71Q167 82 184 97"/>
      <BraidedRope tone="red" :width="9" d="M139 63L132 81Q135 88 140 82L148 66"/>
    </svg>
    <span v-if="glowing" class="basket-glint" aria-hidden="true"></span>
    <span class="basket-label">{{ label }}</span>
  </button>
</template>

<style scoped>
.ferry-basket {
  position: absolute;
  display: block;
  width: clamp(55px, 6.2vw, 108px);
  min-height: 44px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  transform: translate(-50%, -100%);
}
.ferry-basket:disabled { opacity: 1; }
.ferry-basket img {
  display: block;
  width: 100%;
  height: auto;
  filter: drop-shadow(0 4px 3px #17221bd9);
}
.ferry-basket:is(:hover, :focus-visible) img {
  filter: brightness(1.1) drop-shadow(0 4px 3px #17221bd9);
}
.basket-cord {
  position: absolute;
  inset: 0;
  width: 100%;
  filter: drop-shadow(0 1px 1px #201a16b0);
  pointer-events: none;
}
.basket-label {
  position: absolute;
  top: 100%;
  left: 50%;
  padding: 2px 8px;
  border-bottom: 1px solid #bca16b;
  background: #142b24e8;
  font-size: 12px;
  white-space: nowrap;
  transform: translateX(-50%);
}
.ferry-basket[aria-pressed="true"] .basket-label { opacity: 0; }
.basket-glint {
  position:absolute; top:18%; left:27%; width:46%; height:12%;
  border-radius:50%; transform:rotate(7deg); pointer-events:none;
  background:#c1fff1; box-shadow:0 0 9px 4px #81ffea,0 0 24px 11px #40bbacb0;
  animation: glint 1.5s ease-out both;
}
@keyframes glint { from,to { opacity:0 } 24% { opacity:.94 } 60% { opacity:.48 } }
@media(prefers-reduced-motion:reduce) { .basket-glint { animation:none } }
</style>
