<script setup lang="ts">
import type { Move, Rare } from "../../combat";

defineProps<{
  blade: boolean;
  broken: boolean;
  landed: boolean;
  clutch: boolean;
  layered?: boolean;
  bond?: Rare;
  move?: Move;
  burst?: boolean;
}>();
</script>
<template>
  <div
    class="cast-space accent"
    :data-clutch="clutch || undefined"
    :data-burst="burst || undefined"
    :data-bond="bond"
    :data-move="move"
    aria-hidden="true"
  >
    <svg viewBox="0 0 600 250" preserveAspectRatio="none">
      <g v-if="bond === 'bell'" class="chime">
        <ellipse
          v-for="i in 3"
          :key="i"
          :cx="85 + i * 87"
          cy="126"
          :rx="9 + i * 7"
          :ry="30 + i * 20"
          stroke="#ffd873"
          :stroke-width="5 - i"
          fill="none"
          :style="{ '--i': i }"
        />
      </g>
      <g v-if="bond === 'lamp'" :transform="layered ? 'translate(-58 123) scale(.46)' : undefined">
        <g class="flame">
          <path
            v-for="x in [-68, 0, 68]"
            :key="x"
            :transform="'translate(' + x + ' ' + Math.abs(x) * 0.38 + ')'"
            d="M20 206Q-18 189 12 149Q-30 169 -20 101Q16 135 12 30Q70 97 44 135Q66 121 67 95Q95 193 20 206"
            fill="#4affbc"
            opacity=".67"
          />
          <path fill="#fffed2" d="M22 207Q-9 190 26 107Q59 165 22 207" />
          <ellipse
            cx="18"
            cy="209"
            rx="123"
            ry="20"
            fill="none"
            stroke="#e9ff98"
            stroke-width="3"
          />
        </g>
      </g>
      <g v-if="bond === 'mirror'" class="mirror">
        <path
          d="M169 11L214 49L219 151L169 217L122 151L118 49Z"
          fill="#b9f7ff55"
          stroke="#dcffff"
          stroke-width="4"
        />
        <path
          fill="#9ceaff"
          d="M170 4L180 96L610 125L181 124L170 226L160 124L-12 105L160 96Z"
        />
        <path
          v-for="i in 7"
          :key="i"
          fill="#f6ffff"
          d="M0 0L-64 -6L-27 6Z"
          :transform="
            'translate(' +
            (600 - 28 * (i % 3)) +
            ' ' +
            (38 + i * 23) +
            ') rotate(' +
            (i - 4) * 6 +
            ')'
          "
        />
      </g>
      <g v-if="blade" class="cut" :class="{ landed }">
        <path
          fill="currentColor"
          d="M-25 216Q297 218 652 7L610 52L668 31Q321 237 -25 216M142 231Q394 189 560 105Q381 209 142 231"
        />
        <path
          fill="#fffee3"
          d="M-10 216Q282 224 674 4Q386 207 -10 216M329 193Q490 144 596 89Q462 167 329 193"
        />
      </g>
      <g v-if="landed && broken" data-break transform="translate(576 120)">
        <g class="split" stroke="currentColor" fill="none">
          <path
            stroke-width="4"
            d="M-4-81A82 82 0 0 0-68 46M-42 70A82 82 0 0 0 78 22M80-9A82 82 0 0 0 22-79"
          />
          <circle r="92" stroke-dasharray="9 7" stroke-width="2" />
        </g>
        <g v-for="i in 13" :key="i" :transform="'rotate(' + i * 137.5 + ')'">
          <path
            class="shard"
            :style="{ '--d': 85 + (i % 4) * 21 + 'px' }"
            :fill="i % 3 ? '#ffffda' : 'currentColor'"
            d="M0-8L-5-42L3-62L1-28Z"
          />
        </g>
      </g>
    </svg>
  </div>
</template>
<style scoped src="./cast-space.css"></style>
<style scoped>
.accent {
  color: #ffe08e;
  z-index: 1;
  pointer-events: none;
}
[data-move="guard"] {
  color: #94ffd0;
}
[data-move="discern"] {
  color: #96efff;
}
[data-clutch],
[data-burst] {
  color: #ff603a;
}
svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  filter: drop-shadow(0 0 4px currentColor);
}
@media (prefers-reduced-motion: reduce) {
  .accent {
    display: none;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .cut {
    animation: draw var(--beat-time, 180ms) cubic-bezier(0.7, 0, 0.65, 1) both;
  }
  .cut.landed {
    animation: struck var(--impact-time, 490ms) ease-out both;
  }
  .split {
    animation: break-seal var(--impact-time, 490ms) ease-out both;
  }
  .shard {
    animation: scatter var(--impact-time, 490ms) ease-out both;
  }
  .mirror,
  .flame,
  .chime ellipse {
    transform-origin: center;
    transform-box: fill-box;
    animation: bloom var(--impact-time, 490ms) ease-out both;
  }
  .chime ellipse {
    animation-delay: calc(var(--i) * var(--impact-time, 490ms) * 0.08);
  }
  [data-clutch]::before,
  [data-burst]::before {
    content: "";
    position: absolute;
    inset: -55% -90%;
    background: radial-gradient(
      ellipse at center,
      transparent 26%,
      #bf220dad 62%,
      transparent 74%
    );
    animation: flash var(--impact-time, 490ms) ease-out both;
  }
  @keyframes draw {
    from {
      clip-path: inset(-20% 115% -20% -20%);
    }
    to {
      clip-path: inset(-20% -20%);
    }
  }
  @keyframes struck {
    0% {
      opacity: 1;
      transform: scaleY(1.2);
    }
    65%,
    100% {
      opacity: 0;
      transform: translate(65px, -20px);
    }
  }
  @keyframes break-seal {
    from {
      transform: scale(0.32);
    }
    32% {
      opacity: 1;
    }
    to {
      transform: scale(1.5) rotate(31deg);
      opacity: 0;
    }
  }
  @keyframes scatter {
    from {
      transform: translateY(-5px) scale(0.42);
    }
    26% {
      opacity: 1;
    }
    to {
      transform: translateY(calc(-1 * var(--d))) scale(0.7);
      opacity: 0;
    }
  }
  @keyframes bloom {
    from {
      transform: scale(0.15, 0.45);
      opacity: 0.2;
    }
    38% {
      opacity: 1;
      transform: scale(1);
    }
    to {
      transform: scale(1.32);
      opacity: 0;
    }
  }
  @keyframes flash {
    from {
      opacity: 0;
    }
    21% {
      opacity: 0.82;
    }
    to {
      opacity: 0;
    }
  }
}
</style>
