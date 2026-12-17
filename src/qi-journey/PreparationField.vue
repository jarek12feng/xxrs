<script setup lang="ts">
import { computed, ref } from "vue";
import type { State, Intent } from "../core";
import { actorAppearance, heroArt } from "../presentation/art";
import MountainCart from "../short-loop/MountainCart.vue";
import { orbitPath, orbitPrice } from "./orbit-path";
import { preparationRoutes, type PreparationRoute } from "./preparation";
import { qiError } from "./rules";

const props = defineProps<{ game: State; route: PreparationRoute; busy: boolean; landed: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const step = computed(() => props.game.qiJourney.preparations[0]![props.route]);
const path = computed(() => orbitPath(props.game));
const practice = ref(0);
const active = computed(() => props.landed || !!practice.value);
const actor = computed(() => actorAppearance(heroArt(props.game.social.gender),
  !active.value ? "idle" : props.route === "sect" ? "attack" : "guard", 1));
const action = computed(() => `prep:${props.route}:orbit` as const);
const error = computed(() => qiError(props.game, action.value));
const scene = computed(() => ({
  medicine: { object:"捻动草尖", clue:"脚边两簇草，相隔数尺，叶脉却一同发亮。", result:"指尖一松，远处那簇草也跟着低了头。" },
  sect: { object:"以剑气轻托车轮", clue:"车轮陷进了浅辙，轮底只容得下一线剑气。", result:"剑气去而复返。车轮轻轻抬起，越过了那道浅辙。" },
  wander: { object:"听两阵风", clue:"石缝里，几片碎叶来回打着旋。", result:"叶子停在半空。你迈出一步，风才从身后追上来。" },
})[props.route]);
</script>

<template>
  <div class="field preparation-field" :class="[route, { active }]" aria-label="山道历练现场">
    <div :key="practice" class="performance" aria-hidden="true">
      <img class="hero" :class="{ flip: actor.flipX }" :src="actor.src" alt="" />
      <MountainCart v-if="route === 'sect'" class="cart" />
      <template v-else-if="route === 'medicine'">
        <img v-for="n in 3" :key="n" class="herb" :style="{'--i':n}" src="/art/qi-progression/dew-herb.webp" alt="" />
      </template>
      <div v-else class="wind">
        <i v-for="n in 9" :key="n" :style="{'--i':n}" />
      </div>
      <i v-if="active" class="pulse" />
    </div>
    <div v-if="path?.route === route" class="reading">
      <p aria-live="polite">{{ step ? path.discovery : practice ? scene.result : scene.clue }}</p>
      <button v-if="!step" :disabled="busy" @click="practice++">
        {{ scene.object }}<small>{{ practice ? '再试一次' : '初试小周天' }} · 不耗月与物资</small>
      </button>
      <button v-else :disabled="busy || !!error" @click="emit('act',{type:'qiJourney', action})">
        {{ path.name }}<small>{{ error || '耗' + orbitPrice(path) + ' · 一月' }}</small>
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
.hero { position:absolute; left:17%; height:32%; bottom:12%; filter:drop-shadow(0 5px 4px #18181088); }
.flip { transform:scaleX(-1); }
.cart { width:19%; left:36%; bottom:14%; transform:rotate(7deg); }
.herb { position:absolute; width:7%; left:calc(24% + 6% * var(--i)); bottom:calc(8% + 2% * var(--i)); transform-origin:bottom; }
.wind { position:absolute; left:32%; bottom:14%; width:18%; height:25%; }
.wind i { position:absolute; left:calc(26% + 4% * var(--i)); bottom:calc(9% * var(--i)); width:9%; aspect-ratio:2.5; border-radius:90% 0; background:linear-gradient(165deg,#f1ce73,#717735); filter:drop-shadow(0 1px 2px #37250c); animation:gust 1.8s ease-in-out infinite alternate; animation-delay:calc(-740ms * var(--i)); }
.active .wind { animation:stillness 1750ms ease both; }
.active .wind i { animation-play-state:paused; }
.active .cart { animation:lift 1350ms ease both; }
.active .herb { animation:bow 680ms ease both; animation-delay:calc(var(--i) * 190ms); }
.active.wander .hero { animation:step 1100ms ease both; }
.pulse { position:absolute; left:19%; bottom:10%; width:13%; aspect-ratio:1; border-radius:50%; border:4px double var(--glow); filter:drop-shadow(0 0 5px var(--glow)); animation:flow 1200ms ease both; }
@keyframes lift { 50% { transform:translate(0,-23%) rotate(-6deg); } to { transform:translate(-8%,0); } }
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
  .active .cart { transform:none; }
}
</style>
