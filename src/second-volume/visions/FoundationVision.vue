<script setup lang="ts">
import { heroPoseArt } from "../../presentation/art";
import type { State } from "../../world";

defineProps<{ name: string; game: State; turn: number; phase: string; remaining: number }>();

// 三路回震只描绘自身经脉，不指示本合的破招方向。
const veins = [
  "M259 311 Q275 292 257 261 C243 243 272 220 269 188",
  "M259 311 Q222 286 231 240 Q218 211 195 271 T143 333",
  "M259 311 Q300 283 285 241 Q299 216 320 271 T376 333",
];
</script>

<template>
  <svg viewBox="0 0 520 480" width="100%" height="100%" aria-hidden="true"
    class="vision" :data-phase="phase" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <linearGradient id="fv-sea" x2=".27" y2="1">
        <stop stop-color="#deffff"/><stop offset=".19" stop-color="#5dc3c8"/>
        <stop offset=".6" stop-color="#1b5b7a"/><stop offset="1" stop-color="#102f47" stop-opacity=".6"/>
      </linearGradient>
      <radialGradient v-for="tint in ['000e19','57cddd','c282ff','c3fbf5','f94420','fff2ce']" :key="tint" :id="'fv-haze-'+tint">
        <stop :stop-color="'#'+tint"/><stop offset="1" :stop-color="'#'+tint" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="fv-gold" x2=".4" y2="1">
        <stop stop-color="#ffffcb"/><stop offset=".42" stop-color="#ecc180"/>
        <stop offset=".7" stop-color="#99602e"/><stop offset="1" stop-color="#ffe3a3"/>
      </linearGradient>
      <linearGradient id="fv-wing" x2="1" y2=".3">
        <stop stop-color="#a2ebe3" stop-opacity="0"/><stop offset=".54" stop-color="#eeffed"/>
        <stop offset="1" stop-color="#a4e0d8" stop-opacity=".08"/>
      </linearGradient>
      <path id="fv-spark" d="M0 -16L2 -2 12 0 2 2 0 16 -2 2 -12 0 -2 -2Z" fill="#fffcd6"/>
      <g id="fv-ripples" fill="none" stroke="url(#fv-wing)">
        <ellipse rx="174" ry="22" stroke-width="3"/>
        <ellipse rx="202" ry="28" stroke-dasharray="151 22 72 31" />
        <ellipse rx="120" ry="13" stroke-width="4" stroke-dasharray="94 10 55 26"/>
      </g>
    </defs>
    <ellipse cx="260" cy="422" rx="206" ry="32" fill="url(#fv-haze-000e19)"  opacity=".87"/>
    <g :opacity=".73 + remaining * .27">
      <g v-if="name === '残损护山阵'">
        <path d="M55 366 Q62 97 220 64 L255 112 243 155 281 126 258 61 Q453 78 465 365"
          fill="#f9bd5420" stroke="url(#fv-gold)" stroke-width="5" class="glint"/>
        <path d="M67 358Q77 147 202 81L240 115 222 177 298 129 274 72Q437 106 454 359"
          fill="none" stroke="#ffe2a5" stroke-dasharray="39 4 6 4"/>
        <g fill="url(#fv-gold)" opacity=".48">
          <path d="M56 334L122 228 138 246 180 163 197 210 217 199 254 301Z"/>
          <path d="M330 251L378 178 398 244 411 228 467 352 306 359Z"/>
        </g>
        <image :href="'/art/horizon-cinema/cloud.webp'" x="66" y="10" width="390" height="390" opacity=".75"/>
        <path d="M144 326L220 217 237 245 288 140 314 208 325 191 388 329Z" fill="#385454" stroke="#efd796" stroke-width="3"/>
        <path d="M288 140L272 214 291 205 245 306 276 273 273 301 318 252 299 242 314 208Z" fill="url(#fv-gold)"/>
        <image :href="'/art/conclave/spirit-array-stone-v1.webp'" x="70" y="120" width="380" height="380"/>
        <path d="M220 64L255 112 243 155 273 180 241 211 250 236 270 275 261 313 238 336 M241 211L178 192 149 157M273 180L348 157 360 116 405 131"
          fill="none" stroke="#fff6bf" stroke-width="3" class="glint current"/>
        <use href="#fv-spark" x="240" y="211"/>
      </g>

      <g v-else-if="name === '落剑残意'">
        <ellipse cx="265" cy="273" rx="180" ry="155" fill="url(#fv-haze-57cddd)" opacity=".6" />
        <g transform="translate(244 410) scale(.89)">
          <g v-for="angle in [-83,-63,-23,-3,-43]" :key="angle" :transform="'rotate('+angle+')'">
            <g :opacity="angle === -43 ? 1 : .47" :transform="angle === -43 ? '' : 'scale(.78)'">
              <path d="M0 0L218 -240 199 -184Z" fill="url(#fv-wing)" opacity=".65"/>
              <image class="blade" :href="'/art/items/sword.webp'" x="-14" y="-317" width="330" height="330"/>
            </g>
          </g>
          <g class="glint">
            <path v-for="angle in [-66,-32,0,31,60]" :key="angle"
              :transform="'rotate('+angle+') scale('+(1-Math.abs(angle)/122)+')'"
              d="M0 13L-16 -38 -5 -89 14 -50Z M0 13L-5 -89" fill="url(#fv-sea)" stroke="#b6fdff" stroke-width="2"/>
            <use href="#fv-spark" transform="translate(0 -27) scale(2)"/>
          </g>
        </g>
      </g>

      <g v-else-if="name === '回风阵'">
        <path d="M104 117Q172 324 250 418Q232 373 355 252L433 99Q274 191 104 117"
          fill="url(#fv-wing)" opacity=".36"/>
        <g v-for="i in 6" :key="i" :transform="'translate('+(230+Math.sin(i)*40)+' '+(437-54*i)+') rotate('+(17-i*6)+')'">
          <g class="drift" :style="{ animationDelay: -i*.52+'s' }">
            <path d="M-66 0L0 -19 62 -7 61 9 -4 28 -66 16Z" fill="#263b39" stroke="#e1c68b"/>
            <path d="M-66 0L0 -19 62 -7 -4 12Z" fill="#718379" stroke="#f5de9b" stroke-width="2"/>
            <path d="M-13 -15L1 -8 -18 -4 -8 5 -9 18M-40 0L-4 7 40 -6" fill="none" stroke="#273c40" stroke-width="3"/>
          </g>
        </g>
        <image :href="'/art/horizon-cinema/cloud.webp'" x="30" y="-99" width="440" height="440" opacity=".5"/>
        <g v-for="i in 9" :key="i" :transform="'translate('+(251+Math.sin(i)*22)+' '+(452-i*39)+') rotate(-13) scale('+(i+1)/10+')'">
          <path d="M-165 -63 C-364 1 17 55 195 -13 Q265 -46 103 -60 C362 -41 112 93 -127 37 Q-302 -9 -165 -63" fill="url(#fv-wing)"/>
          <path d="M-175 -59C-362 42 146 66 202 -16" fill="none" stroke="#effbcd" stroke-width="3" class="current"/>
          <path :transform="'translate('+(i%2 ? -172 : 147)+' -16) rotate('+(i*28)+')'" fill="url(#fv-gold)" d="M0 0Q-9 -27 41 -16Q28 7 0 0"/>
        </g>
      </g>

      <g v-else-if="name === '沉井水镜'">
        <use href="#fv-ripples" x="260" y="411"/>
        <g class="drift">
          <path id="fv-surface" d="M261 408C71 391 65 76 243 44C449 24 460 377 261 408Z" fill="url(#fv-sea)" stroke="#b0f6eb" stroke-width="6" class="glint"/>
          <clipPath id="fv-window"><use href="#fv-surface"/></clipPath>
          <image :href="'/art/secret-realms/under-current.webp'" clip-path="url(#fv-window)" x="87" y="37" width="350" height="380" opacity=".65" preserveAspectRatio="xMidYMid slice"/>
          <g clip-path="url(#fv-window)">
            <image href="/art/secret-realms/sky-fault.webp" x="88" y="32" width="350" height="156" opacity=".78" preserveAspectRatio="xMidYMax slice"/>
            <image href="/art/secret-realms/sunken-palace.webp" x="81" y="-371" width="354" height="188" transform="scale(1 -1)" opacity=".92" preserveAspectRatio="xMidYMid slice"/>
            <ellipse cx="260" cy="182" rx="168" ry="8" fill="url(#fv-wing)"/>
            <path d="M124 360 369 60M170 364 388 97" stroke="#eaffff" stroke-width="17" opacity=".14"/>
          </g>
          <path d="M99 182H433M135 196H370M156 242H337M209 261H391M136 289H303M211 317H372"
            stroke="url(#fv-wing)" stroke-width="4" class="current"/>
          <path d="M233 41C72 110 120 367 246 403C123 367 39 111 233 41M279 402C404 359 392 119 344 83C445 194 404 368 279 402" fill="#bbffff"/>
          <path d="M212 52C17 125 154 427 273 410S492 126 300 48" fill="none" stroke="#99ecf4" stroke-width="3" class="current"/>
          <use href="#fv-spark" x="388" y="176"/><use href="#fv-spark" x="164" y="95"/>
        </g>
      </g>

      <g v-else-if="name === '试法阵'">
        <defs>
          <radialGradient id="fv-moon" cx=".3" cy=".35" r=".7">
            <stop stop-color="#ffffe7"/><stop offset=".63" stop-color="#d2ece5"/>
            <stop offset=".9" stop-color="#87a6b1"/><stop offset="1" stop-color="#445771"/>
          </radialGradient>
          <clipPath id="fv-shard">
            <path d="M0 0L-14 -40 3 -54 -17 -97 0 -145A145 145 0 0 1 125.57 72.5L91 34 45 30 42 8Z"/>
          </clipPath>
        </defs>
        <g transform="translate(260 238) rotate(28)">
          <path d="M0 -196L169 98H-169ZM0 196L169 -98H-169Z" stroke="url(#fv-gold)" fill="none" stroke-width="2" class="glint current"/>
          <g v-for="i in 3" :key="i" :transform="'rotate('+(i*120-150)+')'">
            <g :transform="phase === 'impact' ? 'translate(6 -3)' : 'translate(24 -13)'">
              <g clip-path="url(#fv-shard)">
                <circle r="145" fill="url(#fv-moon)"/>
                <image :href="'/art/secret-realms/tide-eye.webp'" x="-86" y="-152" width="245" height="242" opacity=".42" preserveAspectRatio="xMidYMid slice"/>
                <path d="M-23 -110Q32 -147 49 -83T108 -101M11 -31Q52 -68 88 -36T165 -75M93 59Q71 25 159 -2" stroke="#7eb2b8" stroke-width="21" opacity=".32" fill="none"/>
                <path d="M-46 -96Q103 -123 140 7M-52 -121Q66 -154 140 -42M5 -39Q89 29 156 -52"
                  stroke="#fffce6" stroke-width="5" opacity=".37" fill="none"/>
              </g>
              <path d="M0 0L-14 -40 3 -54 -17 -97 0 -145A145 145 0 0 1 125.57 72.5L91 34 45 30 42 8Z" stroke="#ffebba" fill="none" stroke-width="3"/>
              <path d="M35 -121A126 126 0 0 1 119 41M31 -125A129 129 0 0 1 123 40" stroke="#8c652f" fill="none" stroke-width="2" stroke-dasharray="35 4 4 4"/>
              <g transform="translate(66 -38) rotate(-30)">
                <path d="M-47 0L-17 -10 0 -35 17 -10 47 0 17 10 0 35 -17 10Z" stroke="#724427" fill="url(#fv-gold)" stroke-width="2"/>
                <circle r="13" fill="#2f5264" stroke="#fffcca" stroke-width="3"/>
                <use href="#fv-spark" class="glint"/>
              </g>
            </g>
          </g>
        </g>
      </g>

      <g v-else-if="name === '照玄阵眼'">
        <g transform="translate(260 400) scale(1 .26) rotate(45)" fill="none" stroke="url(#fv-gold)" class="glint">
          <rect x="-143" y="-143" width="286" height="286" stroke-width="5"/>
          <rect x="-131" y="-131" width="262" height="262" stroke-width="9" stroke-dasharray="46 6 6 6"/>
          <path v-for="i in 4" :key="i" :transform="'rotate('+i*90+')'" d="M-105 10V-104H22V-76H-39V-31H-75V-71M-8 -43V-10H-46" stroke-width="11"/>
        </g>
        <g v-for="i in [-1,1]" :key="i" :transform="'translate(260 0) scale('+i+' 1)'">
          <path d="M100 392L191 103L221 114L127 390M40 403L82 169L-33 214L-17 418" fill="url(#fv-gold)" opacity=".26"/>
          <path d="M80 319Q205 310 202 108M121 377Q204 296 215 140" stroke="url(#fv-gold)" fill="none" stroke-width="5" stroke-dasharray="4 10" class="current"/>
          <path d="M202 55L227 128 202 184 179 128Z M202 55V184L185 126Z" fill="#774375" stroke="url(#fv-gold)" stroke-width="4"/>
          <use href="#fv-spark" x="202" y="125" class="glint"/>
        </g>
        <g class="press">
          <ellipse cx="260" cy="218" rx="218" ry="182" fill="url(#fv-haze-c282ff)" opacity=".65" />
          <image href="/art/treasures/seal.webp" x="83" y="17" width="354" height="354"/>
          <use href="#fv-spark" x="249" y="329" class="glint"/>
        </g>
      </g>

      <g v-else-if="name === '逆流'">
        <defs>
          <clipPath id="fv-foam">
            <rect x="0" y="194" width="440" height="133"/>
          </clipPath>
          <g id="fv-spray" clip-path="url(#fv-foam)">
            <image :href="'/art/nascent-journey/sluice-tide.webp'" width="440" height="440"/>
          </g>
        </defs>
        <g class="surge">
          <path id="fv-wall" d="M452 401Q488 108 303 66Q195 31 129 118Q49 141 64 247Q99 181 176 213Q235 230 195 299Q157 359 41 387Q204 445 452 401"
            fill="url(#fv-sea)" stroke="#92d9dd" stroke-width="3"/>
          <clipPath id="fv-roll"><use href="#fv-wall"/></clipPath>
          <image :href="'/art/secret-realms/tide-eye.webp'" clip-path="url(#fv-roll)" width="490" height="430" opacity=".41" preserveAspectRatio="xMidYMid slice"/>
          <g fill="none">
            <path v-for="i in 11" :key="i" :d="'M'+(461-i*18)+' 401C'+(441-i*10)+' '+(96+i*23)+' '+(259+i*12)+' '+(3+i*9)+' '+(147+i*7)+' '+(113+i*7)"
              :stroke="i%2 ? '#a0ebde' : '#103f61'" :stroke-width="i%3 ? 2 : 6" opacity=".73" class="current"/>
            <path d="M184 362C313 284 245 131 97 179M175 343C304 240 190 169 124 187M102 374Q283 314 211 240"
              stroke="#befbf4" stroke-width="5"/>
          </g>
          <use href="#fv-spray" transform="translate(205 102) rotate(-16) scale(.83) translate(-220 -270)"/>
          <use href="#fv-spray" transform="translate(319 112) rotate(38) scale(.58) translate(-220 -270)"/>
          <use href="#fv-spray" transform="translate(145 168) rotate(-31) scale(.56) translate(-220 -270)"/>
          <path d="M453 409Q395 331 353 309L369 345Q309 305 259 324Q288 337 296 356Q246 350 215 331Q133 397 65 384Q231 440 433 409Z" fill="url(#fv-sea)"/>
          <path d="M458 411Q389 373 382 350Q343 367 298 346Q344 419 184 353Q233 397 85 393Q235 454 458 411Z" fill="url(#fv-wing)"/>
          <g fill="#e4fff9">
            <circle v-for="i in 37" :key="i" :cx="143+Math.cos(i*3.7)*(72+i*1.36)" :cy="168+Math.sin(i*3.7)*(94+i*1.18)" :r="i%5+1"/>
          </g>
        </g>
        <use href="#fv-ripples" x="265" y="414"/>
        <use href="#fv-spray" transform="translate(37 109)"/>
        <use href="#fv-spray" transform="translate(72 199) rotate(-12 120 181) scale(.62)" opacity=".85"/>
      </g>

      <g v-else-if="name === '回脉劫'">
        <ellipse cx="258" cy="264" rx="214" ry="196" fill="url(#fv-haze-c3fbf5)" />
        <use href="#fv-ripples" x="260" y="420"/>
        <g transform="translate(520 0) scale(-1 1)">
          <image :href="heroPoseArt(game,'meditate')" x="11" y="-56" width="498" height="498" opacity=".84" style="filter: grayscale(.8) sepia(.25) hue-rotate(135deg)"/>
          <g v-for="(d,i) in veins" :key="i" fill="none">
            <path :d="d" stroke="#202437" stroke-width="11" opacity=".7"/>
            <path :d="d" :stroke="['#ff6858','#4de8fd','#f2b540'][i]" stroke-width="7" class="glint"/>
            <path :d="d" stroke="#fffde8" stroke-width="3" class="current"/>
            <circle v-for="j in 3" :key="j" :cx="i === 0 ? [269,260,257][j-1] : (i === 1 ? 231 : 285) + (i===1 ? -1 : 1)*[0,35,70][j-1]"
              :cy="i===0 ? [191,224,261][j-1] : [240,271,325][j-1]" r="5" stroke="#d79f5a" fill="#fffacb"/>
          </g>
          <ellipse cx="258" cy="248" rx="72" ry="110" fill="url(#fv-haze-f94420)"  class="hurt"/>
          <path transform="translate(66 71) scale(.75)" d="M230 199L254 232 266 219 259 252 294 224 263 266 262 248 241 276 249 242Z" fill="#ffdfaf" stroke="#ed694f" stroke-width="2"/>
          <use href="#fv-spark" transform="translate(259 311) scale(1.8)" class="glint"/>
        </g>
        <path d="M60 401Q194 431 459 410M76 423Q246 451 420 431" fill="none" stroke="url(#fv-wing)" stroke-width="3"/>
      </g>
    </g>
    <ellipse v-if="phase === 'impact'" :key="turn" cx="249" cy="244" rx="222" ry="204" fill="url(#fv-haze-fff2ce)"  class="hit"/>
  </svg>
</template>

<style scoped>
.vision { display: block; pointer-events: none; }
.glint { filter: drop-shadow(0 0 5px #ffc971ab); }
.current { stroke-dasharray: 74 6 2 6; }
.hit { opacity: .32; }
[data-phase="open"] .glint { filter: none; opacity: .55; }
[data-phase="lead"] .glint, [data-phase="wave"] .glint { filter: drop-shadow(0 0 10px #ffca67) brightness(1.22); }

@media (prefers-reduced-motion: no-preference) {
  .current { animation: trace 3s linear infinite; }
  .drift, .press { animation: drift 3.6s ease-in-out infinite alternate; }
  .surge { animation: surge 2.5s ease-in-out infinite alternate; }
  .hurt { animation: pulse 1.4s ease-out infinite; }
  [data-phase="impact"] .press { animation: fall .38s ease-out; }
  [data-phase="impact"] .blade { animation: stab .36s ease-out; }
  [data-phase="impact"] .surge { animation: rush .42s ease-out; }
  [data-phase="impact"] .current, [data-phase="wave"] .current { animation-duration: .65s; }
  .hit { animation: pulse .45s ease-out forwards; }
  @keyframes trace { to { stroke-dashoffset: -88; } }
  @keyframes drift { to { transform: translateY(-10px); } }
  @keyframes surge { to { transform: translate(-10px, -5px); } }
  @keyframes pulse { from { opacity: .87; } to { opacity: 0; } }
  @keyframes fall { 45% { transform: translateY(40px); } }
  @keyframes stab { 45% { transform: translate(-14px,14px); } }
  @keyframes rush { 45% { transform: translateX(-31px); } }
}
</style>
