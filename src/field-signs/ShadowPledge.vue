<script setup lang="ts">
import type { Challenge } from "./shadow-goal";
defineProps<{ boat?: boolean; trial: Challenge; armed: boolean; failed: boolean }>();
const poses = ["kneel", "reach", "wait"];
</script>

<template>
  <div
    class="pledge"
    aria-hidden="true"
    :class="{
      ferry: boat && trial.goal==='escort',
      lit: !failed && (armed || trial.charged || trial.count === 2),
      failed,
      released: trial.goal === 'rush' && trial.count,
    }"
  >
    <template v-if="trial.goal === 'escort'">
      <div v-if="boat" class="crossing" :data-crossed="Math.min(2,trial.count)">
        <img src="/art/review-fixes/survey-boat.webp" alt="" />
      </div>
      <template v-else>
      <img
        class="child"
        :src="'/art/nascent-journey/stay-apprentice-' + poses[trial.count] + '.webp'"
        alt=""
      />
      <img
        class="pack"
        :class="{ carried: trial.count === 2 }"
        src="/art/initiation/ferry-herb-pouch.webp"
        alt=""
      />
      </template>
      <svg v-if="!failed && (armed || trial.count)" class="ward" viewBox="0 0 100 100" :key="trial.count">
        <path d="M6 95 Q-6 4 51 2 Q106 5 93 95 Q99 7 51 4 Q1 6 6 95" fill="#baffea" />
        <path
          d="M44 2L49 -5L54 2L49 9Z M12 31L15 24L18 31L15 38Z M80 31L83 24L86 31L83 38Z"
          fill="#ffe4ac"
        />
      </svg>
    </template>
    <template v-else-if="trial.goal === 'herbs'">
      <img class="basket" src="/art/initiation/ferry-drift-basket.webp" alt="" />
      <img
        v-for="n in trial.count"
        :key="n"
        class="root"
        :class="{ right: n === 2 }"
        src="/art/items/herbs.webp"
        alt=""
      />
    </template>
    <template v-else>
      <img class="sword" :class="{ drawn: trial.charged }" src="/art/items/sword.webp" alt="" />
      <svg v-if="trial.charged || trial.count" class="edge" viewBox="0 0 100 100">
        <path
          fill="#ffe891"
          d="M11 89L81 12L94 6L88 21Z M6 86Q35 35 77 12Q48 31 6 86M19 96Q75 68 97 21Q82 61 19 96"
        />
        <path fill="#ffffec" d="M92 0L93 8L100 10L93 11L91 21L89 12L81 10L90 8Z M22 77L91 10L85 20Z" />
      </svg>
    </template>
  </div>
</template>

<style scoped>
.pledge.ferry {left:2%;bottom:13%;height:38%;width:16%}
.pledge.ferry::before {display:none}
.crossing {position:absolute; inset:10% 0 3%;filter:drop-shadow(0 6px 4px #def6ff77)}
.crossing img {position:absolute;bottom:3%;left:36%;width:80%;transform:scaleX(-1)}
.crossing[data-crossed="1"] img {left:10%;bottom:10%}
.crossing[data-crossed="2"] img {left:-10%}
@media(prefers-reduced-motion:no-preference){.crossing img {transition:left .6s ease-out,bottom .45s}}
.pledge {
  pointer-events: none;
  position: absolute;
  bottom: 16%;
  left: 3%;
  width: 15%;
  height: 44%;
  filter: drop-shadow(1px 3px 4px #0e1815bf);
}
.pledge::before {
  content: "";
  position: absolute;
  inset: 88% 15% -3%;
  background: radial-gradient(ellipse, #0c1b15c9 0%, transparent 69%);
}
.pledge.lit::before {
  inset: -14% -9% -10%;
  background: radial-gradient(ellipse at 50% 84%, #8effc997 0%, transparent 65%);
}
.pledge.failed {
  filter: saturate(0.2) brightness(0.72);
}
img,
svg {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: contain;
  inset: 0;
}
.pack {
  inset: 79% auto auto 60%;
  width: 31%;
  height: 20%;
}
.carried {
  top: 48%;
  left: 41%;
}
.ward {
  overflow: visible;
  inset: -14% -8%;
  width: 116%;
  height: 116%;
  filter: drop-shadow(0 0 4px #8afaca);
}
.basket {
  inset: auto 18% 0;
  width: 64%;
  height: 57%;
}
.root {
  inset: 25% auto auto 18%;
  width: 44%;
  height: 44%;
  transform: rotate(-18deg);
  filter: drop-shadow(0 0 4px #a6ffe0);
}
.root.right {
  left: 40%;
  transform: scaleX(-1) rotate(-17deg);
}
.sword {
  transform: rotate(150deg) scale(0.78);
}
.drawn,
.released .sword {
  transform: rotate(180deg) scale(0.9);
  filter: drop-shadow(0 0 8px #ffda64);
}
.edge {
  filter: drop-shadow(0 0 5px #ffba39);
}
.released {
  opacity: 0.6;
}
@media (prefers-reduced-motion: no-preference) {
  .ward {
    animation: shield 0.55s ease-out;
  }
  .root {
    animation: save 0.48s ease-out;
  }
  .sword {
    transition: transform 0.3s ease-out;
  }
  .edge {
    animation: flash 0.7s ease-out;
  }
  @keyframes shield {
    from {
      transform: scale(0.7);
      opacity: 0;
    }
    54% {
      transform: scale(1.1);
      filter: brightness(1.1) drop-shadow(0 0 7px #42ffd2);
    }
  }
  @keyframes save {
    from {
      translate: 10% -50%;
      opacity: 0;
    }
  }
  @keyframes flash {
    from {
      scale: 0.4;
      opacity: 0;
    }
    55% {
      filter: drop-shadow(0 0 11px #ffd668);
      scale: 1.08;
    }
  }
}
</style>
