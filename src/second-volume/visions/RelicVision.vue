<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../../world";

const props = defineProps<{
  name: string;
  game: State;
  turn: number;
  phase: string;
  remaining: number;
}>();

const posts = computed(() => {
  const marks = props.game.high?.marks;
  return {
    sword: marks?.includes("scaleTaken"),
    loose: marks?.includes("lostWatch"),
    pinned: marks?.includes("shame") || marks?.includes("pilot"),
    broken: marks?.includes("scar"),
  };
});
const twin = computed(() => props.name === "双星回流");
const pressed = computed(() => props.phase === "impact");
const pillars = [
  [234, 55], [122, 110], [357, 114], [53, 185], [419, 192],
] as const;
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 480" width="100%" height="100%"
       class="relic-vision" :data-phase="phase" :data-name="name" fill="none" aria-hidden="true"
       stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <linearGradient id="rv-metal" x2="0.84" y2=".32">
        <stop stop-color="#724028"/><stop offset=".16" stop-color="#c79045"/>
        <stop offset=".29" stop-color="#fff0b0"/><stop offset=".49" stop-color="#af6b30"/>
        <stop offset=".65" stop-color="#865829"/><stop offset=".9" stop-color="#fae59a"/>
        <stop offset="1" stop-color="#91652c"/>
      </linearGradient>
      <radialGradient id="rv-night" cx=".35" cy=".24" r=".72">
        <stop stop-color="#36607b"/><stop offset=".52" stop-color="#1e3357"/><stop offset="1" stop-color="#080f25"/>
      </radialGradient>
      <radialGradient v-for="glow in ['ffe490','1a898b','08131a','1a7267','3367ba']" :id="'rv-'+glow" :key="glow" :color="'#'+glow">
        <stop stop-color="currentColor" stop-opacity=".84"/><stop offset=".45" stop-color="currentColor" stop-opacity=".38"/>
        <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
      </radialGradient>
      <g id="rv-star">
        <circle r="17" fill="url(#rv-ffe490)"/>
        <path d="M-11 0Q-1 -1 0 -16Q1 -1 11 0Q1 1 0 16Q-1 1 -11 0" fill="#ffefaf"/>
        <circle r="2.4" fill="#fff"/>
      </g>
      <g id="rv-waterline">
        <ellipse rx="213" ry="31" fill="url(#rv-1a898b)"/>
        <path d="M-180 -4C-108 -32 217 -20 187 4C153 31 -129 24 -121 3Q-101 -14 57 -7
                 M173 13Q118 30 -63 26M-159 18Q-235 4 -204 -7M144 -20Q202 -19 215 -4"
          stroke="#abe3d8" stroke-width="2" opacity=".86"/>
        <path d="M-95 5Q-39 0 69 4L84 7L48 8L65 13L-39 11L-57 8Z" fill="#ffe1a2" opacity=".7"/>
      </g>
      <image id="rv-wave" href="/art/combat/tidal-crest.webp" x="0" y="-154" width="205" height="209" preserveAspectRatio="none"/>
    </defs>
    <ellipse cx="260" cy="421" rx="217" ry="38" fill="url(#rv-08131a)"/>
    <g :key="turn" class="appear">
      <g v-if="name==='山河砚灵'">
        <use href="#rv-waterline" x="251" y="417"/>
        <g class="hover">
          <ellipse cx="251" cy="225" rx="251" ry="199" fill="url(#rv-1a7267)"/>
          <image href="/art/treasures/mountain-ink.svg" x="65" :y="pressed ? 100 : 48" width="372" height="372"/>
          <g :transform="pressed ? 'translate(0 52)' : undefined">
            <path d="M196 224Q244 209 310 221Q340 230 288 240Q189 255 196 224M218 226Q271 214 282 227T219 229"
              stroke="#f4e69c" stroke-width="2"/>
            <path d="M242 191Q267 172 251 129Q228 154 219 176Q217 198 242 191Z"
              fill="#021c25" stroke="#81ccbb" stroke-width="2"/>
            <path d="M230 183Q226 177 237 158" stroke="#ffc96b" stroke-width="4"/>
            <path v-for="i in 3" :key="i" :transform="'translate('+(20*i-13)+' '+(8*i)+')'"
              d="M132 324Q196 348 215 326Q268 295 340 303Q391 306 392 263Q401 320 310 313Q252 312 213 341Q195 353 132 324Z"
              fill="#041c26" stroke="#aee9ca" stroke-width="1.4"/>
          </g>
        </g>
      </g>

      <g v-else-if="name==='太虚梭灵'">
        <image href="/art/scene-signs/slash.webp" x="20" y="114" width="386" height="343" opacity=".58"/>
        <image href="/art/treasures/void-shuttle.svg" :x="pressed?46:76" :y="pressed?70:40" width="366" height="366"/>
      </g>
      <g v-else-if="name==='霜纹禁'">
        <image href="/art/scene-signs/frost.webp" x="42" :y="pressed?12:55" width="432" height="380"/>
        <image href="/art/realm-actions/seal.webp" x="151" y="196" width="219" height="219" style="filter:hue-rotate(147deg)"/>
      </g>
      <g v-else-if="name==='回星阵'||twin">
        <defs>
          <g id="rv-disk">
            <circle r="138" fill="url(#rv-night)" stroke="#291c24" stroke-width="13"/>
            <circle r="143" stroke="url(#rv-metal)" stroke-width="8"/>
            <circle r="126" stroke="#cbb98d" stroke-width="12" stroke-dasharray="2 8" stroke-linecap="butt"/>
            <circle r="111" stroke="#efc68e" stroke-width="2"/>
            <ellipse rx="90" ry="46" transform="rotate(-30)" stroke="#709aae" stroke-width="2"/>
            <ellipse rx="92" ry="47" transform="rotate(49)" stroke="#a38f76" stroke-width="2"/>
            <g v-for="m in 8" :key="m" :transform="'rotate('+45*m+')'">
              <path d="M0 -102L-11 -122L0 -138L11 -122Z" fill="url(#rv-metal)"/>
              <path d="M0 -112L-5 -122L0 -130L5 -122Z" fill="#103446"/>
            </g>
            <path d="M-85 12L-53 -25L-26 -18L0 8L28 -12L55 -8L65 23L36 28L28 -12" stroke="#ffe3a3" stroke-width="2.6"/>
            <use v-for="s in ['-85 12','-53 -25','-26 -18','0 8','28 -12','55 -8','65 23','36 28']" :key="s"
              href="#rv-star" :transform="'translate('+s+') scale(.83)'"/>
            <path d="M-99 53Q100 140 135 -18Q123 138 -99 53" fill="#ffc17b" opacity=".68"/>
          </g>
          <g id="rv-chain">
            <g v-for="n in 7" :key="n" :transform="'translate(0 '+n*16+')'">
              <rect x="-6" y="-12" width="12" height="24" rx="6" stroke="#1e252c" stroke-width="7"/>
              <rect x="-6" y="-12" width="12" height="24" rx="6" stroke="url(#rv-metal)" stroke-width="4"/>
            </g>
          </g>
        </defs>
        <g v-if="!twin">
          <use href="#rv-chain" transform="translate(259 12)"/>
          <use href="#rv-chain" transform="translate(39 352) rotate(-124)"/>
          <use href="#rv-chain" transform="translate(481 352) rotate(124)"/>
          <use href="#rv-disk" transform="translate(380 131) skewY(-25) scale(.6 .53)"/>
          <use href="#rv-disk" :transform="'translate(240 250) rotate('+(pressed?28:-10)+') scale(1.05)'"/>
        </g>
        <g v-else>
          <use href="#rv-chain" transform="translate(429 13) rotate(32)"/>
          <path class="flow" d="M99 369Q157 412 325 270T456 117" stroke="#f9d391" stroke-width="5" stroke-dasharray="58 7 9 27"/>
          <use href="#rv-disk" transform="translate(164 282) skewY(24) scale(.94 .8)"/>
          <use href="#rv-disk" :transform="'translate(345 '+(pressed?202:154)+') rotate(-18) scale(.83)'"/>
          <use href="#rv-star" transform="translate(240 220) scale(1.9)"/>
        </g>
      </g>

      <g v-else-if="name==='归潮碑灵'">
        <image href="/art/scene-signs/stele.webp" x="113" :y="pressed?42:12" width="294" height="398"/>
        <use href="#rv-wave" transform="translate(40 422) scale(1.15 1.14)"/>
        <use href="#rv-wave" transform="translate(471 431) scale(-1.27 .82)"/>
      </g>
      <g v-else-if="name==='倒潮遗阵'">
        <image v-for="i in 5" :key="i" href="/art/scene-signs/pillar.webp"
               :x="(i-1)*91+29" :y="51+Math.abs(i-3)*38" width="98" height="285" preserveAspectRatio="none"/>
        <use href="#rv-wave" :transform="pressed?'translate(460 424) scale(-2.02 2.98)':'translate(461 424) scale(-1.83 2.87)'"/>
        <use href="#rv-wave" transform="translate(29 429) scale(1.72 1.66)"/>
      </g>
      <g v-else-if="name==='回潮掌印'">
        <image href="/art/scene-signs/palm.webp" x="21" y="12" width="477" height="442"
               :transform="pressed?'translate(-34 -32) scale(1.13)':'translate(26 19) scale(.9)'"/>
      </g>
      <g v-else-if="name==='守闸印灵'">
        <use href="#rv-waterline" x="260" y="425"/>
        <g v-for="([x,y],i) in pillars" :key="i" :transform="'translate('+x+' '+y+') rotate('+(i===4 && posts.loose?8:0)+' 25 200)'">
          <image href="/art/scene-signs/pillar.webp" x="-15" width="78" height="229" preserveAspectRatio="none"/>
          <g v-if="i===4 && !posts.loose">
            <image v-if="posts.broken" href="/art/scene-signs/orb.webp" x="-31" y="-44" width="107" height="102"/>
            <g v-else-if="posts.pinned">
              <image v-for="side in [-1,1]" :key="side" href="/art/scene-signs/spike.webp" x="9" y="-72" width="28" height="98"
                     :transform="'rotate('+(side*32)+' 23 26)'"/>
            </g>
          </g>
        </g>
        <image v-if="posts.sword" href="/art/items/sword-refined.webp" x="244" y="5" width="158" height="158"/>
        <g class="hover">
          <image href="/art/realm-actions/seal.webp" x="83" :y="pressed?123:81" width="350" height="350"/>
        </g>
      </g>

      <g v-else-if="name==='照霜门渡阵'">
        <image href="/art/scene-signs/ferry.webp" x="43" :y="pressed?84:65" width="434" height="278"/>
        <use href="#rv-wave" transform="translate(10 410) scale(1.98 1.12)"/>
        <image v-for="side in [-1,1]" :key="side" href="/art/scene-signs/frost.webp"
               :transform="'translate(260 0) scale('+side+' 1)'" x="67" :y="pressed?193:252" width="189" height="201"/>
      </g>
      <g :opacity=".33 + .67 * remaining">
        <use href="#rv-star" x="81" y="258"/>
        <use href="#rv-star" x="406" y="87"/>
        <use href="#rv-star" x="356" y="394"/>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.relic-vision { display:block; pointer-events:none; }
.relic-vision[data-phase="lead"] { filter:brightness(1.16) saturate(1.15); }
.relic-vision[data-phase="impact"] { filter:brightness(1.23); }
.relic-vision[data-phase="wave"] { filter:brightness(1.2) drop-shadow(0 0 6px #82eee7); }
.relic-vision[data-phase="open"] { filter:saturate(.64); }
@media (prefers-reduced-motion:no-preference) {
  .hover { animation:relic-hover 4.6s ease-in-out infinite alternate; }
  .flow { animation:relic-flow 8s linear infinite; }
  .appear { animation:relic-appear .42s ease-out; }
}
@keyframes relic-hover { to { transform:translateY(-8px); } }
@keyframes relic-flow { to { stroke-dashoffset:-196; } }
@keyframes relic-appear { from { opacity:.78; } }
</style>
