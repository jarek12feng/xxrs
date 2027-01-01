<script setup lang="ts">
import BraidedRope from "../presentation/BraidedRope.vue";

defineProps<{ broken: boolean; calm: boolean; basket: boolean; hero: string; locked: boolean }>();
defineEmits<{ take: [action: string] }>();
</script>
<template>
  <div class="crossing" :class="{ broken, calm }">
    <img v-if="calm" hidden src="/art/initiation/herb-ferry-arrival.webp" alt="" />
    <div v-if="!calm" class="rivals" aria-hidden="true">
      <img src="/art/cloud-prologue/river-rivals.webp" alt="" />
      <img class="herb" src="/art/items/herbs.webp" alt="" />
    </div>
    <svg v-if="broken" class="cut" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
      <path d="M193 326 Q124 591 298 845 Q157 582 193 326" fill="#fff9ce" />
    </svg>
    <div class="deck">
      <img class="hull" src="/art/cloud-prologue/boat.webp" alt="" />
      <svg class="mooring" viewBox="0 0 1000 210" preserveAspectRatio="none" aria-hidden="true">
        <!-- Ring through the first iron strap beside the cabin. -->
        <g fill="none" stroke-linecap="round">
          <ellipse cx="390" cy="39" rx="10" ry="9" stroke="#201812" stroke-width="6"/>
          <ellipse cx="390" cy="39" rx="10" ry="9" stroke="#866446" stroke-width="3"/>
          <path d="M381 36Q391 24 399 36M398 43L395 46M390 27V34" stroke="#ecc793" stroke-width="2"/>
        </g>
        <BraidedRope v-if="!broken && !calm" d="M-12 125Q189 101 381 43" :width="9" />
        <BraidedRope v-else class="loose" d="M381 43C342 54 372 116 320 126" :width="9" fray="end" />
        <image href="/art/oath-cinema/cord.webp" x="356" y="27" width="41" height="41"
          transform="rotate(-23 376 47)" style="filter:brightness(.75)" />
      </svg>
      <img class="child" :src="hero" alt="" />
      <img v-if="calm" class="sailor" src="/art/foundation-journey/frontier-boatman.webp" alt="" />
      <button
        v-else
        class="sailor"
        :disabled="locked"
        :aria-label="broken ? '拉住滑倒的船工' : '顺着船工的目光看去'"
        @click="$emit('take', broken ? 'boat' : 'look')"
      >
        <img src="/art/foundation-journey/frontier-boatman.webp" alt="" />
        <span v-if="broken">拉人</span>
      </button>
      <button
        class="load"
        :disabled="locked"
        :aria-label="calm ? '带药包上岸' : broken ? '截住滚落的药篓' : '循药船的动静望向江心'"
        @click="$emit('take', calm ? 'ashore' : broken ? 'basket' : 'look')"
      >
        <img v-if="calm && !basket" src="/art/initiation/ferry-herb-pouch.webp" alt="" />
        <img v-else src="/art/initiation/ferry-drift-basket.webp" alt="" />
        <span v-if="broken">护篓</span>
      </button>
    </div>
    <svg v-if="broken" class="bank" viewBox="0 0 1000 210" preserveAspectRatio="none" aria-hidden="true">
      <BraidedRope d="M-12 125Q112 96 212 113" :width="9" fray="end" />
    </svg>
    <img v-if="broken" class="crest" src="/art/combat/tidal-crest.webp" alt="" />
  </div>
</template>
<style scoped>
.crossing,
.deck,
.hull,
.rivals,
.sailor,
.child,
.crossing button,
svg,
.crest {
  position: absolute;
  pointer-events: none;
}
.crossing,
.deck {
  inset: 0;
}
.crossing::before {
  content: "";
  position: absolute;
  inset: 75% -8% 0 0;
  background: url(/art/cloud-prologue/river.webp) center bottom / 100% 400%;
  filter: saturate(.5) brightness(.63);
  mask-image: linear-gradient(to top, black 60%, transparent), linear-gradient(to left, transparent, black 26%);
  mask-composite: intersect;
}
.rivals {
  top: 26%;
  left: 2%;
  width: 35%;
  height: 22%;
  overflow: hidden;
  filter: drop-shadow(0 3px 4px #00151d);
}
.rivals img:first-child {
  width: 100%;
  height: 155%;
  clip-path: inset(0 0 57% 0);
}
.rivals .herb {
  position: absolute;
  left: 44%;
  top: 21%;
  width: 12%;
  filter: drop-shadow(0 0 8px #ffdf94);
}
.broken .rivals {
  transform: scale(1.06);
}
svg.cut {
  z-index: 1;
  height: 100%;
  opacity: 0;
  filter: drop-shadow(0 0 8px #c1fffc);
}
.hull {
  left: -6%;
  width: 105%;
  height: 36%;
  bottom: 14%;
  filter: drop-shadow(0 10px 9px #050e10);
}
.child,
.calm .sailor,
.crossing button {
  bottom: 26%;
  height: 37%;
  width: 18%;
  left: 33%;
  object-fit: contain;
  object-position: center bottom;
  filter: drop-shadow(1px 5px 3px #031817ba);
}
.crossing button {
  background: none !important;
  pointer-events: auto;
  border: none;
  padding: 0;
}
.crossing .deck button:disabled {
  border: 0;
  opacity: 1;
}
.crossing .sailor {
  left: 54%;
  height: 43%;
}
.crossing .load {
  left: 77%;
  height: 16%;
  width: 12%;
}
button img {
  object-fit: contain;
  object-position: center bottom;
  width: 100%;
  height: 100%;
  transform-origin: center bottom;
}
.sailor img,
.calm .sailor {
  transform: scaleX(-1);
}
.calm .load {
  left: 47%;
  height: 13%;
}
span {
  position: absolute;
  bottom: -1em;
  left: 50%;
  transform: translateX(-50%);
  background: #0a2728ee;
  color: #ffe09a;
  padding: 0.1em 0.6em;
  white-space: nowrap;
  border: 1px solid #d8ae61;
}
svg {
  bottom: 0;
  width: 100%;
  height: 30%;
}
.mooring, .bank {
  filter: saturate(.8) brightness(.88) drop-shadow(1px 3px 2px #0f0906d9);
}
.crest {
  right: 0;
  bottom: -6%;
  width: 63%;
  height: 29%;
  filter: saturate(.6) brightness(.82);
  mask-image: linear-gradient(to top, transparent 12%, black 50%);
}
.crossing button {
  font: inherit;
  cursor: pointer;
}
.crossing button:hover,
.crossing button:focus-visible {
  filter: drop-shadow(0 0 9px #ffdc87);
  outline: 1px solid #ffecab;
}
.broken .deck {
  transform: rotate(3deg);
}
.deck {
  pointer-events: none;
}
.broken .deck button {
  z-index: 1;
}
.broken .child {
  transform: rotate(10deg);
  transform-origin: bottom;
}
.broken .sailor img {
  transform: rotate(17deg) scaleX(-1);
}
.broken .load {
  left: 82%;
  bottom: 25%;
}
.broken .load img {
  transform: rotate(30deg);
}
@media (max-width: 850px) {
  .crossing {
    bottom: 11%;
  }
  .crossing::before {
    bottom: -13%;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .cut {
    animation: sever .49s ease-out;
  }
  .rivals {
    transition: transform .25s ease-out;
  }
  .broken .deck {
    animation: pitch 0.75s ease-out;
  }
  .broken .load {
    animation: slide 0.8s ease-out;
  }
  .crest {
    animation: flood 1.6s ease-in-out infinite alternate;
  }
  .broken .loose {
    transform-origin: 381px 43px;
    animation: recoil .85s .1s ease-out backwards;
  }
  .bank {
    transform-origin: left 60%;
    animation: slack .5s .1s ease-out backwards;
  }
}
@keyframes recoil {
  from { transform: rotate(45deg); }
  46% { transform: rotate(-26deg); }
  75% { transform: rotate(9deg); }
}
@keyframes slack {
  from { transform: rotate(-12deg) scaleX(1.16); }
  55% { transform: rotate(4deg); }
}
@keyframes sever {
  0% { opacity: 1; clip-path: inset(0 0 62% 0); }
  30% { opacity: 1; clip-path: inset(0); }
  100% { opacity: 0; clip-path: inset(78% 0 0); }
}
@keyframes pitch {
  0% {
    transform: rotate(0);
  }
  35% {
    transform: rotate(5deg) translateY(2%);
  }
}
@keyframes slide {
  from {
    transform: translateX(-65%) rotate(-36deg);
  }
}
@keyframes flood {
  to {
    transform: translateY(8%);
    opacity: 0.8;
  }
}
</style>
