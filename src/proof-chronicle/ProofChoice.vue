<script setup lang="ts">
import { computed } from 'vue';
import type { State, Intent } from '../core';
import { vows, type Vow } from './content';
import { awayMonths, chronicleActionError, proofAtRitual, type ChronicleAction } from './rules';

const props = defineProps<{ game: State; busy?: boolean; context: 'ritual' | 'home' }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const section = computed(() => props.context === 'ritual' ? proofAtRitual(props.game) :
  chronicleActionError(props.game, { kind: 'vow', choice: 'shelter' }) ? null : 'vow');
const vowOptions = Object.keys(vows) as Vow[];
const send = (action: ChronicleAction) => emit('act', { type: 'proofChronicle', action });
</script>

<template>
  <section v-if="section" class="proof-choice" aria-label="证道时刻">
    <template v-if="section === 'home'">
      <h3>药乡来的船票</h3>
      <p>阿禾把船票夹在信里。「爹一个人抬不动晒架，白芷都堆在檐下了。你赶得上就回来搭手。坐早船，我到渡口等你。」</p>
      <div class="proof-options">
        <button :disabled="busy" @click="send({ kind: 'home', choice: 'leaveHome' })"><strong>把船票托人送回</strong><small>照常行功。阿禾另请帮工，这封之后不再有她的私信。</small></button>
        <button :disabled="busy" @click="send({ kind: 'home', choice: 'returnHome' })"><strong>回药乡替她晒药</strong><small>停修三月，寿元照扣。已备丹药与本次行功保留。</small></button>
      </div>
    </template>
    <template v-else-if="section === 'waitHome'">
      <h3>药乡的晒架</h3>
      <p v-if="awayMonths(game) === 3">阿禾抬起晒架离你远的那一头。「慢点，门槛高。」</p>
      <p v-else>先晒的白芷已收进筐。阿禾腾出半边晒架，等你把余下的搬来。</p>
      <button :disabled="busy" @click="send({ kind: 'waitHome' })">照看晒架 · 余 {{ awayMonths(game) }} 月</button>
    </template>
    <template v-else-if="section === 'vow'">
      <h3>筑基道誓</h3>
      <p>案脚垫着一张折过四次的旧药单。你按住腕脉，对案灯留一句往后也认的话。</p>
      <div class="proof-options">
        <button v-for="key in vowOptions" :key="key" :disabled="busy" @click="send({ kind: 'vow', choice: key })">
          <strong>{{ vows[key].title }} · {{ vows[key].words }}</strong><small>{{ vows[key].cost }}</small>
        </button>
      </div>
    </template>
    <template v-else>
      <h3>结丹前的旧行记</h3>
      <p>油纸边上压着一颗扁贝壳。留在共用路册里的页，以后会有人照着走。</p>
      <div class="proof-options">
        <button :disabled="busy" @click="send({ kind: 'golden', choice: 'shareCharts' })"><strong>誊出能公开的一页</strong><small>{{ game.foundationJourney.heroine.map !== 'none' ? '共行图由两人署名，私记留底。日后到外海古渡复测，药船会照图先系好外桩的归绳。' : '能供同行查用的记载另誊一页，信件与私记仍由你收着。' }}</small></button>
        <button :disabled="busy" @click="send({ kind: 'golden', choice: 'sealCharts' })"><strong>将自己的行记封存</strong><small>旧约照原话交接，各人此后的行记各自署名。</small></button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.proof-choice { display:block; padding:0 0 12px; border:0; border-bottom:1px solid #a48e5c66; }
h3 { margin:0 0 8px; }
p { margin:0 0 12px; }
.proof-options { display:grid; gap:8px; }
button { width:100%; text-align:left; white-space:normal; line-height:1.5; padding:8px 12px; color:inherit; background:#304e40; border:1px solid #bba36b; }
small { display:block; font-size:.88em; color:#e4ce9f; }
</style>
