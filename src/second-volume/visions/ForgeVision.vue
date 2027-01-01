<script setup lang="ts">
import { computed, useId } from "vue";
import type { State } from "../../world";
import { itemArt } from "../../presentation/art";

const prefix = useId();
const refId = (name: string) => "#" + prefix + "-" + name;
const paint = (name: string) => "url(" + refId(name) + ")";
const props = defineProps<{ name: string; game: State; turn: number; phase: string; remaining: number }>();
const vessel = computed(() => itemArt(props.game.estate?.history?.vessel || ""));
const cool = computed(() => ["地肺阴火", "器中劫雷", "遗府镇门阵"].includes(props.name));
const tension = computed(() => props.phase === "lead" || props.phase === "wave");
const lamps = [
  [80, 320],
  [131, 360],
  [193, 390],
  [327, 390],
  [389, 360],
  [440, 320],
  [260, 419],
];
const ropes = [
  "M395 421C525 249 207 333 282 172S122 86 64 154",
  "M274 423C124 340 430 299 383 166S171 286 84 220",
  "M159 420C193 356 409 411 331 268S144 368 41 295",
];
</script>

<template>
  <svg
    width="100%"
    height="100%"
    viewBox="0 0 520 480"
    aria-hidden="true"
    class="forge-vision"
    :class="{ cool, charged: tension, hit: phase === 'impact', broken: remaining < .25 }"
  >
    <defs>
      <linearGradient :id="prefix + '-bronze'">
        <stop stop-color="#352321" />
        <stop offset=".18" stop-color="#a66b36" />
        <stop offset=".36" stop-color="#fff1a6" />
        <stop offset=".57" stop-color="#b5783a" />
        <stop offset=".72" stop-color="#735239" />
        <stop offset="1" stop-color="#292529" />
      </linearGradient>
      <linearGradient :id="prefix + '-jade'" x2=".3" y2="1">
        <stop stop-color="#769381" />
        <stop offset=".27" stop-color="#314548" />
        <stop offset=".7" stop-color="#142829" />
        <stop offset="1" stop-color="#47635e" />
      </linearGradient>
      <radialGradient :id="prefix + '-shade'">
        <stop stop-color="#080918" />
        <stop offset="1" stop-color="#060912" stop-opacity="0" />
      </radialGradient>
      <radialGradient :id="prefix + '-light'">
        <stop stop-color="var(--gold)" />
        <stop offset=".48" stop-color="var(--hot)" stop-opacity=".63" />
        <stop offset="1" stop-color="var(--hot)" stop-opacity="0" />
      </radialGradient>
      <image :id="prefix + '-wick'" href="/art/scene-signs/fire.webp" x="-48" y="-100" width="96" height="107"/>
      <image :id="prefix + '-pin'" href="/art/scene-signs/needle.webp" x="-23" y="-224" width="46" height="163" preserveAspectRatio="none"/>
      <g :id="prefix + '-lamp'">
        <ellipse rx="35" ry="11" :fill="paint('shade')" />
        <path
          d="M-22 0L-9-10V-22L-28-40Q0-33 28-40L9-22V-10L22 0Q0 5-22 0Z"
          :fill="paint('bronze')"
          stroke="#edbd74"
        />
        <path d="M-16-30Q0-24 16-30L10-21H-10Z" :fill="paint('jade')" stroke="#ffe291" />
        <use :href="refId('wick')" transform="translate(0 -37) scale(.69)" class="tongue" />
      </g>
    </defs>
    <ellipse cx="260" cy="417" rx="225" ry="37" :fill="paint('shade')" />
    <ellipse cx="260" cy="417" rx="181" ry="20" :fill="paint('light')" :opacity="0.25 + 0.45 * remaining" />
    <g v-if="name === '七针残阵'" transform="translate(260 223)">
      <ellipse rx="128" ry="133" :fill="paint('light')" />
      <g class="lift">
        <g v-for="i in 7" :key="i" :transform="'rotate(' + ((i - 1) * 360) / 7 + ')'">
          <use :href="refId('pin')" :y="tension ? 12 : 0" />
        </g>
        <image x="-74" y="-74" width="148" height="148" href="/art/items/spirit-stone.webp" />
      </g>
    </g>
    <g v-else-if="name === '遗府镇门阵'">
      <ellipse cx="260" cy="234" rx="217" ry="215" :fill="paint('light')" />
      <image v-for="side in [1,-1]" :key="side" href="/art/scene-signs/door.webp"
             :transform="'translate(260 0) scale('+side+' 1)'" x="-83" y="197"
             :width="77-(1-remaining)*23" height="210" preserveAspectRatio="none"/>
      <image href="/art/scene-signs/gate.webp" x="11" y="18" width="498" height="401"/>
    </g>
    <g v-else-if="name === '炉中器影'">
      <use
        v-for="i in 5"
        :key="i"
        :href="refId('wick')"
        :transform="'translate(' + (86 + i * 58) + ' 389) scale(.99 ' + (2 + (i % 3) * 0.55) + ')'"
        class="tongue"
      />
      <image href="/art/golden-core/herbal-furnace-v1.webp" x="109" y="191" width="302" height="248" />
      <ellipse cx="260" cy="146" rx="148" ry="145" :fill="paint('light')" />
      <g class="lift">
        <image :href="vessel" x="135" y="6" width="250" height="230" />
      </g>
    </g>
    <g v-else-if="name === '地肺阴火'">
      <image class="tongue" href="/art/scene-signs/coldfire.webp" x="71" y="23" width="378" height="409"/>
    </g>
    <g v-else-if="name === '器中劫雷'">
      <image href="/art/qi-progression/condensed-essence.webp" x="115" y="165" width="283" height="264"/>
      <ellipse cx="243" cy="288" rx="140" ry="103" :fill="paint('light')"/>
      <g class="flash" :transform="turn % 2 ? '' : 'translate(506 0) scale(-1 1)'">
        <image href="/art/nascent-tribulation/lightning-strike-v1.webp" x="5" y="-85" width="500" height="446" preserveAspectRatio="none"/>
      </g>
    </g>
    <g v-else-if="name === '七火阵'">
      <g
        v-for="(path, i) in ropes"
        stroke-linecap="round"
        :key="i"
        :opacity="i !== 1 && game.high?.marks.includes('fordShared') ? 0.24 : 1"
      >
        <path :d="path" fill="none" stroke="#ff7618" stroke-width="25" opacity=".72" style="filter:blur(9px)"/>
        <path :d="path" fill="none" stroke="#ffcc62" stroke-width="8" class="tongue" style="filter:blur(3px)"/>
        <use :href="refId('wick')" :x="[395, 274, 159][i]" y="421" class="tongue" />
        <use :href="refId('wick')" :x="[64, 383, 46][i]" :y="[154, 166, 298][i]" class="tongue" />
      </g>
      <use :href="refId('wick')" transform="translate(99 226) rotate(-56) scale(1.2 .88)" class="tongue" />
    </g>
    <g v-else-if="name === '母印七火'">
      <ellipse cx="260" cy="168" rx="199" ry="156" :fill="paint('light')" />
      <g v-for="([x, y], i) in lamps" :key="i">
        <use :href="refId('lamp')" :x="x" :y="y" />
      </g>
      <image class="lift" href="/art/realm-actions/seal.webp" x="122" y="9" width="276" height="256" />
    </g>
    <g class="cinders" fill="var(--gold)">
      <path
        v-for="i in 24"
        :key="i"
        d="M0-7L1 0L4 1L0 2L-1 6L-2 2L-4 1L-1 0Z"
        :transform="
          'translate(' +
          (61 + ((i * 137) % 386)) +
          ' ' +
          (71 + ((i * 47) % 329)) +
          ') scale(' +
          ((i % 3) * 0.32 + 0.36) +
          ')'
        "
      />
    </g>
  </svg>
</template>

<style scoped>
.forge-vision {
  --hot: #ff4812;
  --gold: #ffda70;
  pointer-events: none;
  transition: filter 0.22s;
}
.forge-vision.cool {
  --hot: #107cd9;
  --gold: #9efff3;
}
.forge-vision.charged {
  filter: brightness(1.24) drop-shadow(0 0 6px var(--hot));
}
.forge-vision.hit {
  filter: brightness(1.6);
}
.forge-vision.broken {
  filter: saturate(0.5);
}
@media (prefers-reduced-motion: no-preference) {
  .lift {
    animation: fv-float 3.2s ease-in-out infinite alternate;
  }
  .tongue {
    animation: fv-flicker 1.1s ease-in-out infinite alternate;
  }
  .tongue:nth-child(even) {
    animation-delay: -0.8s;
  }
  .flash {
    animation: fv-flicker 0.63s ease-in-out infinite alternate;
  }
  .cinders {
    animation: fv-rise 3.3s linear infinite;
  }
  @keyframes fv-float {
    to {
      transform: translateY(-9px);
    }
  }
  @keyframes fv-flicker {
    from {
      opacity: 0.74;
    }
    to {
      opacity: 1;
    }
  }
  @keyframes fv-rise {
    0% {
      transform: translateY(32px);
      opacity: 0;
    }
    45% {
      opacity: 1;
    }
    100% {
      transform: translateY(-44px);
      opacity: 0;
    }
  }
}
</style>
