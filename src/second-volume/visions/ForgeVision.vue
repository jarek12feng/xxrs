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
      <linearGradient :id="prefix + '-fire'" x2=".2" y2="1">
        <stop stop-color="var(--gold)" stop-opacity=".1" />
        <stop offset=".5" stop-color="var(--hot)" />
        <stop offset=".83" stop-color="var(--gold)" />
        <stop offset="1" stop-color="#fffde6" />
      </linearGradient>
      <g :id="prefix + '-wick'">
        <ellipse cy="-27" rx="52" ry="69" :fill="paint('light')" opacity=".8" />
        <path
          :fill="paint('fire')"
          stroke="var(--gold)"
          stroke-width=".8"
          d="M0 0C-34-4-32-39-23-45Q-24-31-14-30C-21-62 13-55 3-99C39-53-4-49 13-32Q23-36 26-56C37-23 23-1 0 0Z"
        />
        <path fill="#fffde7" d="M0 0Q-18-7-15-27Q-10-18-6-19Q-13-33 9-51C-4-23 25-19 0 0" />
      </g>
      <g :id="prefix + '-pin'" stroke="#f3cf80">
        <path d="M0-47L-6-169L-11-180L0-208L11-180L6-169Z" :fill="paint('bronze')" />
        <path d="M-10-181L0-192L10-181L0-168Z" fill="#254446" stroke-width="2" />
        <path d="M-7-159H7M-6-154H6M-6-149H6M-2-144L0-66" fill="none" stroke-width="2" />
        <circle cy="-181" r="4" fill="#ffd976" />
      </g>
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
      <g :id="prefix + '-door'" stroke="#bea26c" :fill="paint('jade')">
        <path d="M-100 146H0V380H-100Z" />
        <path
          d="M-89 157H-11V372H-89ZM-81 165H-19V364H-81ZM-91 250L-50 202L-9 250L-50 298Z"
          fill="none"
          stroke-width="3"
        />
        <path d="M-102 140H-148V381H-102Z" />
        <path d="M-142 157H-109V365H-142ZM-133 196H-118V327H-133Z" stroke-width="3" />
        <path d="M-169 140V128Q-113 127 0 75V151H-169Z" />
        <path d="M-187 96Q-167 118 0 56V86Q-148 146-187 96Z" stroke-width="3" />
        <path d="M-160 153H-97V166H-160ZM-155 364H-95V383H-155Z" :fill="paint('bronze')" />
        <circle cx="-50" cy="245" r="17" :fill="paint('bronze')" />
        <circle cx="-50" cy="265" r="16" stroke="#eabc79" stroke-width="5" fill="none" />
      </g>
    </defs>
    <ellipse cx="260" cy="417" rx="225" ry="37" :fill="paint('shade')" />
    <ellipse cx="260" cy="417" rx="181" ry="20" :fill="paint('light')" :opacity="0.25 + 0.45 * remaining" />
    <g v-if="name === '七针残阵'" transform="translate(260 223)">
      <ellipse rx="128" ry="133" :fill="paint('light')" />
      <g class="lift">
        <g v-for="i in 7" :key="i" :transform="'rotate(' + ((i - 1) * 360) / 7 + ')'">
          <path d="M0-181L79 163M0-181L142-113" stroke="#f44612" stroke-width="5" opacity=".65" />
          <path d="M0-181L79 163M0-181L142-113" stroke="#ffdd85" stroke-width="1.5" />
          <use :href="refId('pin')" :y="tension ? 12 : 0" />
        </g>
        <image x="-74" y="-74" width="148" height="148" href="/art/items/spirit-stone.webp" />
      </g>
    </g>
    <g v-else-if="name === '遗府镇门阵'">
      <ellipse cx="260" cy="234" rx="217" ry="215" :fill="paint('light')" />
      <g transform="translate(260 0)">
        <use
          v-for="d in [-1, 1]"
          :key="d"
          :href="refId('door')"
          :transform="'scale(' + d + ' 1) translate(' + (-2 - (1 - remaining) * 9) + ' 0)'"
        />
        <path d="M-170 381H170L200 422H-200Z" :fill="paint('jade')" stroke="#daba79" />
        <path d="M-180 394H180M-190 408H190" stroke="#819388" stroke-width="6" />
        <path d="M0 66L50 113L0 160L-50 113Z" :fill="paint('bronze')" stroke="#ffdd92" />
        <path d="M0 78L35 113L0 148L-35 113Z" :fill="paint('jade')" />
        <image href="/art/items/spirit-stone.webp" x="-27" y="85" width="54" height="54" />
      </g>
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
      <path d="M19 405L108 366L156 328H372L489 405L330 414L261 441L140 416Z" :fill="paint('shade')" />
      <path
        d="M24 408L132 384L91 369L194 356H350L463 399L343 388L273 412L300 425L233 438L263 419L216 397L106 412L147 399Z"
        fill="#113243"
        stroke="#80f8ed"
        stroke-width="3"
      />
      <g v-for="d in [-1, 1]" :key="d" :transform="'translate(260 0) scale(' + d + ' 1)'">
        <image href="/art/workshop/spirit-iron.webp" x="26" y="255" width="167" height="146" />
        <use :href="refId('wick')" transform="translate(55 385) rotate(22) scale(1.3 2.45)" class="tongue" />
        <use :href="refId('wick')" transform="translate(115 394) rotate(28) scale(.86 1.6)" class="tongue" />
      </g>
      <use :href="refId('wick')" transform="translate(254 387) scale(2.3 3.6)" class="tongue" />
    </g>
    <g v-else-if="name === '器中劫雷'">
      <g
        v-for="i in 9"
        :key="i"
        :transform="'translate(' + (62 + i * 38) + ' ' + (86 + Math.sin(i * 2) * 25) + ')'"
      >
        <ellipse rx="110" ry="71" :fill="paint('shade')" />
        <path
          d="M-63 39Q-17 52-15 23C-13-10 50-3 38 21Q29 39 12 23Q4 12 24 14"
          stroke="#78a99c"
          fill="none"
          opacity=".55"
        />
      </g>
      <image href="/art/qi-progression/condensed-essence.webp" x="127" y="183" width="266" height="244" />
      <ellipse cx="243" cy="288" rx="140" ry="103" :fill="paint('light')" />
      <g class="flash" :transform="turn % 2 ? '' : 'translate(506 0) scale(-1 1)'">
        <path
          d="M309 51L221 135L268 117L181 220L258 185L239 295"
          stroke="#00e8dc"
          stroke-width="12"
          fill="none"
        />
        <path
          d="M309 51L221 135L268 117L181 220L258 185L239 295M257 95L213 104L201 121L178 113L184 131L133 161L142 169L83 205M215 181L267 157L281 162L335 140L320 167L366 182L363 195L416 216M239 295L305 261L299 287L351 257L368 263L393 241M239 295L187 252L190 280L144 246L139 259L99 233"
          fill="none"
          stroke="#eeffff"
          stroke-width="4"
        />
      </g>
    </g>
    <g v-else-if="name === '七火阵'">
      <g
        v-for="(path, i) in ropes"
        stroke-linecap="round"
        :key="i"
        :opacity="i !== 1 && game.high?.marks.includes('fordShared') ? 0.24 : 1"
      >
        <path :d="path" fill="none" stroke="#6e1b0f" stroke-width="19" />
        <path :d="path" fill="none" stroke="#ff5c1c" stroke-width="15" />
        <path
          :d="path"
          fill="none"
          stroke="#ffc64f"
          stroke-width="10"
          stroke-dasharray="20 2 8 3 5 1"
          class="flow"
        />
        <path :d="path" fill="none" stroke="#fffac1" stroke-width="3" />
        <use :href="refId('wick')" :x="[395, 274, 159][i]" y="421" class="tongue" />
        <use :href="refId('wick')" :x="[64, 383, 46][i]" :y="[154, 166, 298][i]" class="tongue" />
      </g>
      <use :href="refId('wick')" transform="translate(99 226) rotate(-56) scale(1.2 .88)" class="tongue" />
    </g>
    <g v-else-if="name === '母印七火'">
      <ellipse cx="260" cy="168" rx="199" ry="156" :fill="paint('light')" />
      <g v-for="([x, y], i) in lamps" :key="i">
        <path
          :d="'M260 179 Q' + x + ' 198 ' + x + ' ' + (y - 70)"
          stroke="#ec5816"
          stroke-width="5"
          fill="none"
        />
        <path
          :d="'M260 179 Q' + x + ' 198 ' + x + ' ' + (y - 70)"
          stroke="#ffe896"
          stroke-width="2"
          fill="none"
        />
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
  .flow {
    animation: fv-flow 0.75s linear infinite;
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
  @keyframes fv-flow {
    to {
      stroke-dashoffset: -39;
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
