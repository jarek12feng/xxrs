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
      <linearGradient id="rv-slate">
        <stop stop-color="#76b19f"/><stop offset=".08" stop-color="#274c49"/><stop offset=".27" stop-color="#376c64"/>
        <stop offset=".62" stop-color="#214344"/><stop offset=".85" stop-color="#132f35"/><stop offset="1" stop-color="#557d6d"/>
      </linearGradient>
      <linearGradient id="rv-ice" x2=".68" y2="1">
        <stop stop-color="#eaffff"/><stop offset=".32" stop-color="#95daeb"/><stop offset=".54" stop-color="#5574a4"/>
        <stop offset=".78" stop-color="#174364"/><stop offset="1" stop-color="#a8efff"/>
      </linearGradient>
      <linearGradient id="rv-water" x2=".12" y2="1">
        <stop stop-color="#bdfbed"/><stop offset=".34" stop-color="#47b5b2"/><stop offset=".8" stop-color="#105065"/>
        <stop offset="1" stop-color="#093945" stop-opacity=".12"/>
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
      <g id="rv-wave">
        <path d="M-3 0C56 3 99 -20 126 -68C143 -99 162 -100 178 -80C145 -91 184 -55 146 -21Q183 -48 203 -34Q169 -33 164 -4Z"
          fill="url(#rv-water)"/>
        <path d="M0 -3C63 -6 95 -30 124 -74C137 -100 171 -110 181 -77Q164 -92 152 -84Q161 -79 158 -69Q149 -78 145 -65
                 M47 -2Q99 -12 124 -53M120 -4Q131 -9 147 -24Q168 -42 192 -37M132 -86L125 -101M147 -98L152 -109M166 -99L176 -105"
          stroke="#cdfced" stroke-width="3"/>
        <path d="M78 -4C117 -15 121 -64 140 -60Q152 -58 145 -51Q142 -48 140 -53M29 -17Q61 -19 84 -40M104 -3L119 -20"
          stroke="#8ae3da" stroke-width="2"/>
        <circle cx="122" cy="-112" r="3" fill="#d0fffc"/><circle cx="99" cy="-73" r="2" fill="#d0fffc"/>
      </g>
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
        <path d="M334 24L290 149L350 179L242 265L264 327L130 440L207 309L182 252L265 187L224 153Z"
          fill="#101630" stroke="#9edcff" stroke-width="4"/>
        <g v-for="side in [-1,1]" :key="side" :transform="'translate(260 230) rotate('+ (side===1?0:180) +')'">
          <path d="M-78 154L72 -194L6 7L14 5Z" fill="url(#rv-ice)" stroke="#c5f8ff" stroke-width="2"/>
          <path d="M-113 198L-83 136L-127 179L-97 111L-163 202" stroke="#8edfef" stroke-width="1.6"/>
          <path d="M-122 29L-188 76L-148 10L-203 43L-147 -43L-100 -67Z" fill="url(#rv-night)" stroke="#80bbd0" stroke-width="1.5"/>
          <path class="flow" d="M213 -75Q130 -62 -80 150" stroke="#ffe3aa" stroke-width="4" stroke-dasharray="94 25 7 65"/>
          <use href="#rv-star" x="-151" y="10"/>
        </g>
        <g class="hover">
          <image href="/art/treasures/void-shuttle.svg" :x="pressed?46:76" :y="pressed?70:40" width="366" height="366"/>
        </g>
      </g>

      <g v-else-if="name==='霜纹禁'" transform="translate(260 226)">
        <circle r="207" fill="url(#rv-3367ba)"/>
        <g v-for="i in 6" :key="i" :transform="'rotate('+i*60+')'">
          <path d="M0 -174L15 -133L11 -111L43 -137L26 -93L47 -101L0 -38L-47 -101L-26 -93L-43 -137L-11 -111L-15 -133Z"
            fill="url(#rv-ice)" stroke="#d8ffff" stroke-width="2"/>
          <path d="M0 -170V-42L-17 -101L0 -88L26 -120L9 -81L36 -94L0 -43" fill="#c6faff" opacity=".66"/>
          <path d="M-3 -61L-34 -75L-45 -57L-72 -48M0 -150V-62L33 -116" stroke="#fff" stroke-width="2"/>
        </g>
        <g :transform="'rotate('+(pressed?30:0)+')'">
          <circle r="48" fill="url(#rv-night)" stroke="url(#rv-metal)" stroke-width="5"/>
          <path v-for="n in 7" :key="n" :transform="'rotate('+n*(360/7)+')'"
            d="M0 -21L-6 -38L0 -31L6 -38Z" fill="#b9eeff"/>
          <path d="M-10 -19L12 -13L20 10L-7 18L-18 9L-6 -2L6 -4L0 -14Z" fill="#ffb965" stroke="#ffecab" stroke-width="2"/>
        </g>
        <g v-for="i in 7" :key="'pin'+i" :transform="'rotate('+((i-4)*15)+') translate(0 '+(pressed?68:0)+')'">
          <path d="M0 -213L8 -193L2 -172L0 -67L-3 -172L-8 -193Z" stroke="#fffcef" stroke-width="1.6" fill="#8bb1ea"/>
          <path d="M-6 -192H6L0 -202Z" fill="#ebba70"/>
          <use href="#rv-star" transform="translate(0 -176) scale(.52)"/>
        </g>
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
        <use href="#rv-waterline" x="260" y="425"/>
        <g :transform="pressed?'translate(0 20)':'rotate(-6 260 390)'">
          <path d="M169 396V118L209 65H312L352 118V395L316 416H212Z" fill="url(#rv-slate)" stroke="#dcb574" stroke-width="3"/>
          <path d="M321 125H184V398L321 408Z" fill="#082b31" stroke="#93bd97" stroke-width="2"/>
          <path d="M312 384H195V143H312ZM208 148V164H194M311 164H299V143M297 384V369H314M194 369H208V383"
            stroke="url(#rv-metal)" stroke-width="4"/>
          <path d="M119 126C167 112 190 43 232 65L258 26L279 61Q308 44 356 90Q358 106 392 116L353 135L248 125L165 137Z"
            fill="url(#rv-slate)" stroke="url(#rv-metal)" stroke-width="6"/>
          <path d="M258 54L276 84L258 109L240 84ZM153 119Q187 71 220 82C238 85 223 111 210 104Q201 94 213 93M287 107Q308 64 345 107Q314 104 328 120"
            stroke="#97ddbf" stroke-width="4"/>
          <circle cx="256" cy="202" r="29" fill="url(#rv-metal)"/>
          <path d="M217 240C244 212 292 246 299 212M213 288Q238 239 280 252Q310 269 269 276Q249 272 270 264
                   M290 239Q255 285 279 326Q250 301 222 327Q221 307 251 292M210 348Q232 327 254 348T298 348"
            stroke="#76eecd" stroke-width="6"/>
          <path d="M166 143Q176 231 354 317M356 145Q351 215 166 294M323 291Q352 287 370 329T403 305"
            stroke="#581e13" stroke-width="10"/>
          <path d="M166 143Q176 231 354 317M356 145Q351 215 166 294M323 291Q352 287 370 329T403 305"
            stroke="#ea7751" stroke-width="5" stroke-dasharray="3 2"/>
          <use href="#rv-star" x="258" y="244"/>
        </g>
        <use href="#rv-wave" transform="translate(40 422) scale(1.15 1.14)"/>
        <use href="#rv-wave" transform="translate(471 431) scale(-1.27 .82)"/>
      </g>

      <g v-else-if="name==='倒潮遗阵'">
        <use href="#rv-waterline" x="265" y="424"/>
        <use href="#rv-wave" transform="translate(449 383) scale(-1.95 2.8)"/>
        <g v-for="i in 12" :key="i" :transform="'translate(260 443) rotate('+((i-6.5)*(pressed?8.6:7.5))+') translate(0 '+(Math.abs(i-6.5)*20-405)+')'">
          <path d="M0 0L16 18L8 291L-7 295L-16 18Z" fill="url(#rv-slate)" stroke="url(#rv-metal)" stroke-width="3"/>
          <path d="M0 6L12 20L0 38L-12 20ZM-14 49H14M-11 58H11M4 70L3 245" stroke="#ffe7a2" stroke-width="2"/>
          <path d="M-11 72L-6 244" stroke="#92efeb" stroke-width="8" stroke-dasharray="2 9" stroke-linecap="butt"/>
          <path d="M-8 73L-2 236" stroke="#fff1ba" stroke-width="14" stroke-dasharray="3 30" stroke-linecap="butt"/>
          <circle cy="20" r="5" fill="#ffbe5b"/>
        </g>
        <use href="#rv-wave" transform="translate(478 420) scale(-1.64 2.1)"/>
        <use href="#rv-wave" transform="translate(29 429) scale(1.72 1.66)"/>
        <use href="#rv-wave" transform="translate(311 434) scale(-1.2 .8)"/>
      </g>

      <g v-else-if="name==='回潮掌印'">
        <use href="#rv-waterline" x="260" y="424"/>
        <use href="#rv-wave" transform="translate(494 417) scale(-1.85 2.46)"/>
        <g :transform="pressed?'translate(-75 15) rotate(-7 220 310)':'rotate(-18 220 310)'">
          <path d="M192 401C196 320 172 318 150 271Q132 230 104 201C88 184 108 165 130 177Q156 189 174 215
                   L164 83C162 58 193 57 198 80L213 179L210 46C211 24 243 20 246 48L253 175L265 62
                   C267 39 299 44 299 67L291 193L316 118C324 96 354 107 349 129L332 219C323 287 323 303 289 342L305 401Z"
            fill="url(#rv-water)" stroke="#cef9e9" stroke-width="3"/>
          <path d="M108 184Q146 191 198 280L168 249L205 310L152 261Z
                   M194 80L207 188L183 167L193 151L182 111L194 123Z
                   M241 43L251 171L236 141L245 174L221 162L237 132L230 99L239 103Z
                   M295 57L289 183L268 168L283 147L277 124L289 102L286 86Z
                   M345 122L329 218L312 198L325 166L327 176Z
                   M202 325L244 274L233 300L252 280L287 290L253 326L248 302L206 376Z" fill="#083340" opacity=".38"/>
          <path d="M174 109L191 105M173 134L198 130M218 78L241 76M219 111L245 109M269 92L292 94
                   M266 126L288 129M323 141L342 146M315 166L337 172M124 213L140 203"
            stroke="url(#rv-metal)" stroke-width="3"/>
          <path d="M177 83L203 227L179 260Q225 265 213 342M228 52L245 230L283 69M333 130L299 242Q245 265 274 339"
            stroke="#83fbeb" stroke-width="4"/>
          <path d="M151 205Q214 215 227 295M199 252Q291 218 313 195M208 321L243 262L272 284L296 264L324 261"
            stroke="#0f5057" stroke-width="12"/>
          <path d="M151 205Q214 215 227 295M199 252Q291 218 313 195M208 321L243 262L272 284L296 264L324 261"
            stroke="#ffdf87" stroke-width="5"/>
          <use href="#rv-star" transform="translate(206 249) scale(2.1)"/>
        </g>
        <use href="#rv-wave" transform="translate(25 429) scale(1.83 1.24)"/>
      </g>

      <g v-else-if="name==='守闸印灵'">
        <use href="#rv-waterline" x="260" y="425"/>
        <g v-for="([x,y],i) in pillars" :key="i" :transform="'translate('+x+' '+y+') rotate('+(i===4 && posts.loose?8:0)+' 25 200)'">
          <path d="M0 22L23 0L47 19V213L24 229L0 212Z" fill="url(#rv-slate)" stroke="url(#rv-metal)" stroke-width="3"/>
          <path d="M0 22L22 38L46 22M22 38V210M1 45L22 58L46 45M1 175L22 188L46 175M0 184L22 197L47 184"
            stroke="#bd9d61" stroke-width="3"/>
          <path d="M9 66L15 73V116L7 112V142L14 157M37 66L30 73V116L39 112V142L31 157"
            stroke="#83ffdb" stroke-width="3"/>
          <use href="#rv-star" x="23" y="15"/>
          <g v-if="i===4 && !posts.loose">
            <path v-if="posts.broken" d="M22 15L25 -90L-52 -81L-9 -69L-36 -49L21 -58Z"
              fill="#854133" stroke="#f3bf70" stroke-width="3"/>
            <path v-else-if="posts.pinned" d="M-18 -46L-7 -40L24 32L-20 -33ZM84 -48L78 -34L24 32L68 -42Z"
              fill="url(#rv-ice)" stroke="#d7faff" stroke-width="2"/>
          </g>
        </g>
        <image v-if="posts.sword" href="/art/items/sword-refined.webp" x="244" y="5" width="158" height="158"/>
        <g class="hover">
          <image href="/art/realm-actions/seal.webp" x="83" :y="pressed?123:81" width="350" height="350"/>
        </g>
      </g>

      <g v-else-if="name==='照霜门渡阵'">
        <use href="#rv-waterline" x="260" y="425"/>
        <g v-for="side in [-1,1]" :key="side" :transform="'translate(260 419) scale('+side+' 1)'">
          <path d="M128 -365L140 -390L152 -365L141 -353V0H132V-353Z" fill="url(#rv-metal)"/>
          <path d="M132 -338Q91 -298 38 -342L22 -156L70 -128L124 -157Z" fill="url(#rv-ice)" stroke="#cff5ff" stroke-width="3"/>
          <path d="M77 -291L115 -236L70 -175L37 -232ZM75 -273L70 -193M43 -232L109 -232M61 -256L96 -212M93 -256L54 -212"
            stroke="#cff7ff" stroke-width="4"/>
          <path d="M192 6L224 -107L170 -56L187 -175L118 -39L60 -94L89 -5Z" fill="url(#rv-ice)" stroke="#c3ecff" stroke-width="3"/>
          <path d="M186 -155L150 -34L170 -56L140 -10M220 -95L185 -9" fill="#c5faff"/>
        </g>
        <path d="M102 318Q248 379 418 318L360 382Q239 409 155 375Z" fill="url(#rv-slate)" stroke="url(#rv-metal)" stroke-width="5"/>
        <path d="M111 330Q275 387 405 335M207 343V314Q236 262 311 314V344" stroke="#9be8fa" stroke-width="5"/>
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
