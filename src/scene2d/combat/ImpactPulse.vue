<script setup lang="ts">
defineProps<{ kind: "hit" | "hurt" | "ward" | "read" | "finish" }>();
</script>

<template>
  <i :data-impact="kind" aria-hidden="true">
    <i v-for="angle in (kind === 'finish' ? 12 : 6)" :key="angle"
       :style="{ rotate: (angle * (kind === 'finish' ? 30 : 60) - 19) + 'deg' }" />
  </i>
</template>

<style scoped>
[data-impact] {
  position: absolute;
  left: var(--array-slot-x, 45%);
  top: 46%;
  width: min(49%, 128px);
  aspect-ratio: 1;
  translate: -50% -50%;
  color: #ffe1a1;
  pointer-events: none;
}
[data-impact]::before {
  content: "";
  position: absolute;
  inset: 0;
  border: 2px solid currentColor;
  border-radius: 50%;
  border-block-color: transparent;
  box-shadow: inset 0 0 14px color-mix(in srgb, currentColor 42%, transparent);
}
[data-impact] i {
  position: absolute;
  inset: 0;
}
[data-impact] i::before {
  content: "";
  position: absolute;
  left: 50%;
  width: 3%;
  height: 31%;
  background: linear-gradient(transparent, currentColor 65%, #fffce9);
  clip-path: polygon(50% 0, 100% 78%, 50% 100%, 0 80%);
}
[data-impact] i:nth-child(even)::before { height: 19%; }
[data-impact="hurt"] { left: 59%; color: #ff9c7a; width: 34%; }
[data-impact="ward"] { left: 69%; color: #b0efff; scale: .54 1.25; }
[data-impact="ward"]::before { border-color: transparent currentColor transparent transparent; border-width: 4px; }
[data-impact="read"] { color: #98ffe3; }
[data-impact="read"]::before { border: 3px double currentColor; border-radius: 12%; rotate: 45deg; }
[data-impact="finish"] { width: min(75%, 186px); color: #ffdf84; }
[data-impact="finish"]::before { border: 4px double currentColor; }
@media (prefers-reduced-motion: no-preference) {
  [data-impact]::before { animation: ripple var(--impact-time) cubic-bezier(.12,.68,.22,1) both; }
  [data-impact] i::before { animation: scatter var(--impact-time) ease-out both; }
  @keyframes ripple {
    from { transform: scale(.16); }
    36% { opacity: .85; }
    to { transform: scale(1.24); opacity: 0; }
  }
  @keyframes scatter {
    from { transform: translateY(125%) scaleY(.35); }
    35% { opacity: 1; }
    to { transform: translateY(-100%) scaleY(.18); opacity: 0; }
  }
}
</style>
