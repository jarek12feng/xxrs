<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import type { Move } from "../combat/types";
import type { VisibleCast } from "../combat/signs";
import { gathersPower } from "./volume-rival";

const props = defineProps<{ shape: string; tell?: Move; realm?: string; motion?: string; cast?: VisibleCast }>();
const host = ref<HTMLElement>();
const playing = ref(false);
const quick = ref(false);
const layers = computed(() => props.realm === "元婴" ? 3 : props.realm === "金丹" ? 2 : 1);
const returning = computed(() => gathersPower(props.cast));
const blades = computed(() => props.shape === "knives" ? 2 : props.shape === "frost" ? 5
  : props.motion === "sixPins" ? 6 : 7);
const seals = computed(() => props.shape === "gate" ? 5 : props.shape === "steps" ? 3
  : props.tell === "discern" ? 2 : 1);
const moons = computed(() => props.motion === "doubleMoon" || props.tell === "discern" ? 2 : 1);
const hue = computed(() => props.cast?.color ?? ({
  wind:"#94ffda", surf:"#82dcff", sleeve:"#dad6ff", cut:"#ff926c", hook:"#ffe2a4", lines:"#ff997c",
  moon:"#93c6ff", fire:"#ffa87d", mirror:"#99e9ee", frost:"#c8f6ff", dew:"#6dd1ff",
  bell:"#79f4e6", scroll:"#b8b3ea", steps:"#b9ebce",
} as Record<string,string>)[props.shape] ?? "#ffe5a3");

// Measure once at the instant of the exchange. The camera and both feet
// can move between locations, and the portrait itself may be mirrored.
async function exchange(fast: boolean) {
  const field = host.value?.parentElement;
  if (!field || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = field.querySelector(".hero-body")?.getBoundingClientRect();
  const actor = field.querySelector(".actor-body")?.getBoundingClientRect();
  const box = field.getBoundingClientRect();
  if (!hero?.height || !actor?.height || !box.width || !box.height) return;
  const x = hero.left + hero.width * .6;
  const y = hero.top + hero.height * .48;
  const dx = actor.left + actor.width * .33 - x;
  const dy = actor.top + actor.height * .48 - y;
  if (dx <= 0) return;
  Object.assign(host.value!.style, {
    left: (x - box.left) / box.width * 100 + "%",
    top: (y - box.top) / box.height * 100 + "%",
    width: Math.hypot(dx, dy) / box.width * 100 + "%",
    rotate: Math.atan2(dy, dx) + "rad",
    color: hue.value,
  });
  quick.value = fast;
  playing.value = true;
  await nextTick();
  const animation = host.value?.querySelector("svg")?.getAnimations?.()[0];
  if (animation) await animation.finished.catch(() => {});
  playing.value = false;
}
defineExpose({ exchange });
</script>

<template>
  <div ref="host" class="cast-path" aria-hidden="true">
    <svg v-if="playing" viewBox="-80 -64 160 128" :data-cast="shape" :data-tell="tell"
      :class="{ quick, returning, invoked: cast?.artifact, burst: cast?.tactic === 'finish' }"
      fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
      <g v-if="returning">
        <ellipse v-for="n in 3" :key="n" :rx="21+n*5" :ry="9+n*5" :transform="'rotate('+n*60+')'" />
      </g>
      <g v-else :transform="tell === 'strike' ? 'rotate(-14)' : tell === 'guard' ? 'rotate(10)' : ''">
        <path v-if="tell === 'discern' && shape!=='moon' && shape!=='bell'" d="M-40 2Q10 -47 67 -17M-40 2Q10 47 67 17" stroke-dasharray="12 4" opacity=".65"/>
        <g v-if="shape==='pins' || shape==='frost' || shape==='knives'">
          <path v-for="i in blades" :key="i"
            :transform="'rotate('+((i-1)*(shape==='pins'?8:shape==='knives'?36:11)-(shape==='knives'?18:22))+' -65 0)'"
            :d="shape==='knives'?'M-46 0Q-20 -14 31 -4L49 -6L30 0Z':'M-44 0L29 -2L42 0L29 2Z'" fill="white"/>
        </g>
        <g v-else-if="shape==='gate'||shape==='scroll'||shape==='steps'">
          <g v-for="n in seals" :key="n" :transform="'translate('+(n*(shape==='scroll'?20:8))+' '+(n-1)*-6+') skewY(-12)'">
            <path :d="shape==='steps'?'M-45 26H-22V10H7':'M-44 28V-16H-3V28ZM-38 -10H-10V21H-38Z'"/>
            <path v-if="shape==='scroll'" d="M-36 -16V-39M-23 -16V-51M-10 -16V-33M-30 0H-15M-23 -5V16" />
          </g>
        </g>
        <g v-else-if="shape==='bell'">
          <g v-for="n in tell==='discern'?2:1" :key="n"
             :transform="tell==='discern' ? (n===1?'translate(-10 -16) rotate(12)':'translate(8 17) rotate(-12)') : ''"
             :opacity="n===1?1:.66">
            <path d="M-42 -25Q-64 1 -40 25Q-48 8 -28 5C-4 -1 15 14 51 0Q13 8 -1 -4Q-34 -19 -42 -7Z" fill="currentColor" fill-opacity=".33"/>
            <path d="M-43 -14C-17 -37 3 4 58 -16M-41 11Q-25 5 -7 13T44 14" stroke="white"/>
          </g>
          <path v-if="tell==='strike'" d="M-63 0H-17L-6 -12L-12 0H15L-10 3L-18 15L-17 3Z" fill="white"/>
          <path v-if="cast?.form==='orbit'" d="M-46 7C-67 -29 35 -58 49 -11Q61 14 28 31M44 -11L49 -3L55 -12"/>
        </g>
        <g v-else-if="shape==='mirror'||shape==='dew'||shape==='palm'">
          <ellipse v-for="n in shape==='mirror' && tell==='discern'?1:layers+1" :key="n" :cx="shape==='mirror'?0:n*11-32" :rx="shape==='mirror'?31:11" :ry="35-n*3"/>
          <path v-if="cast?.form==='orbit'" d="M-46 7C-67 -29 35 -58 49 -11Q61 14 28 31M44 -11L49 -3L55 -12"/>
          <path v-for="n in cast?.form==='lotus'?7:0" :key="'petal'+n" :transform="'rotate('+n*360/7+')'"
            d="M0 0Q-16 -19 0 -34Q16 -19 0 0" fill="#acdff73d"/>
          <g v-if="shape==='mirror'">
            <path v-for="n in moons" :key="n" :transform="'translate('+((n-(moons+1)/2)*21)+' 0)'"
              d="M4 -18A19 19 0 0 0 7 17Q-8 2 4 -18" fill="white"/>
          </g>
          <circle v-for="n in shape==='dew'?8:0" :key="'d'+n" r="2" :cx="n*9-20" :cy="Math.sin(n)*20" fill="white"/>
        </g>
        <path v-else-if="shape==='hook'" d="M39 -19Q-72 12 -35 23Q-24 27 -11 11Q-58 28 39 -19" fill="white"/>
        <g v-else-if="motion==='fordSword'">
          <path v-for="n in 3" :key="n" :transform="'translate('+(n===2?-12:0)+' '+(n-2)*13+')'"
            d="M-46 0L18 -2V2ZM18 -5V5M18 0H41" fill="white"/>
          <path d="M-75 35Q-60 28 -36 34T16 34T70 33M-68 43Q-39 39 -22 44T26 43" stroke="#a4ebff"/>
          <path d="M-51 -18L-49 42L-44 46L-45 37ZM-55 39L-37 36M-46 39L-43 56" fill="white"/>
        </g>
        <g v-else-if="shape==='moon' && (tell==='discern' || tell==='strike')">
          <g v-for="n in tell==='discern'?2:1" :key="n"
             :transform="tell==='discern' ? (n===1?'rotate(22 43 0)':'rotate(-22 43 0)') : 'rotate(-6)'">
            <path d="M-65 0L18 -3L23 0L18 3ZM19 -8L22 0L19 8M22 0H42" fill="white"/>
            <path d="M-44 4Q-26 19 16 9T61 7" opacity=".8"/>
          </g>
        </g>
        <g v-else-if="['cut','fire','lines','moon','surf'].includes(shape)">
          <path v-for="n in shape==='lines'||motion==='furnaceBlades'?3:layers" :key="n" :transform="'translate('+n*8+' 0)'"
            d="M-24 -48Q-66 -12 -19 48Q-54 -10 -24 -48" fill="white"/>
          <path v-if="shape==='fire'" d="M-30 12Q-22 -15 -4 -12Q15 -10 26 -30Q26 -12 11 -6Q40 -10 55 -20Q43 4 12 4Q18 11 33 10Q7 24 -30 12Z" fill="#ff873c99"/>
          <path v-if="shape==='surf'||shape==='moon'" d="M-39 8Q-16 -10 8 3T64 -6M-34 16Q-16 2 5 9T51 6"/>
        </g>
        <g v-else>
          <path :d="shape==='staff'?'M-60 -2H45V2H-60Z':'M-67 0L21 -3V3ZM21 -9V9M21 0H43'" fill="white"/>
          <path v-if="shape==='wind'||shape==='sleeve'" d="M-55 1Q-12 -20 53 -6M-55 1Q-15 19 41 10"/>
          <path v-if="shape==='star'" d="M-18 0L6 -22L25 0L43 -12M6 -32V-12M-2 -22H14M-25 0H-11M-18 -8V8"/>
          <circle v-for="n in shape==='lamp'?2:0" :key="n" r="5" cx="9" :cy="n===1?-15:15" fill="#fff2ae"/>
        </g>
      </g>
      <path v-if="motion==='fourthSword'" d="M-50 58L-49 7L-43 43L-20 55L-45 48Z" fill="white"/>
      <path v-if="motion==='reverseSaber'" d="M28 46Q-66 12 27 -49Q-42 9 28 46" fill="#ffc186"/>
      <path v-if="motion==='returnLamp'" d="M11 -6Q-14 -27 13 -49Q9 -36 20 -32Q34 -20 11 -6" fill="#ffcf78"/>
      <circle v-if="motion==='moonEdge'" cx="18" cy="-17" r="18" fill="#e3ffff70" />
      <circle v-if="cast?.artifact" r="41" stroke-dasharray="18 4 3 4" />
    </svg>
  </div>
</template>

<style scoped>
.cast-path { position:absolute; height:0; transform-origin:left; z-index:4; pointer-events:none }
svg { position:absolute; width:75%; left:0; translate:-50% -50%; overflow:visible;
  filter:drop-shadow(0 0 4px currentColor); animation:travel .36s ease-in both }
svg.quick { animation-duration:.16s }
svg.returning { animation-name:gather }
svg.invoked, svg.burst { scale:1.2; filter:drop-shadow(0 0 3px white) drop-shadow(0 0 7px currentColor) }
@keyframes travel {
  0%,31% { left:100%; opacity:0; transform:scale(.36) }
  46% { left:90%; opacity:1; transform:scale(.8) }
  82% { left:12%; opacity:1 }
  100% { left:0; opacity:0; transform:scale(1.08) }
}
@keyframes gather {
  from {left:100%; opacity:0; transform:scale(1.4) rotate(0deg)}
  45% {opacity:1}
  to {left:100%; opacity:0; transform:scale(.5) rotate(80deg)}
}
@media (prefers-reduced-motion:reduce) { svg {display:none;animation:none} }
</style>
