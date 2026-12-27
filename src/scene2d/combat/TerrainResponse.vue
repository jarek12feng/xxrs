<script setup lang="ts">
export type Terrain = "shallows" | "ink" | "well" | "tide" | "echo" | "seal" | "thunder" | "dust" | "snow" | "bronze" | "sword" | "mirror";
defineProps<{ surface: Terrain; struck: boolean }>();
</script>

<template>
  <div class="terrain-response" :data-surface="surface" :data-struck="struck" aria-hidden="true">
    <i v-for="n in 3" :key="n" />
  </div>
</template>

<style scoped>
/* Local to the opponent, including recoil. The command beat owns the lifetime. */
.terrain-response {
  position: absolute;
  pointer-events: none;
  width: 105%;
  height: 12%;
  bottom: -3%;
  left: -2.5%;
  color: #d1fff9;
  filter: drop-shadow(0 0 3px #086e86);
  --motion: spread;
  --reach: 1.2;
}
[data-struck="true"] { --reach: 1.65; }
i {
  position: absolute;
  inset: 0;
  border: 2px solid;
  border-radius: 50%;
  opacity: .85;
}
i:nth-child(2) { inset: 12%; --delay: .12; opacity: .62; }
i:last-child { inset: 22%; --delay: .23; opacity: .42; }
[data-surface="ink"] { color: #8fc5c8; filter: drop-shadow(1px 3px 1px #010912); }
[data-surface="ink"] i { border-top: 5px solid #0a1d27; }
[data-surface="well"] { color: #b8d9f8; bottom: -1%; }
[data-surface="tide"] { rotate: -7deg; height: 18%; }
[data-surface="tide"] i { border-width: 1px 0 5px; }
/* The mirror hall transmits pressure through the air. Its floor stays still. */
[data-surface="echo"] {
  left: 25%;
  bottom: 21%;
  height: 30%;
  width: 42%;
  color: #f5d597;
  filter: drop-shadow(0 0 4px #dc9945);
  --motion: resonate;
}
[data-surface="seal"], [data-surface="bronze"] {
  color: #ec9956;
  filter: drop-shadow(0 0 3px #9e3d24);
  height: 16%;
}
[data-surface="seal"] { color: #e46348; }
[data-surface="seal"] i, [data-surface="bronze"] i {
  border-radius: 0;
  transform: skewX(-34deg);
  border-style: double;
  border-width: 3px;
}
[data-surface="dust"], [data-surface="snow"] {
  --motion: scatter;
  height: 20%;
  color: #ffdea1;
  filter: drop-shadow(1px 2px 2px #472b20);
}
[data-surface="snow"] { color: white; filter: drop-shadow(0 1px 2px #549aca); }
[data-surface="dust"] i, [data-surface="snow"] i {
  border: none;
  background: radial-gradient(ellipse at center, currentColor 7%, transparent 32%) 0 0 / 11% 28%;
  mask-image: linear-gradient(transparent,black);
  rotate: -9deg;
}
[data-surface="dust"] i:nth-child(2), [data-surface="snow"] i:nth-child(2) { rotate: 12deg; }
[data-surface="sword"], [data-surface="thunder"], [data-surface="mirror"] {
  height: 30%;
  bottom: 16%;
  --motion: split;
  color: #fff1c2;
  filter: drop-shadow(0 0 4px #feac42);
}
[data-surface="thunder"], [data-surface="mirror"] { color: #e3efff; filter: drop-shadow(0 0 4px #a8adff); }
[data-surface="sword"] i, [data-surface="thunder"] i, [data-surface="mirror"] i {
  border: none;
  background: currentColor;
  clip-path: polygon(0 77%, 57% 38%, 100% 20%, 59% 42%);
}
[data-surface="thunder"] i { clip-path: polygon(0 100%, 51% 39%, 46% 53%, 100% 0, 42% 62%, 46% 48%); }
[data-surface="mirror"] i { clip-path: polygon(4% 67%, 41% 54%, 96% 48%, 42% 59%); }
[data-surface="sword"] i:nth-child(2), [data-surface="thunder"] i:nth-child(2) { rotate: 42deg; }
@media (prefers-reduced-motion: no-preference) {
  i {
    animation: var(--motion) calc(var(--beat-time) * .76) ease-out both;
    animation-delay: calc(var(--beat-time) * var(--delay, 0));
  }
}
@keyframes spread { from { scale: .32; } to { scale: var(--reach); opacity: 0; } }
@keyframes resonate { from { scale: .4; } to { translate: -170% 0; scale: var(--reach); opacity: 0; } }
@keyframes scatter { from { scale: .4 .18; translate: 0 30%; } to { scale: var(--reach); translate: 0 -50%; opacity: 0; } }
@keyframes split { from { scale: .16; } to { scale: var(--reach); translate: -18% -30%; opacity: 0; } }
</style>
