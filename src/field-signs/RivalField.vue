<script setup lang="ts">
import type { Master } from "./masters";
import type { Move } from "../combat";
defineProps<{ foe: Master; move: Move; undertow?: boolean; triple?: boolean; practice?: boolean }>();
</script>

<template>
  <div
    class="rival-field"
    aria-hidden="true"
    :data-foe="foe"
    :data-move="move"
    :class="{ practice, undertow, triple }"
  >
    <template v-if="foe === 'qiu'">
      <div class="wheel">
        <div class="orbit">
          <i v-for="n in 7" :key="n" :style="{ '--n': n }" />
        </div>
      </div>
    </template>
    <template v-else-if="foe === 'gu'">
      <div class="wave"><i /><i /><i /></div>
      <div v-if="!undertow && move !== 'strike'" class="crest" />
    </template>
    <div v-else class="stamps">
      <div v-for="n in triple ? 3 : 1" :key="n">
        <i>山河<br />永镇</i>
      </div>
    </div>
  </div>
</template>
<style scoped>
.rival-field {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  overflow: hidden;
}
.wheel {
  position: absolute;
  width: 29%;
  left: 54%;
  top: 55%;
  aspect-ratio: 1;
  transform: translateY(-50%) scaleY(0.25);
}
[data-move="guard"] .wheel {
  left: 23%;
  top: 23%;
  width: 23%;
}
[data-move="discern"] .wheel {
  left: 32%;
  width: 34%;
}
.orbit,
.orbit::before,
.orbit::after {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid #fcde96;
  box-shadow:
    0 0 13px #ffb64c,
    inset 0 0 14px #ffbc5f;
}
.orbit::before,
.orbit::after {
  content: "";
  inset: 7%;
  border: 3px dashed #ffffc2;
  box-shadow: none;
}
.orbit::after {
  inset: 23%;
  border: 1px solid #ffffc2;
}
.orbit i {
  position: absolute;
  left: 47%;
  top: -3%;
  width: 6%;
  height: 6%;
  transform-origin: 50% 883%;
  transform: rotate(calc(var(--n) * 51.43deg));
  background: #fff5cd;
  border: 4px double #b8762b;
  box-shadow: 0 0 18px 6px #ffb94f;
}
[data-move="strike"] .orbit {
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 76%, 46% 50%, 0 24%);
}
[data-move="discern"] .orbit i:nth-child(3) {
  background: #1a7378;
  border-color: #cdffff;
  box-shadow: 0 0 24px 8px #1cefff;
}
.wave {
  position: absolute;
  left: 51%;
  top: 67%;
  width: 24%;
  height: 9%;
  transform: rotate(-7deg);
}
[data-move="guard"] .wave {
  transform: rotate(-20deg);
  height: 21%;
  top: 51%;
  left: 40%;
}
.undertow .wave {
  left: 12%;
  top: 55%;
  transform: rotate(18deg);
}
.wave i {
  position: absolute;
  inset: 0;
  border-radius: 49%;
  border-top: 3px solid #bffffe;
  box-shadow: inset 0 9px 10px -6px #87fbfa;
  filter: drop-shadow(0 0 5px #168993);
}
.wave i:nth-child(2) {
  inset: 22% -3% -20% 5%;
}
.wave i:nth-child(3) {
  inset: 52% 5% -36% -8%;
}
.crest {
  position: absolute;
  left: 61%;
  top: 50%;
  width: 7%;
  aspect-ratio: 1;
  border-radius: 50%;
  border: double 5px #fff1aa;
  box-shadow:
    0 0 14px #ffbd39,
    inset 0 0 11px #ffbd39;
}
.crest::before {
  content: "";
  position: absolute;
  inset: 14%;
  border: 2px dashed #fff6af;
  border-radius: 50%;
}
.stamps {
  position: absolute;
  left: 50%;
  top: 42%;
  height: 16%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%) rotate(8deg);
  container-type: size;
}
.practice .wheel {
  top: 67%;
}
.practice[data-move="guard"] .wheel {
  top: 32%;
}
.practice .stamps {
  left: 71%;
  top: 54%;
  height: 36%;
}
.stamps div {
  position: absolute;
  inset: 0;
}
.stamps i {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  text-align: center;
  background: #791e13ed;
  border: 6px double #ffd798;
  color: #ffdda1;
  box-shadow:
    0 0 25px #ef72266b,
    inset 0 0 16px #dfa95299;
  border-radius: 5%;
  font: bold 34cqh/1.12 serif;
  letter-spacing: 0.05em;
}
.triple .stamps div:nth-child(2) {
  transform: translate(-91%, 15%) rotate(-22deg) scale(0.75);
  opacity: 0.58;
}
.triple .stamps div:nth-child(3) {
  transform: translate(90%, -12%) rotate(20deg) scale(0.75);
  opacity: 0.58;
}
.triple[data-move="strike"] .stamps i {
  clip-path: polygon(
    0 0,
    51% 0,
    37% 44%,
    53% 41%,
    34% 100%,
    0 100%,
    0 0,
    100% 0,
    100% 100%,
    40% 100%,
    66% 31%,
    47% 38%,
    58% 0
  );
}
.triple[data-move="discern"] .stamps div:first-child {
  filter: drop-shadow(0 22px 4px #171206ac);
}
@media (prefers-reduced-motion: no-preference) {
  .orbit,
  .crest::before {
    animation: circle 12s linear infinite;
  }
  .crest::before {
    animation-direction: reverse;
    animation-duration: 6s;
  }
  .stamps i {
    animation: rise 1.8s ease-in-out infinite alternate;
  }
  .wave i {
    animation: swell 1.6s ease-in-out infinite alternate;
  }
  .wave i:nth-child(2) {
    animation-delay: -0.6s;
  }
  .wave i:nth-child(3) {
    animation-delay: -1.2s;
  }
}
@keyframes circle {
  to {
    transform: rotate(360deg);
  }
}
@keyframes rise {
  to {
    transform: translateY(-8%) rotate(-5deg);
  }
}
@keyframes swell {
  to {
    transform: translate(-8%, -16%) scaleY(1.35);
    opacity: 0.64;
  }
}
</style>
