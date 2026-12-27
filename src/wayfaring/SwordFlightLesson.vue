<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import type { Intent, State } from '../core';
import { actorAppearance, heroArt } from '../presentation/art';
import NarrativeStage from '../scene2d/NarrativeStage.vue';
import TravelJourneyScene from './TravelJourneyScene.vue';
import LessonCrossing from './LessonCrossing.vue';
import { studyError } from './rules';
import { teacherAt } from '../initiation/teacher';
import ShadowPractice from '../field-signs/ShadowPractice.vue';
import { moves, type Move } from '../combat';
import { slopeTrial } from './slope-trial';
import type { TravelScenery } from './travel-scenery';

const props = withDefaults(defineProps<{ game: State; busy: boolean; returnLabel?: string; landingClue?: string }>(), { returnLabel: '回到行前居' });
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const phase = ref<'watch' | 'tilted' | 'steady' | 'flight'>('watch');
const selected = ref('mentor');
const strikes = ref(0);
const response = ref<Move>('guard');
const trial = computed(() => selected.value === 'stone' ? slopeTrial(props.game, response.value) : null);
const root = ref<HTMLElement>();
const error = computed(() => studyError(props.game));
const hero = computed(() => actorAppearance(heroArt(props.game), 'idle', -1));
const slope = '/art/foundation-journey/journey-fork.webp';
const teacher = computed(() => teacherAt(props.game, 'jian'));
const scenery = computed<TravelScenery>(() => ({
  departure: slope,
  destination: slope,
  panorama: '/art/wayfaring/river-panorama.webp',
  terrain: 'mountain',
  mode: 'flight',
  duration: 15000,
  departureNote: '红绳垂下去。脚下轻轻一震，石坡退远了。',
  cruise: '剑身穿过第一阵山风',
  verse: '近处松梢从脚下退开，谷底的旧路一下子变小了。',
  arrivalNote: [
    '御剑初试 · 起落已稳。下次出门可以驾剑。',
    props.landingClue,
  ].filter(Boolean).join(' '),
  landing: { x: 70, y: 86 },
}));
const points = computed(() => [{
  id: 'mentor', label: teacher.value.speaker, speaker: teacher.value.speaker, kind: 'person' as const,
  actor: teacher.value.actor, x: 24, y: 53, foot: { x: 24, y: 86 },
  speechTurns: teacher.value.successor ? {
    watch: ['练习剑给您备好了。请看崖边的红绳。', '绳子还绷着，等横风过去再托剑。'],
    tilted: ['绳子还绷着，横风没过去。再等一等。'],
    steady: ['剑身已稳，请踏剑。', '我在坡上替您看风。'],
    flight: [],
  }[phase.value] : {
    watch: ['来，站我这边，石上干些。', '你看崖边那根红绳。风还没过去，咱们等一等。'],
    tilted: ['方才那一下震着手了吧？缓一口气。', '绳还绷着，横风没过去。'],
    steady: ['这回剑没颤。好，脚先踩实。', '我在坡上看着你落地。'],
    flight: [],
  }[phase.value],
}, ...(props.game.realm === 1 && !error.value ? [
  { id: 'stone', label: '试剑石 · 试一招', x: 10, y: 80 },
] : [])]);

function tryMove(move: Move) {
  response.value = move;
  selectPoint('stone');
}
function selectPoint(id: string) {
  if (props.busy) return;
  if (id === 'stone') strikes.value++;
  selected.value = id;
}

onMounted(() => {
  const heading = root.value?.querySelector<HTMLElement>('.narrative-heading h2');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
});
watch(() => props.game.wayfaring.swordFlight, (flight, previous) => {
  if (phase.value === 'steady' && previous === 'none' && flight === 'practiced') phase.value = 'flight';
});
async function balance(steady: boolean) {
  phase.value = steady ? 'steady' : 'tilted';
  await nextTick();
  root.value?.querySelector<HTMLElement>('.speech-content')?.focus({ preventScroll: true });
}
async function land() {
  await nextTick();
  root.value?.querySelector<HTMLButtonElement>('.travel-playback-actions button')?.focus({ preventScroll: true });
}
function fly() {
  if (props.busy || error.value || phase.value !== 'steady') return;
  emit('act', { type: 'wayfaring', action: { kind: 'study' } });
}
function leave() {
  if (!props.busy) emit('close');
}
</script>

<template>
  <section ref="root" class="sword-flight-lesson" :class="{'ji-teaches':!teacher.successor}" :aria-label="teacher.speaker + '引导试剑'" :data-lesson-phase="phase" :data-listening="selected === 'mentor'">
    <TravelJourneyScene v-if="phase === 'flight'" :game="game" :scenery="scenery" sword-practice
      from-name="试剑坡" to-name="对崖石台" close-label="跳过演出 · 收剑落地" @finished="land">
      <template #roadside="{ progress }">
        <LessonCrossing v-if="progress < 1" :progress="progress" :mentor="teacher.actor" />
      </template>
      <template #arrival-actions>
        <slot name="arrival-actions">
          <button :disabled="busy" @click="leave">{{ returnLabel }}</button>
        </slot>
      </template>
    </TravelJourneyScene>
    <NarrativeStage v-else compact-inspector before-choice :image="slope" title="听松行前居 · 试剑坡"
      stage-key="sword-flight-lesson" :hotspots="points" :active="selected"
      @select="selectPoint" @close="selected = ''">
      <template #heading-actions>
        <button :disabled="busy" @click="leave">返回</button>
      </template>
      <template #world>
        <img class="student" :src="hero.src" :style="{ transform: `scaleX(${hero.flipX ? -1 : 1})` }" :alt="game.name" />
        <svg class="wind-ribbon" viewBox="0 0 62 56" aria-hidden="true">
          <path fill="#483328" d="M3 3 10 2 11 34 6 37Z" />
          <path fill="#96734d" d="M4 4 9 3 7 6 8 29Z" />
          <g class="wind-tail">
            <path fill="#712e24" d="M6 10Q18 5 30 9T59 5L54 10 60 11Q48 17 32 13T6 15Z" />
            <path fill="#b45238" d="M7 10Q18 6 31 10T57 6Q46 15 29 11T7 14Z" />
            <path fill="#893523" d="M7 12Q15 20 32 16L28 19 34 18Q15 23 7 15Z" />
          </g>
          <path fill="none" stroke="#a84a32" stroke-width="3" d="M2 10 12 12M3 15 12 13" />
          <path stroke="#db946a" d="M2 9 10 11M4 14 10 13" />
        </svg>
        <img class="practice-sword" src="/art/items/sword.webp" alt="练习剑" />
      </template>
      <template #prop-stone>
        <img class="prop-art trial-stone" src="/art/conclave/spirit-array-stone-v1.webp" alt="" />
        <span v-if="trial" :key="strikes" class="stone-impact" aria-hidden="true">{{ trial.current.damage }}</span>
      </template>
      <template v-if="trial">
        <section aria-label="试剑石练习" role="status" class="trial-result">
          <strong>{{ trial.current.damage >= trial.target ? '一击破阵' : '石上阵纹一震' }}</strong>
          <p>炼气旧招 · {{ trial.target }} 气势　{{ trial.tell }}</p>
          <p>炼气推演　招劲 {{ trial.qi.damage }} · 承伤 {{ trial.qi.incoming }} · 敌余 {{ Math.max(0, trial.target - trial.qi.damage) }}</p>
          <p>筑基　　　招劲 {{ trial.current.damage }} · 承伤 {{ trial.current.incoming }} · 敌余 {{ Math.max(0, trial.target - trial.current.damage) }}</p>
          <small>同一身行装，各接一招。不耗年月与物资。</small>
        </section>
        <div class="responses">
          <button v-for="(label, move) in moves" :key="move" :disabled="busy" :aria-pressed="response === move" @click="tryMove(move)" :aria-label="response === move ? '再试一招 · ' + label : label">{{ label }}</button>
        </div>
        <ShadowPractice :game="game" :busy="busy" entry-label="同境问招 · 邱星罗阵影" @act="emit('act', $event)" />
        <button :disabled="busy" @click="selectPoint('mentor')">{{ teacher.successor ? '回到崖边试御剑' : '跟季衡学御剑' }}</button>
      </template>
      <template v-else-if="phase === 'steady'">
        <p>红绳垂下来，剑身离开石面，悬在你脚边。</p>
        <button class="practice-flight" :disabled="busy || !!error" @click="fly">踏剑试飞 · 一月</button>
        <p>{{ error || '借用练习剑，不费灵石或灵草。遇到待处理的事会暂停研习。' }}</p>
      </template>
      <template v-else>
        <p role="status">{{ phase === 'tilted' ? '横风掀起剑尖，剑脊磕回了石面。红绳仍绷在风里。' : teacher.speaker + '搁下一柄练习剑。崖边的红绳被横风扯得笔直。' }}</p>
        <button v-if="phase === 'watch' && points.length > 1" :disabled="busy" @click="tryMove('guard')">试剑石 · 接山道一刀</button>
        <button v-if="phase === 'watch'" :disabled="busy" @click="balance(false)">趁风托剑</button>
        <button class="balance-slow" :disabled="busy" @click="balance(true)">等绳落下，缓缓托剑</button>
      </template>
    </NarrativeStage>
  </section>
</template>

<style scoped>
.sword-flight-lesson { position: relative; }
@media (min-width: 1100px) {
  /* Keep the teacher, wind and blade in view while choosing when to lift. */
  .sword-flight-lesson:not(.map-flight-lesson) :deep([data-stage="sword-flight-lesson"] > .conversation-dock) {
    left: auto; right: 2%; bottom: 5%; width: 38%; transform: none; --speaker-tail: none;
    max-height: 68%;
  }
  .sword-flight-lesson:not(.map-flight-lesson) { --story-inspector-max-height: max(340px, calc(100dvh - 300px)); }
}
.trial-stone { display: block; width: clamp(78px, 11vw, 156px); filter: drop-shadow(0 5px 4px #17171291); }
.stone-impact { position: absolute; bottom: 100%; color: #ffecae; font: bold clamp(24px, 3vw, 42px)/1.2 serif; text-shadow: 0 2px 6px #112622, 0 1px 4px #112622; }
.stone-impact::before { content: ""; position: absolute; top: 160%; left: 50%; width: 9vw; aspect-ratio: 1; border: 2px solid #fff9b5; box-shadow: 0 0 16px #adffda, inset 0 0 20px #adffda; border-radius: 50%; opacity: 0; }
.responses { display: flex; gap: 4px; }
.sword-flight-lesson .responses button[aria-pressed] { padding: 5px 2px; text-align: center; font-size: 15px; }
.sword-flight-lesson .responses button[aria-pressed=true] { background: #e5cc91; color: #203b35; }
.trial-result { font-variant-numeric: tabular-nums; }
.sword-flight-lesson .trial-result p { margin: 2px 0; line-height: 1.45; font-size: 16px; }
.trial-result strong { color: #ffdf94; font-size: 20px; }
@media (prefers-reduced-motion: no-preference) {
  .stone-impact { animation: trial-hit 620ms ease-out; }
  .stone-impact::before { animation: trial-ripple 620ms ease-out; }
}
@keyframes trial-hit { from { transform: translateY(80%) scale(1.5); opacity: .5; } }
@keyframes trial-ripple { from { transform: translate(-50%,-50%) scale(.1); opacity: 1; } to { transform: translate(-50%,-50%) scale(1.5); } }
.sword-flight-lesson :deep(.flight-ridge) { display: none; }
/* Both people stand on the same stretch of path, including when the guard takes over. */
.sword-flight-lesson { --lesson-figure: min(34dvh, 20vw, 340px); }
@media (min-width: 1050px) and (min-height: 680px) {
  .sword-flight-lesson[data-listening="true"] :deep(.narrative-stage > .conversation-dock:not(:has(.scene-observation))) {
    inset: 9% auto auto 5%; max-height: 31%; width: min(38%, 31rem);
  }
}
.sword-flight-lesson.ji-teaches :deep(.scene-actor[data-hotspot="mentor"] .hotspot-actor){transform:scaleX(-1)}
.sword-flight-lesson .student,
.sword-flight-lesson :deep(.scene-actor[data-hotspot="mentor"]) {
  height: var(--lesson-figure);
  width: calc(var(--lesson-figure) * .8);
}
.sword-flight-lesson :deep(.scene-actor[data-hotspot="mentor"]) { grid-template-rows: 100%; }
.sword-flight-lesson :deep(.scene-actor[data-hotspot="mentor"] .hotspot-actor) { width: 100%; }
.sword-flight-lesson :deep(.flight-caption) { max-width: min(31em, 48%); line-height: 1.55; }
.sword-flight-lesson :deep(.flight-return) { background: #1d3735; color: #f4ead3; border-color: #b6af8e; }
.student, .practice-sword, .wind-ribbon { position: absolute; pointer-events: none; }
.student { left: 44%; bottom: 14%; translate: -50% 0; object-fit: contain; object-position: center bottom; }
.practice-sword { left: 47%; bottom: 11%; width: clamp(48px, 8vw, 128px); transform: rotate(42deg); transition: bottom 650ms ease, transform 500ms ease; }
[data-lesson-phase='steady'] .practice-sword { bottom: 21%; transform: rotate(42deg) translateX(8%); filter: drop-shadow(0 0 9px #b5ebdf); }
[data-lesson-phase='tilted'] .practice-sword { transform: rotate(15deg); }
.wind-ribbon { left: calc(52% - 6px); top: calc(56% - 16px); width: 62px; overflow: visible; filter: drop-shadow(0 1px 1px #20171199); }
.wind-tail { transform-origin: 7px 12px; transform: rotate(-11deg); transition: transform 600ms ease; }
[data-lesson-phase='steady'] .wind-tail { transform: rotate(79deg); }
@media (max-width: 700px) {
  .sword-flight-lesson :deep(.flight-caption) { max-width: 86%; }
  .sword-flight-lesson :deep(.flight-controls) { gap: 8px; }
  .sword-flight-lesson :deep(.travel-playback-actions button) { padding: 8px 12px; }
}
@media (prefers-reduced-motion: reduce) { .practice-sword, .wind-tail { transition: none; } }
</style>
