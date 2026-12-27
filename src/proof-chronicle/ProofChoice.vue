<script setup lang="ts">
import { computed } from 'vue';
import type { State, Intent } from '../core';
import { homeVisit } from './home-years';
import { ambitions, vows, type Vow } from './content';
import { awayMonths, chronicleActionError, proofAtRitual, type ChronicleAction } from './rules';

const props = defineProps<{ game: State; busy?: boolean; context: 'ritual' | 'home' }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const section = computed(() => props.context === 'ritual' ? proofAtRitual(props.game) :
  chronicleActionError(props.game, { kind: 'vow', choice: 'shelter' }) ? null : 'vow');
const home = computed(() => homeVisit(props.game));
function revealVows(event: Event) {
  const details = event.currentTarget;
  if (!(details instanceof HTMLDetailsElement) || !details.open) return;
  const list = details.closest<HTMLElement>('.scene-observation');
  if (list) list.scrollTo({
    top: list.scrollTop + details.getBoundingClientRect().top - list.getBoundingClientRect().top,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
const vowOptions = computed(() => (Object.keys(vows) as Vow[]).filter(key =>
  props.game.social.gender === "male" || !Object.hasOwn(ambitions,key)));
const send = (action: ChronicleAction) => emit('act', { type: 'proofChronicle', action });
</script>

<template>
  <section v-if="section" class="proof-choice" aria-label="证道时刻">
    <template v-if="section === 'home'">
      <h3>药乡来的船票</h3>
      <small>{{ home.sender }} · {{ home.sender === '阿禾' ? '与你同年，今已' : '你已' }}{{ home.age }}岁</small>
      <p>{{ home.ticket }}</p>
      <div class="proof-options">
        <button :disabled="busy" @click="send({ kind: 'home', choice: 'leaveHome' })"><strong>把船票托人送回</strong><small>照常行功。这封之后，药乡不再捎来私人回信。</small></button>
        <button :disabled="busy" @click="send({ kind: 'home', choice: 'returnHome' })"><strong>{{ home.visit }}</strong><small>停修三月，寿元照扣。已备丹药与本次行功保留。</small></button>
      </div>
    </template>
    <template v-else-if="section === 'waitHome'">
      <h3>药乡的晒架</h3>
      <p v-if="awayMonths(game) === 3">{{ home.arrival }}</p>
      <p v-else>先晒的白芷已收进筐。晒架空了半边，檐下还剩几篓。</p>
      <button :disabled="busy" @click="send({ kind: 'waitHome' })">照看晒架 · 余 {{ awayMonths(game) }} 月</button>
    </template>
    <component v-else-if="section === 'vow'" :is="context === 'home' ? 'details' : 'div'" @toggle="revealVows">
      <summary v-if="context === 'home'">到案灯前想一想 · 筑基道誓</summary>
      <h3 v-else>筑基道誓</h3>
      <p>案脚垫着一张折过四次的旧药单。你按住腕脉，对案灯留一句往后也认的话。<template v-if="game.social.gender === 'male'">只立一誓，旧事不追。<span v-if="game.ascension?.step === 3">此番已过第二段行功。</span></template></p>
      <div class="proof-options vow-list" tabindex="0">
        <button v-for="key in vowOptions" :key="key" :disabled="busy" @click="send({ kind: 'vow', choice: key })">
          <strong>{{ vows[key].title }} · {{ vows[key].words }}</strong><small>{{ vows[key].cost }}</small>
        </button>
      </div>
    </component>
    <template v-else>
      <h3>结丹前的旧行记</h3>
      <p>油纸边上压着一颗扁贝壳。留在共用路册里的页，以后会有人照着走。</p>
      <div class="proof-options">
        <button :disabled="busy" @click="send({ kind: 'golden', choice: 'shareCharts' })"><strong>誊出能公开的一页</strong><small>{{ game.foundationJourney.heroine.map !== 'none' ? '共行图由两人署名，私记留底。日后到外海古渡复测，可借外桩的阵印布锚，省去一月。' : '能供同行查用的记载另誊一页，信件与私记仍由你收着。' }}</small></button>
        <button :disabled="busy" @click="send({ kind: 'golden', choice: 'sealCharts' })"><strong>将自己的行记封存</strong><small>旧约照原话交接，各人此后的行记各自署名。</small></button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.proof-choice { display:block; padding:0 0 12px; border:0; border-bottom:1px solid #a48e5c66; }
h3 { margin:0 0 8px; }
summary { cursor:pointer; padding:6px 0; color:#f2cf89; }
@media (prefers-reduced-motion: no-preference) {
  details[open] > :not(summary) { animation: show-vows 200ms ease-out backwards; }
  @keyframes show-vows { from { opacity: 0; } }
}
p { margin:0 0 12px; }
.vow-list { max-height:min(47dvh,32rem); overflow-y:auto; overscroll-behavior:contain; padding:3px 6px 3px 3px; grid-template-columns:repeat(auto-fit,minmax(min(100%,17em),1fr)); }
.proof-options { display:grid; gap:8px; }
button { width:100%; text-align:left; white-space:normal; line-height:1.5; padding:8px 12px; color:inherit; background:#304e40; border:1px solid #bba36b; }
small { display:block; font-size:.88em; color:#e4ce9f; }
</style>
