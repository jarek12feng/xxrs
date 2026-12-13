<script setup lang="ts">
defineProps<{ kind: "hit" | "hurt" | "ward" | "read" | "finish" }>();
</script>

<template>
  <i :data-impact="kind" aria-hidden="true">
    <svg v-if="kind === 'finish'" class="finish-wake" viewBox="-100 -50 200 100">
      <path d="M-98 22Q-17 13 97-31Q36 3-98 22Z" />
      <path d="M-56 21Q-11 13 61-9Q18 9-56 21ZM-48 5Q-7-2 48-19L-6 0Z" />
    </svg>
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
[data-impact]::after {
  content:"";
  position:absolute;
  inset:0;
  background:radial-gradient(ellipse, #fffbe8 0 4%, currentColor 9%, transparent 54%);
  opacity:.68;
}
[data-impact="ward"]::after {
  background:radial-gradient(ellipse at right, #f4feff, currentColor 15%, transparent 62%);
  border-radius:50%;
}
.finish-wake {
  position:absolute;
  width:170%;
  left:-35%;
  top:7.5%;
  fill:#fff4c4;
  filter:drop-shadow(0 1px 4px #ffaf36);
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
  [data-impact]::after { animation: flare var(--impact-time) ease-out both; }
  .finish-wake { animation: shear var(--impact-time) ease-out both; }
  @keyframes flare {
    from { scale:.32; opacity:.94; }
    15% { scale:1; opacity:.85; }
    58%,to { scale:1.35; opacity:0; }
  }
  @keyframes shear {
    from { clip-path:inset(0 100% 0 0); }
    17%,28% { clip-path:inset(0); opacity:1; }
    76%,to { clip-path:inset(0 0 0 72%); opacity:0; }
  }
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
