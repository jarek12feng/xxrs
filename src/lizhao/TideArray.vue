<script setup lang="ts">
import type { Move } from "../combat";

defineProps<{ tide: Move; opening: boolean; cast: string; hit: boolean }>();
</script>

<template>
  <figure
    class="tide-array"
    :data-tide="tide"
    :data-opening="opening"
    :data-cast="cast || undefined"
    :data-impact="hit || undefined"
  >
    <div class="tide-array__projection" aria-hidden="true">
      <span class="tide-array__wash"></span>
      <span class="tide-array__wake"></span>
      <span class="tide-array__pillar"></span>
      <span class="tide-array__flare" v-if="hit"></span>
    </div>
    <figcaption>分潮阵眼</figcaption>
  </figure>
</template>

<style scoped>
.tide-array {
  --tide-light: #9ef4e7;
  --tide-hot: #edfff7;
  --wake-length: 29%;
  --wake-depth: 14%;
  --wake-opacity: .76;
  position: absolute;
  inset: 0;
  margin: 0;
}
.tide-array[data-tide="guard"] {
  --tide-light: #b8d77f;
  --tide-hot: #f2fbba;
  --wake-length: 40%;
  --wake-depth: 19%;
  --wake-opacity: .95;
}
.tide-array[data-opening="true"] .tide-array__pillar {
  --stone-light: #ffd88a;
  --stone-hot: #fff5c9;
}

/* Match the centered cover crop of outer-sea/ruins.webp (1600 × 900). */
.tide-array__projection,
.tide-array figcaption {
  --frame-width: max(100cqw, 177.78cqh);
  --frame-height: max(100cqh, 56.25cqw);
}
.tide-array__projection {
  position: absolute;
  left: 50%;
  top: 50%;
  width: var(--frame-width);
  height: var(--frame-height);
  transform: translate(-50%, -50%);
}
.tide-array__wash,
.tide-array__wake,
.tide-array__pillar,
.tide-array__flare {
  position: absolute;
  display: block;
  mix-blend-mode: screen;
}
.tide-array__wash {
  left: 60%;
  top: 46%;
  width: 16%;
  height: 24%;
  opacity: .6;
  background:
    radial-gradient(ellipse at 20% 24%, color-mix(in srgb, var(--tide-light) 55%, transparent), transparent 26%),
    radial-gradient(ellipse at 35% 67%, color-mix(in srgb, var(--tide-light) 44%, transparent), transparent 39%),
    radial-gradient(ellipse at 67% 69%, color-mix(in srgb, var(--tide-light) 39%, transparent), transparent 26%);
}
.tide-array__wake {
  left: 64%;
  top: 52%;
  width: var(--wake-length);
  height: var(--wake-depth);
  transform: rotate(7deg);
  transform-origin: left center;
  opacity: var(--wake-opacity);
  background:
    radial-gradient(ellipse 14% 5% at 16% 32%, var(--tide-light) 15%, transparent),
    radial-gradient(ellipse 7% 3% at 32% 32%, var(--tide-hot) 6%, transparent),
    radial-gradient(ellipse 17% 4% at 35% 42%, var(--tide-light) 15%, transparent),
    radial-gradient(ellipse 7% 3% at 49% 50%, var(--tide-hot) 9%, transparent),
    radial-gradient(ellipse 13% 5% at 71% 49%, var(--tide-light) 11%, transparent),
    radial-gradient(ellipse 21% 6% at 49% 63%, var(--tide-light) 5%, transparent),
    radial-gradient(ellipse 48% 20% at 42% 48%, color-mix(in srgb, var(--tide-light) 42%, transparent), transparent);
}
.tide-array[data-tide="strike"] .tide-array__wake {
  opacity: .32;
  scale: .78 .75;
  transform-origin: left center;
}
.tide-array__pillar {
  --stone-light: var(--tide-light);
  --stone-hot: var(--tide-hot);
  left: 60.6%;
  top: 45.6%;
  width: 5.3%;
  height: 14%;
  background:
    radial-gradient(ellipse 77% 40% at 52% 18%, color-mix(in srgb, var(--stone-light) 58%, transparent), transparent),
    radial-gradient(ellipse 45% 62% at 78% 53%, color-mix(in srgb, var(--stone-light) 49%, transparent), transparent);
  clip-path: polygon(3% 9%, 42% 4%, 84% 9%, 99% 22%, 96% 32%, 83% 33%, 92% 62%, 87% 79%, 64% 84%, 58% 100%, 11% 88%, 14% 56%, 0 37%);
  mask-image: radial-gradient(ellipse 75% 61% at 52% 40%, black 33%, transparent);
}
.tide-array__pillar::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, var(--stone-hot) 19%, var(--stone-light) 32%, transparent 81%);
  opacity: .72;
  clip-path: polygon(7% 20%, 26% 22%, 41% 16%, 55% 22%, 70% 18%, 93% 22%, 91% 24%, 69% 21%, 55% 24%, 42% 19%, 28% 24%, 11% 22%, 14% 36%, 28% 41%, 27% 50%, 39% 54%, 38% 65%, 54% 72%, 53% 82%, 57% 91%, 50% 83%, 51% 73%, 35% 66%, 36% 56%, 24% 52%, 25% 43%, 11% 38%);
}
.tide-array[data-cast="discern"] .tide-array__wash {
  --tide-light: #e5f7ed;
  opacity: .9;
}
.tide-array[data-cast="guard"] .tide-array__wake {
  opacity: .48;
}
.tide-array__flare {
  left: 59%;
  top: 43%;
  width: 24%;
  height: 23%;
  background:
    radial-gradient(ellipse 28% 53% at 16% 36%, color-mix(in srgb, var(--tide-hot) 84%, transparent), transparent),
    radial-gradient(ellipse 47% 12% at 36% 77%, color-mix(in srgb, var(--tide-light) 63%, transparent), transparent);
  opacity: .7;
}
.tide-array[data-cast="strike"] .tide-array__flare {
  --tide-light: #eec781;
  --tide-hot: #fff0b9;
  background:
    radial-gradient(ellipse 21% 37% at 17% 24%, var(--tide-hot), transparent),
    radial-gradient(ellipse 29% 5% at 38% 52%, color-mix(in srgb, var(--tide-hot) 58%, transparent), transparent),
    radial-gradient(ellipse 42% 21% at 37% 57%, color-mix(in srgb, var(--tide-light) 56%, transparent), transparent);
}
.tide-array figcaption {
  anchor-name: --foe;
  position: absolute;
  left: calc(50% + var(--frame-width) * .135);
  top: calc(50% + var(--frame-height) * .073);
  transform: translateX(-50%);
  padding: 3px 12px;
  border-bottom: 1px solid #c6b38290;
  background: linear-gradient(90deg, #132c2466, #132c24f5 17% 83%, #132c2466);
  color: #fcf0d0;
  font-size: 13px;
  white-space: nowrap;
  text-shadow: 0 1px 3px #000;
}
@media (prefers-reduced-motion: no-preference) {
  .tide-array__flare { animation: tide-array-impact 300ms ease-out both; }
  @keyframes tide-array-impact {
    from { opacity: .95; }
    to { opacity: .22; }
  }
}
</style>
