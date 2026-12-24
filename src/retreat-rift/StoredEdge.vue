<script setup lang="ts">
import type { Plan } from "./tactics";
defineProps<{ plan: Plan | "sword"; low: boolean }>();
</script>

<template>
  <div
    class="cast-space edge"
    :data-plan="plan"
    :data-low="(low && plan === 'exposed') || undefined"
    aria-hidden="true"
  >
    <svg viewBox="-120 -120 240 240">
      <g v-if="plan === 'exposed'">
        <path d="M-98 43Q-34 129 76 47Q43 92 -2 92L57 96Q-78 134 -98 43" />
        <path
          d="M89 56Q119 -11 48 -73Q117 -31 89 56M-78 62Q-123 -32 -30 -91Q-99 -34 -78 62"
        />
        <path
          v-if="low"
          d="M-102 79Q-127 -4 -93 -65L-95 5L-78 -12L-76 41L-68 32L-64 85ZM65 82L79 6L95 34L87 -60Q132 12 89 82Z"
          fill-opacity=".55"
        />
      </g>
      <g v-else>
        <ellipse
          cx="0"
          cy="87"
          rx="102"
          ry="12"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        />
        <g
          v-for="angle in plan === 'sword' ? [-32] : plan === 'charged'
            ? [-52, -27, 5, 34, 58]
            : [-34, 34]"
          :key="angle"
          :transform="'rotate(' + angle + ')'"
        >
          <g transform="translate(0 -142) rotate(64)" class="sword">
            <path d="M-6 11L0-43L6 11L17 16L2 15L3 32L-3 32L-2 15L-17 16Z" />
            <path fill="#fffde9" d="M0 -43V14L-6 11ZM-13 16L0 10L12 15Z" />
          </g>
        </g>
      </g>
    </svg>
  </div>
</template>
<style scoped src="../scene2d/combat/cast-space.css"></style>
<style scoped>
.edge {
  color: #87ffe0;
}
[data-plan="sword"] {
  color: #c4e3ff;
}
[data-plan="charged"] {
  color: #ffda71;
}
[data-plan="exposed"] {
  color: #ff9c5a;
}
[data-low] {
  color: #ff4728;
}
svg {
  position: absolute;
  left: 0;
  top: 50%;
  translate: -50% -50%;
  height: 92%;
  overflow: visible;
  fill: currentColor;
  filter: drop-shadow(0 0 5px currentColor);
}
@media (prefers-reduced-motion: no-preference) {
  svg {
    animation: collect 0.4s ease-out both;
  }
  [data-low] svg {
    animation: flame 0.62s ease-in-out 3 alternate;
  }
  @keyframes collect {
    from {
      opacity: 0;
      scale: 0.7;
      rotate: -23deg;
    }
  }
  @keyframes flame {
    from {
      opacity: 0.54;
      scale: 0.91;
    }
    to {
      opacity: 1;
      scale: 1.02;
    }
  }
}
</style>
