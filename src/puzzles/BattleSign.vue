<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { battleSign } from "./battle-sign";

const props = defineProps<{ game: State }>();
const sign = computed(() => battleSign(props.game));
</script>

<template>
  <template v-if="sign">
    <span class="binding" :class="{ warning: sign.kind === 'backlash' }">
      {{ sign.name }}<template v-if="sign.thunder && sign.left && sign.turn < 2"> · {{ sign.turn ? "下合落雷" : "第三合落雷" }}</template>
      <template v-else-if="sign.left"> · {{ sign.left === 2 ? "两合" : "本合" }}</template>
    </span>
    <svg :key="sign.name" class="water-sign" :class="[sign.kind, { ebb: sign.turn === 1 && !sign.thunder, charged: sign.thunder && sign.left }]"
      :data-binding="sign.kind" viewBox="0 0 400 210" preserveAspectRatio="none"
      fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <g v-if="sign.kind === 'backlash'">
        <path class="sweep" d="M353 73Q282 65 240 110L225 99 152 153 135 142 36 164M333 91Q281 89 243 123L226 115 155 167"/>
        <path v-for="i in 7" :key="i" class="spray" fill="currentColor"
          :transform="`translate(${45*i} ${70 + i%3*31}) rotate(${-13*i})`" d="M-15 0 3-2 9 1 3 2Z"/>
      </g>
      <g v-else-if="sign.kind === 'keeper'">
        <g v-for="angle in [0,180]" :key="angle" :transform="`rotate(${angle} 200 105)`">
          <path class="sweep" d="M118 105 200 23 282 105M133 105 200 38 267 105"/>
          <path class="jade" d="M163 105 200 59 237 105 200 84Z"/>
          <path d="M176 105 200 122 224 105"/>
        </g>
      </g>
      <g v-else-if="sign.kind === 'split'">
        <path class="sweep" d="M99 26 156 55 123 96 212 112 147 182 204 196M310 20 249 47 269 85 188 104 252 160 221 190"/>
        <g v-for="i in 5" :key="i" :transform="`translate(${196 + i%2*10} ${26 + i*28})`">
          <path class="jade" d="M0-20 36-7 21 1 10-4 0 12-10-4-21 1-36-7Z"/>
        </g>
      </g>
      <g v-else-if="sign.kind === 'mark'">
        <path class="sweep" d="M85 135 200 25 315 135 126 76 274 76ZM85 135Q200 115 315 135"/>
        <path v-for="pt in ['85 135','200 25','315 135','126 76','274 76']" :key="pt"
          :transform="'translate('+pt+')'" fill="currentColor" d="M0-16 3-3 13 0 3 3 0 16-3 3-13 0-3-3Z"/>
        <path opacity=".7" d="M85 140 175 154M315 141 201 153M183 168H225M196 183H204"/>
      </g>
      <g v-else-if="sign.kind === 'protect' || sign.kind === 'thunder'">
        <g v-if="sign.kind === 'protect' && !sign.thunder">
          <path class="jade" d="M200 20Q266 123 200 125Q134 123 200 20Z"/>
          <path d="M190 64Q167 109 201 116Q180 105 190 64Z" fill="#bcfff7"/>
        </g>
        <path v-if="!sign.thunder || !sign.left" class="sweep" d="M108 199C390 164 268 154 168 138S113 86 197 80M266 193C30 172 166 156 246 132S292 86 224 76"/>
      </g>
      <g v-else>
        <path class="tide" d="M59 116C-27 181 392 190 361 121Q354 108 320 106C397 126 310 168 160 155Q14 147 59 116Z"/>
        <path class="sweep" d="M102 105C-151 176 272 228 383 155M240 192Q366 175 368 150"/>
        <g v-if="sign.kind === 'spring'">
          <path class="tide" d="M46 65C127 149 347 141 344 70C375 154 104 163 46 65Z"/>
          <path class="sweep" d="M348 45C312 108 186 86 128 133S278 172 303 156M65 78Q41 113 215 127"/>
          <path v-for="i in 4" :key="i" class="jade"
            :transform="`translate(${i*75+11} ${136 - (i-2.5)**2*9})`" d="M0-11 7 0 0 11-7 0Z"/>
        </g>
        <g v-else-if="sign.kind === 'well'">
          <g v-for="i in 3" :key="i" :transform="`translate(${200+(i-2)*90} ${i===2?104:77}) rotate(${(i-2)*25})`">
            <ellipse class="jade" rx="24" ry="47"/>
            <ellipse rx="19" ry="39"/>
            <path d="M-16 9 15-13M-9 15 10 1"/>
          </g>
        </g>
        <g v-else-if="sign.kind === 'pool'">
          <path class="sweep" d="M45 58Q200 207 355 58M120 85Q200 180 280 85"/>
          <path class="jade" d="M159 60A42 42 0 1 0 241 60Q200 128 159 60Z"/>
          <path v-for="i in 6" :key="i" :transform="`translate(${i*46+39} 137)`" d="M0-15V15"/>
        </g>
        <g v-else-if="sign.kind === 'shell'">
          <path v-for="i in 3" :key="i" class="tide"
            :transform="`translate(${i*82+36} ${i===2?150:131})`" d="M-40 8Q-18-54 12-81L1-59 29-77Q-14-24-18 7Z"/>
        </g>
        <g v-else>
          <path class="tide" d="M342 136Q214 181 90 24C172 163 288 168 342 136Z"/>
          <path class="sweep" d="M287 146Q161 126 145 41Q157 86 228 91M250 54 167 115 252 86"/>
        </g>
        <g v-for="i in 12" :key="i" :transform="`translate(${26+i*27} ${38+i%5*19})`">
          <path class="spray" :style="{ animationDelay: (i % 4) * 65 + 'ms' }" d="M0 0Q4 14 1 10T0 0" />
        </g>
      </g>
      <g v-if="sign.thunder" stroke="#fff4d6">
        <path v-if="!sign.left" d="M322 14 212 66 246 67 159 111 193 113 94 178 217 118 184 116 280 60 237 60Z" fill="#fff1ba"/>
        <g v-else-if="sign.turn < 2" class="charge" fill="none">
          <path class="arc" d="M32 116 68 109 82 97 127 99 113 91 160 92 207 66 196 88 235 77 271 83 318 68"/>
          <path d="M82 97 75 83 54 76 48 66M159 92 153 119 177 124 148 147 151 161M196 88 226 114 273 111 285 131M235 77 246 58 277 47"/>
          <path v-if="sign.turn" class="arc" d="M62 141 92 152 148 147 123 160 195 150 213 120 226 114 211 104 282 104 306 84 344 82 369 56"/>
          <path v-if="sign.turn" d="M195 150 255 154 282 179 321 188M282 104 290 123 330 132 367 131M207 66 196 48 211 24 245 12"/>
        </g>
        <g v-else class="bolt" fill="none">
          <path class="arc" d="M317 0 287 26 250 36 263 40 199 77 214 82 140 117 207 107 183 134 255 124 292 142 324 137 385 158"/>
          <path class="arc" d="M25 111 79 105 94 116 140 117 133 136 166 139 183 134"/>
          <path d="M287 26 320 39 338 36 373 46M250 36 201 35 175 51 165 45 128 52M199 77 151 80 128 68 112 73 54 64M214 82 251 81 288 67 284 86 309 81 367 104M140 117 117 149 90 153 48 179M183 134 206 152 189 167 208 186M255 124 284 109 333 123 357 119"/>
          <ellipse cx="208" cy="183" rx="110" ry="8" opacity=".64"/>
          <ellipse cx="208" cy="183" rx="63" ry="5"/>
        </g>
      </g>
    </svg>
  </template>
</template>

<style scoped>
.binding {
  color:#abffe8; border-left:1px solid #efcf868a; margin-left:.85em; padding-left:.85em;
  white-space:nowrap; display:inline-block;
}
.warning {color:#ffb88d}
.water-sign {
  position:absolute; pointer-events:none; left:57%; width:39%; height:28%; bottom:23%;
  color:#afffee; filter:drop-shadow(0 1px 2px #063538) drop-shadow(0 0 5px #1fffd481);
  stroke-linejoin:round; stroke-linecap:round; z-index:1;
  transform-origin:50% 75%;
}
.water-sign.ebb {opacity:.72}
.water-sign.ebb .spray {opacity:0}
.water-sign.backlash {left:32%;bottom:34%;color:#ffbd87;filter:drop-shadow(0 0 4px #d0370d)}
.water-sign.sluice {left:43%;bottom:28%;height:34%}
.water-sign.well {left:52%;bottom:28%}
.water-sign.pool, .water-sign.shell {bottom:26%;height:29%}
.water-sign:is(.split,.mark,.protect,.thunder,.keeper) {left:34%;bottom:28%;width:24%;height:31%}
.water-sign.split {left:42%}
.water-sign:is(.split,.mark) {color:#fff5b4;filter:drop-shadow(0 0 6px #ffa632)}
.water-sign.thunder {color:#d3caff}
.charge, .bolt {filter:drop-shadow(0 0 3px #ab83ff);stroke-width:1.25}
.arc {stroke:white;stroke-width:3;filter:drop-shadow(0 0 3px #bb97ff)}
.bolt .arc {stroke-width:5}
.water-sign.charged {color:#e1d8ff;filter:drop-shadow(0 0 6px #8367fc)}
.water-sign.charged:is(.thunder,.protect) {width:34%;left:31%}
.tide {fill:#138e9970}
.jade {stroke:#ffebad;fill:#0b46549e}
.sweep {stroke-width:1.6}
@media (prefers-reduced-motion: no-preference) {
  .bolt {animation:fall .46s ease-out;transform-origin:50% 0}
  .charge .arc {animation:trace .32s ease-out}
  @keyframes fall {from {transform:scaleY(.1)} 35% {transform:scaleY(1.1);filter:drop-shadow(0 0 12px white)}}
  .binding {animation:rise .25s ease-out}
  .water-sign:not(.ebb) {animation:gather .58s ease-out}
  .water-sign:not(.ebb) .sweep {animation:trace .55s ease-out}
  .water-sign:not(.ebb) .spray {animation:splash .7s ease-out both}
  .water-sign:not(.ebb) .tide {animation:draw .68s ease-out;transform-origin:50% 70%}
  @keyframes rise {from {opacity:0;translate:0 .2em}}
  @keyframes gather {from {opacity:0;transform:scale(.72,.2)} 64% {transform:scale(1.05,1.12)}}
  @keyframes trace {from {stroke-dasharray:0 900} to {stroke-dasharray:900 900}}
  @keyframes splash {0% {opacity:0;translate:0 50px} 42% {opacity:1;translate:0 -14px} 100% {opacity:0;translate:0 32px}}
  @keyframes draw {from {transform:scaleX(.3)} 45% {transform:scaleX(1.1)}}
}
@media (max-width:850px) {
  .binding {margin-left:.35em;padding-left:.35em}
}
</style>
