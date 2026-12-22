<script setup lang="ts">
import {luPresent} from "../timeline/cultivators";
import { computed, onBeforeUnmount, ref, shallowRef, watch } from "vue";
import { explorationError, places, type State, type Place, type Intent } from "../core";
import type { ActionReceipt } from "../action-feedback";
import { characterArt } from "../presentation/art";
import SceneResponse from "../SceneResponse.vue";
import ChallengeCard from "../ChallengeCard.vue";
import ExplorationClosure from "./ExplorationClosure.vue";
import { firstRosterEnds } from "../timeline/first-roster";
import { explorationClosure } from "./closure";
import { familySearchView } from "./family-search-view";
import { useBattleSettlement } from '../scene2d/combat/battle-settlement';
import { useActorPlayback } from '../presentation/actor-action/use-actor-playback';

const props = defineProps<{ game: State; place: Place; locked: boolean; receipt?: ActionReceipt | null }>();
const emit = defineEmits<{ act: [intent: Intent]; select: [place: Place]; dossier: []; foundation: []; finishing: [active: boolean] }>();
const { holding } = useBattleSettlement('panel');
const decision = useActorPlayback<'win' | 'loss'>();
const battlefield = shallowRef<State>();
const fieldGame = computed(() => battlefield.value ?? props.game);
const step = computed(() => fieldGame.value.journey.maps[props.place]);
const scene = computed(() => familySearchView(fieldGame.value, props.place));
const closure = computed(() => explorationClosure(props.game, props.place));
const returningToTingsong = computed(() =>
  props.game.foundationJourney.location === "home" &&
  props.game.foundationJourney.ferry === 0 && props.game.adventure.road.surveyed,
);
const error = computed(() => explorationError(props.game, props.place));
const blocked = computed(() => props.locked || !!error.value);
const opponent = computed(() => props.place === "valley" || step.value !== 1 ? null : fieldGame.value.journey.encounters[props.place]);
const challengeOpen = ref(false);
watch([() => props.place, step], ([place], [previousPlace]) => {
  if (place !== previousPlace || !holding.value) challengeOpen.value = false;
});
watch(() => props.game, (next, previous) => {
  const place = props.place;
  if (!holding.value || place === 'valley') return;
  const before = previous.journey.encounters[place];
  const encounter = next.journey.encounters[place];
  const outcome = encounter?.outcome;
  if (!before || !encounter || before.attempts >= encounter.attempts || (outcome !== 'win' && outcome !== 'loss')) return;
  battlefield.value = previous;
  decision.play([{ value: outcome, durationMs: 560 }]);
});
watch(holding, active => { if (!active) battlefield.value = undefined; });
watch(() => !!decision.frame.value, active => emit('finishing', active), { flush: 'sync' });
onBeforeUnmount(() => emit('finishing', false));
function explore(approach?: "rescue" | "trace") {
  if (blocked.value) return;
  emit("act", {type:"explore", place:props.place, ...(approach ? {approach} : {})});
}
</script>

<template>
  <article class="map-card family-search" :data-family-site="place" :data-step="step" :aria-label="places[place].name + '探索操作区'">
    <div class="family-layout" :class="{ split: (!!opponent && challengeOpen) || !!closure || !!scene.context }">
      <div class="family-field" :data-decision="decision.frame.value || undefined" :style="{backgroundImage:'url('+scene.image+')'}">
        <header class="site-title"><h2>{{ step === 3 && place === 'sea' ? '陆家灯下' : places[place].name }}</h2><span>{{ step === 3 && place === 'sea' ? '守灯人的亲笔信' : scene.landmark }}</span></header>
        <template v-if="place === 'valley' && step === 1">
          <img class="gatherer" src="/art/scene2d/family-gatherer-v1.webp" alt="采药人的脚被落石压住，药篓倒在身旁" />
          <img class="trail-notes" src="/art/items/manual-herb.webp" alt="雨水正漫过旧营地的笔记" />
        </template>
        <img v-if="place === 'sea' && step === 2 && luPresent(game) && game.journey.encounters.sea?.aid === 'luchi'" class="keeper-son" :src="characterArt('luchi')" alt="在灯下收好亲笔信的陆迟" />
        <button v-if="opponent" type="button" class="blocking-traveler" :aria-label="'与' + scene.voice + '交谈'"
          :aria-expanded="challengeOpen" :disabled="!!battlefield" @click="challengeOpen = !challengeOpen">
          <img :src="opponent.kind === 'guardian' ? '/art/scene2d/shijiao-gardener-v1.webp' : characterArt('raider')" alt="" />
          <span>{{ scene.voice }}</span>
        </button>
        <img v-if="place === 'peak' && step === 2" class="ridge-map" src="/art/items/route-map.webp" alt="石壁下摊开的航图" />
        <blockquote v-if="!scene.context" class="site-line">
          <small v-if="closure || (scene.voice && (!opponent || challengeOpen))">{{ closure?.speaker || scene.voice }}</small>
          <p>{{ closure?.quote || (opponent && !challengeOpen ? scene.approach : scene.line) }}</p>
        </blockquote>
        <div v-if="!closure && !battlefield && !scene.context" class="site-actions" :class="{ fork:place === 'valley' && step === 1 }">
          <template v-if="place === 'valley' && step === 1">
            <button :disabled="blocked || game.herbs < 2" @click="explore('rescue')">到崖下救人<small>{{ game.herbs < 2 ? '尚缺灵草 ' + (2-game.herbs) + ' 株' : '灵草 2 株' }} · 一月</small></button>
            <button :disabled="blocked" @click="explore('trace')">沿足迹抢救笔记<small>一月 · 雨水将至</small></button>
          </template>
          <button v-else-if="!opponent" :disabled="blocked" @click="explore()">{{ scene.action }}<small>一月</small></button>
        </div>
      </div>
      <ChallengeCard v-if="challengeOpen && opponent && place !== 'valley'" :game="fieldGame" :place="place" :locked="locked || !!battlefield" @act="emit('act',$event)" />
      <section v-if="scene.context" class="site-aftermath letter-handoff" aria-label="守灯人交信">
        <p>{{ scene.context }}</p>
        <blockquote>
          <small>{{ scene.voice }}</small>
          <p>{{ scene.line }}</p>
        </blockquote>
        <button class="next-site" :disabled="blocked" @click="explore()">{{ scene.action }}<small>一月</small></button>
      </section>
      <div v-if="closure" class="site-aftermath">
        <ExplorationClosure :closure="closure" />
        <button v-if="place !== 'sea'" class="next-site" @click="emit('select',place === 'valley' ? 'peak' : 'sea')">{{ place === 'valley' ? '翻到雾岭古道' : '翻到雾海孤灯' }} ›</button>
        <div v-else class="letter-farewell">
          <template v-if="game.realm === 1 && !game.foundationJourney.epilogue">
            <p v-if="returningToTingsong && game.month < firstRosterEnds">陆迟母亲把回信晾在灯下，腾出桌角让你打点行囊。</p>
            <button class="next-site" :disabled="locked" @click="emit('foundation')">{{ returningToTingsong ? '回听松行前居' : '续走筑基行旅' }} ›</button>
          </template>
          <button class="next-site" @click="emit('dossier')">翻看陆迟近况 ›</button>
        </div>
        <details class="trail-record"><summary>重读这段见闻</summary><p>{{ closure.body }}</p></details>
      </div>
    </div>
    <p v-if="receipt?.scene?.place === place && step === 2 && place !== 'valley' && game.journey.encounters[place]?.outcome === 'peace'" role="status" class="passage-response">{{ receipt.scene.body }}</p>
    <details v-if="receipt?.scene?.place === place && !closure" class="trail-record"><summary>方才的经过</summary><SceneResponse text="" :receipt="receipt" /></details>
    <p v-if="!closure && error" class="site-condition">{{ error }}</p>
  </article>
</template>

<style scoped>
.letter-farewell { display:flex; flex-wrap:wrap; align-items:baseline; gap:8px; padding:6px 16px 8px; }
.letter-farewell p { flex-basis:100%; margin:0 0 3px; line-height:1.6; color:#e0d5bc; }
.letter-farewell .next-site { margin:0; }
.passage-response { margin:0; padding:8px 16px; border-left:2px solid #ab9866; background:#23392e; color:#f0e2c2; }
.family-search.map-card{margin:8px 0 0;padding:0;border:1px solid #8d806054;background:#142720;border-radius:3px;overflow:hidden;color:#ece4cd}
.site-aftermath{min-width:0;background:#20342b;color:#ede2c8}
.letter-handoff{padding:16px;line-height:1.65}
.letter-handoff > p{margin:0}
.letter-handoff blockquote{margin:14px 0;padding:8px 13px;border-left:2px solid #bf9d64;background:#10251d}
.letter-handoff blockquote p{margin:0}
.letter-handoff .next-site{margin:0}
.site-aftermath:not(.letter-handoff) > .next-site{margin-inline:16px}
.family-field{position:relative;isolation:isolate;min-height:clamp(285px,55dvh,580px);background-size:cover;background-position:center 60%}
.family-field::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(155deg,#17231b91,transparent 35%),linear-gradient(0deg,#091a19a8,transparent 43%);z-index:-1}
.site-title{position:absolute;top:5%;left:4%;margin:0;padding:0;color:#fff0d0;text-shadow:0 2px 5px #111e17;display:grid;gap:2px}
.site-title h2{margin:0;font:600 clamp(20px,2.25vw,38px)/1.2 'Songti SC',serif}
.site-title span{font-size:13px;letter-spacing:.1em}
.site-line{position:absolute;left:4%;bottom:4%;max-width:min(58%,470px);margin:0;padding:8px 13px;border-left:2px solid #bf9d64;background:#10251de6;line-height:1.6}
.site-line p{margin:0;color:#eee6d3;font-family:'Songti SC',serif}
.family-search .site-line small{color:#dec38c;font-size:.8em}
.site-actions{position:absolute;right:5%;bottom:9%;display:flex;gap:10px;align-items:end}
.site-actions.fork{left:28%;right:8%;bottom:35%;justify-content:space-between}
.family-search :is(.site-actions button,.next-site){display:grid;gap:2px;text-align:left;background:#193329ee;border:1px solid #c6b282;border-radius:2px;color:#fff0d0;padding:8px 12px;box-shadow:0 3px 8px #0a130f60;font:600 15px/1.4 'Songti SC',serif;cursor:pointer}
.family-search :is(.site-actions,.letter-handoff) small{color:#d5cbb1;font:400 12px/1.3 sans-serif}
.family-search :is(.site-actions button,.next-site):disabled{opacity:.75;cursor:default}
.family-search :is(.site-actions button,.next-site):focus-visible{outline:3px solid #f4da95;outline-offset:3px}
.keeper-son,.gatherer,.trail-notes,.blocking-traveler,.ridge-map{position:absolute;pointer-events:none;filter:drop-shadow(0 4px 3px #10191569)}
.gatherer{left:21%;bottom:20%;height:29%;max-width:27%;object-fit:contain}
.trail-notes{left:74%;bottom:26%;width:9%;transform:rotate(-10deg) scaleY(.65)}
.blocking-traveler{height:48%;aspect-ratio:2/3;left:51%;bottom:13%;max-width:28%;pointer-events:auto;cursor:pointer;background:none;border:0;padding:0}
.blocking-traveler img{display:block;height:100%;width:100%;object-fit:contain}
.blocking-traveler span{position:absolute;bottom:0;left:50%;transform:translateX(-50%);visibility:hidden;white-space:nowrap;background:#132b24;color:#f5e7bd;padding:2px 7px}
.blocking-traveler:is(:focus-visible,:hover) span{visibility:visible}
.blocking-traveler:focus-visible{outline:2px solid #f4da95}
.keeper-son{left:34%;bottom:13%;height:53%;max-width:22%;object-fit:contain;scale:-1 1}
.ridge-map{width:12%;left:59%;bottom:16%;transform:rotate(-11deg) scaleY(.7)}
.family-search :deep(.exploration-closure){border:0;margin:0;padding:12px 16px;color:#d7d7be}
.family-search :deep(.exploration-closure strong){color:#ead2a2}
.trail-record{margin:6px 16px 10px;color:#d4c4a0;font-size:14px}.trail-record p{margin:.4em 0}
[data-family-site="sea"][data-step="3"] .family-field{background-position:center 5%}
[data-family-site="peak"][data-step="1"] .site-actions,[data-family-site="sea"][data-step="1"] .site-actions{right:21%;bottom:35%}
.next-site{margin:0 16px 12px}
.family-search :deep(.challenge-card){background:#20342b;color:#ede2c8;margin:0;padding:15px}
.site-condition{margin:0;padding:7px 13px;color:#e3c89b}
@media(min-width:900px){
  .family-layout.split{display:grid;grid-template-columns:minmax(0,1fr) clamp(310px,33%,390px)}
  .family-layout.split > :is(.challenge-card,.site-aftermath){border-top:0;border-left:1px solid #97825577}
  .family-layout.split .site-line{max-width:min(82%,470px)}
  .family-layout.split .site-actions{right:5%}
  [data-family-site="sea"][data-step="2"] .family-field{background-position:left 60%}
}
@media(max-width:720px){.family-field{min-height:clamp(310px,52dvh,460px)}.site-line{bottom:3%;max-width:88%;font-size:13px}.site-actions{bottom:30%;right:6%}.site-actions.fork{left:4%;right:4%;bottom:39%}.site-title{top:5%}.blocking-traveler{left:40%;bottom:23%}}
.family-field[data-decision="win"] .blocking-traveler{animation:old-encounter-gives-way .56s ease-out}
.family-field[data-decision="loss"] .blocking-traveler{animation:old-encounter-holds .56s ease-out}
@keyframes old-encounter-gives-way{45%{translate:0 -4%;filter:brightness(1.35)}100%{translate:10% 0}}
@keyframes old-encounter-holds{45%{translate:-10% 0;filter:brightness(1.25)}}
@media(prefers-reduced-motion:reduce){.family-field[data-decision] .blocking-traveler{animation:none}}
</style>
