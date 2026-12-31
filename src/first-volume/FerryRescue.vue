<script setup lang="ts">
defineProps<{ broken: boolean; hero: string; locked: boolean }>();
defineEmits<{ take: [action: string] }>();
</script>
<template>
  <div class="crossing" :class="{ broken }">
    <div class="deck">
      <img class="hull" src="/art/cloud-prologue/boat.webp" alt="" />
      <img class="child" :src="hero" alt="" />
      <button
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
        :aria-label="broken ? '截住滚落的药篓' : '循药船的动静望向江心'"
        @click="$emit('take', broken ? 'basket' : 'look')"
      >
        <img src="/art/initiation/ferry-drift-basket.webp" alt="" />
        <span v-if="broken">护篓</span>
      </button>
    </div>
    <svg viewBox="0 0 1000 230" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="rush" x2="0" y2="1">
          <stop stop-color="#ccfff8" />
          <stop offset=".2" stop-color="#5099ae" stop-opacity=".75" />
          <stop offset="1" stop-color="#0d2f37" stop-opacity=".2" />
        </linearGradient>
      </defs>
      <path
        fill="url(#rush)"
        d="M0 131 Q105 119 280 134 T600 134 Q780 122 842 102 Q865 126 1000 77V230H0Z"
      />
      <g v-if="broken" fill="url(#rush)" class="crest">
        <path
          d="M1000 2Q932 70 864 65L892 72Q856 84 771 56L801 87L758 75Q796 107 820 108Q708 143 563 117Q616 141 648 142Q465 183 202 125Q148 152 0 107V230H1000Z"
        />
        <path
          fill="none"
          stroke="#daffff"
          stroke-linecap="round"
          stroke-width="4"
          stroke-dasharray="1 9 3 26"
          d="M960 47Q842 95 728 36 M912 55Q778 128 639 103 M462 135L35 102"
        />
      </g>
      <g fill="none" stroke="#c9a573" stroke-width="6">
        <path
          :d="
            broken
              ? 'M-8 208Q185 153 235 80L259 76M347 60Q384 96 486 46'
              : 'M-8 206Q274 130 486 48'
          "
        />
        <path
          v-if="broken"
          stroke-width="2"
          d="M242 80l17 -18m-19 19l28 1m101 1l-31 -9m14 -8l-8 -14"
        />
      </g>
    </svg>
  </div>
</template>
<style scoped>
.crossing,
.deck,
.hull,
.child,
.crossing button,
svg {
  position: absolute;
  pointer-events: none;
}
.crossing,
.deck {
  inset: 0;
}
.hull {
  left: -6%;
  width: 105%;
  height: 36%;
  bottom: 14%;
  filter: drop-shadow(0 10px 9px #050e10);
}
.child,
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
.sailor img {
  transform: scaleX(-1);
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
  mask-image: linear-gradient(to left, transparent, #000 9%);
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
@media (prefers-reduced-motion: no-preference) {
  .broken .deck {
    animation: pitch 0.75s ease-out;
  }
  .broken .load {
    animation: slide 0.8s ease-out;
  }
  .crest {
    animation: flood 1.6s ease-in-out infinite alternate;
  }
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
    transform: translateY(22%);
    opacity: 0.66;
  }
}
</style>
