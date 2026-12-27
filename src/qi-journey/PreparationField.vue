<script setup lang="ts">
import { computed, ref } from "vue";
import type { State } from "../core";
import { actorAppearance, heroArt, sceneSpeakerArt } from "../presentation/art";

import { orbitPath } from "./orbit-path";
import { preparationRoutes, type PreparationRoute } from "./preparation";

const props = defineProps<{ game: State; route: PreparationRoute; busy: boolean; landed: boolean }>();
const step = computed(() => props.game.qiJourney.preparations[0]![props.route]);
const path = computed(() => orbitPath(props.game));
const practice = ref(0);
const active = computed(() => props.landed || !!practice.value);
const actor = computed(() => actorAppearance(heroArt(props.game),
  !active.value ? "idle" : props.route === "sect" ? "attack" : "guard", 1));
const scene = computed(() => ({
  medicine: { object:"捻动草尖", clue:"脚边两簇草，相隔数尺，叶脉却一同发亮。", result:"指尖一松，远处那簇草也跟着低了头。" },
  sect: { object:"隔桩试鸣铜铃", clue:"桩后系着四枚铜铃。正面出剑，碰不到铃舌。", result:"剑气去而复返。最远的一枚铃先响了。" },
  wander: { object:"听两阵风", clue:"石缝里，几片碎叶来回打着旋。", result:"叶子停在半空。你迈出一步，风才从身后追上来。" },
})[props.route]);
</script>

<template>
  <div class="field preparation-field" :class="[route, { active }]" aria-label="山道历练现场">
    <div :key="practice" class="performance" aria-hidden="true">
      <img class="hero" :class="{ flip: actor.flipX }" :src="actor.src" alt="" />
      <svg v-if="route === 'sect'" class="bells" viewBox="0 0 200 210">
        <path fill="#603f2c" stroke="#b69059" stroke-width="3" d="M89 205V6h22v199zM9 22h182v12H9z"/>
        <g v-for="n in 4" :key="n" :transform="'translate('+[24,62,137,175][n-1]+',34)'">
          <g class="bell" :style="{'--delay': (4-n)*95+'ms'}">
            <path d="M0 0v37" stroke="#802e27" stroke-width="4"/>
            <circle cy="61" r="6" fill="#b68142"/>
            <path d="M-16 60q5-5 5-15a11 11 0 0 1 22 0q0 10 5 15Z" fill="#ad7137" stroke="#f4d189" stroke-width="2"/>
            <path d="M-10 54H10M-6 47q1-6 4-7" stroke="#ffe5ac" fill="none" stroke-width="2"/>
          </g>
        </g>
      </svg>
      <template v-else-if="route === 'medicine'">
        <img v-for="n in 2" :key="n" class="herb" :style="{'--i':n}" src="/art/qi-progression/dew-herb.webp" alt="" />
      </template>
      <div v-else class="wind">
        <i v-for="n in 9" :key="n" :style="{'--i':n}" />
      </div>
      <i v-if="active" class="pulse" />
    </div>
    <div v-if="route === 'medicine' && step < 2" class="scout">
      <img :src="sceneSpeakerArt.许照岚" alt="许照岚" />
      <p aria-live="polite"><b>许照岚</b>
        {{ !game.qiJourney.people.scout ? '嘘，别踩。瞧，泥里这几道爪印还带着水呢。我叫许照岚，也来采药。' :
          step ? '我在对岸接你。过了涧，药篓可得自己护好了。' :
          '这页借你。灵貂爱绕到下风口，草尖往哪儿偏，你就往哪儿听。' }}
      </p>
    </div>
    <div v-if="path?.route === route" class="reading">
      <p aria-live="polite">{{ step ? path.discovery : practice ? scene.result : scene.clue }}</p>
      <button v-if="!step" :disabled="busy" @click="practice++">
        {{ scene.object }}<small>{{ practice ? '再试一次' : '初试小周天' }} · 不耗月与物资</small>
      </button>
    </div>
    <p v-else-if="landed" class="reading" role="status">{{ game.qiJourney.last }}</p>
    <p v-else-if="step" class="reading">{{ preparationRoutes[route].steps[step] }}</p>
  </div>
</template>

<style scoped>
.field,.performance { position:absolute; inset:0; pointer-events:none; }
.field { --glow:#c4fafa; }
.sect { --glow:#ffe4a7; }
.medicine { --glow:#d4ff9e; }
.reading { position:absolute; bottom:48%; left:17%; width:min(34%,26rem); margin:0; padding:10px 14px; line-height:1.6; background:linear-gradient(110deg,#11211df5,#21382fe8); border:1px solid #bda772; color:#faf2d8; border-radius:4px; }
.reading p { margin:0 0 6px; }
.reading button { pointer-events:auto; width:100%; padding:6px; color:var(--glow); background:#234839; border:1px solid #ac9c66; font:inherit; cursor:pointer; }
.reading button:hover:enabled,.reading button:focus-visible { background:#38604a; border-color:#ffda89; }
.reading button:disabled { opacity:.72; cursor:default; }
.reading small { display:block; color:#e7d7b6; }
.scout{position:absolute;left:42%;bottom:12%;height:32%;width:12%}
.scout img{transform:scaleX(-1);width:100%;height:100%;object-fit:contain;object-position:bottom}
.scout p{position:absolute;bottom:100%;right:-4%;width:clamp(190px,21vw,335px);padding:7px 12px;line-height:1.5;margin:0;background:#11251eeb;color:#fff4da;border-radius:6px}
.scout b{color:#ffda87;margin-right:6px}
.medicine:has(.scout) .reading{bottom:48%;left:11%;width:20%}
.hero { position:absolute; left:17%; height:32%; bottom:12%; filter:drop-shadow(0 5px 4px #18181088); }
.flip { transform:scaleX(-1); }
.bells { position:absolute; width:15%; left:36%; bottom:12%; filter:drop-shadow(0 4px 5px #1a0d0777); }
.herb { position:absolute; width:7%; left:calc(24% + 6% * var(--i)); bottom:calc(8% + 2% * var(--i)); transform-origin:bottom; }
.wind { position:absolute; left:32%; bottom:14%; width:18%; height:25%; }
.wind i { position:absolute; left:calc(26% + 4% * var(--i)); bottom:calc(9% * var(--i)); width:9%; aspect-ratio:2.5; border-radius:90% 0; background:linear-gradient(165deg,#f1ce73,#717735); filter:drop-shadow(0 1px 2px #37250c); animation:gust 1.8s ease-in-out infinite alternate; animation-delay:calc(-740ms * var(--i)); }
.active .wind { animation:stillness 1750ms ease both; }
.active .wind i { animation-play-state:paused; }
.active .bell { animation:ring 900ms var(--delay) ease both; }
.active .herb { animation:bow 680ms ease both; animation-delay:calc(var(--i) * 190ms); }
.active.wander .hero { animation:step 1100ms ease both; }
.pulse { position:absolute; left:19%; bottom:10%; width:13%; aspect-ratio:1; border-radius:50%; border:4px double var(--glow); filter:drop-shadow(0 0 5px var(--glow)); animation:flow 1200ms ease both; }
@keyframes ring { 25% { transform:rotate(-22deg) } 62% { transform:rotate(11deg) } }
@keyframes bow { to { transform:rotate(58deg); } }
@keyframes stillness { 0%,60% { transform:none; } to { transform:translateX(-72%); opacity:.2; } }
@keyframes gust { from { transform:translate(-220%,120%) rotate(-40deg); } to { transform:translate(70%,-180%) rotate(160deg); } }
@keyframes step { from { translate:0; } to { translate:75%; } }
@keyframes flow { from { transform:scale(.35); } 65% { transform:translate(140%,18%) scale(1,.4); } to { transform:translate(0) scale(.3); opacity:0; } }
@media (prefers-reduced-motion:reduce) {
  .field *,.field .wind i { animation:none; }
  .pulse { display:none; }
  .active .hero { filter:drop-shadow(0 0 8px var(--glow)); }
  .active .herb { transform:rotate(58deg); }
  .active .bell { animation:none; }
}
</style>
