<script setup lang="ts">
import { workName } from "../realm-work";
import { computed, ref, watch } from "vue";
import { spiritArray } from "./spirit-array";
import { arrayRetreat, practiceCosts, type RetreatPace } from "../retreat";
import { formatLifeMonths } from "./cultivation";
import { formatStones } from "../economy";
import { actionError, type Intent, type State } from "../world";
import { maxFundraisingMonths } from "./lineage-practice";
import { remainingWatch } from "../nascent-journey/gate-witness";

const props = defineProps<{
  game: State;
  pace: RetreatPace;
  target?: number;
  maximum?: number;
  busy?: boolean;
}>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const quote = computed(() => arrayRetreat(props.game, props.pace, props.target, props.maximum));
const horizon = computed(() => {
  const { full } = quote.value;
  if (props.game.realm < 1 || full.reachesTarget || full.target <= full.current) return;
  return practiceCosts(props.game, full.target);
});
const comparison = computed(() => {
  const { full } = quote.value;
  return full.batchGain ? practiceCosts(props.game, full.current + full.batchGain) : null;
});
// Keep the collapsed summary independent of both retreat simulations.
const terms = computed(() => expanded.value ? quote.value : spiritArray(props.game));
const expanded = ref(false);
// Funding is an ordinary action. Keep a month for practice before the
// player's departure deadline or the last living month.
const work = computed(() => Math.min(props.game.realm >= 2 ? maxFundraisingMonths : 12, quote.value.work, (props.maximum ?? Infinity) - 1,
  props.game.limit - props.game.age - 2));
const confirming = ref(false);
watch([() => props.game, () => props.pace, () => props.target, () => props.maximum, expanded], () => { confirming.value = false; });
function fund() {
  if (work.value > 12 && !confirming.value) { confirming.value = true; return; }
  confirming.value = false;
  emit("act", {type:"advance", activity:"work", months:work.value});
}
const watchLeft = computed(() => remainingWatch(props.game));
const workError = computed(() => actionError(props.game, "work"));
const resource = computed(() => props.game.realm === 3 ? "婴元" : "修为");
</script>

<template>
  <details class="array-plan" @toggle="expanded = ($event.target as HTMLDetailsElement).open">
    <summary>聚灵阵 · 吐纳加快 {{ terms.bonus }}% · 每月 {{ formatStones(terms.cost) }} 灵石</summary>
    <div v-if="expanded" class="array-terms">
      <template v-if="quote.plan.batchMonths">
        <button type="button" class="secondary array-start" :disabled="busy"
          @click="$emit('act', {type:'advance',activity:'cultivate',months:quote.plan.batchMonths,spiritArray:true})">
          布阵 {{ formatLifeMonths(quote.plan.batchMonths) }} · 耗 {{ formatStones(quote.total) }} 灵石
          <small>{{ resource }} {{ quote.plan.current }} → {{ quote.plan.current + quote.plan.batchGain }}{{ !quote.plan.batchGain ? '（积累未满一点）' : '' }} · 余寿 {{ formatLifeMonths(quote.plan.remainingAtExit) }}</small>
        </button>
        <p v-if="quote.deficit && quote.savedMonths">现钱布阵，按本次整点进境比清修省 {{ formatLifeMonths(quote.savedMonths) }}。</p>
      </template>
      <p v-if="horizon" class="array-horizon">
        <strong>修至 {{ resource }} {{ quote.full.target }}</strong> · 清修 {{ horizon.plain === null ? "余寿不足" : formatLifeMonths(horizon.plain) }}<br>
        <template v-if="horizon.array">
          <strong>{{ horizon.array.work ? "筹资布阵共" : "布阵共" }} {{ formatLifeMonths(horizon.array.total) }}</strong> · 遇事另计
          <template v-if="horizon.array.work"><br>{{ workName(game.realm) }} {{ formatLifeMonths(horizon.array.work) }}，布阵 {{ formatLifeMonths(horizon.array.months) }}。</template>
          <template v-if="horizon.plain !== null && horizon.plain <= horizon.array.total">清修更省灵石，用时也不多。</template>
        </template>
        <template v-else>筹资布阵余寿不足。</template>
      </p>
      <p v-if="quote.deficit">
        布满 {{ formatLifeMonths(quote.full.batchMonths) }} 还缺 {{ formatStones(quote.deficit) }} 灵石，按{{ workName(game.realm) }}计需 {{ formatLifeMonths(quote.work) }}。
        <span v-if="workError" class="life-warning">{{ workError }}</span>
        <button v-if="!workError && work > 0" type="button" class="secondary array-work" :disabled="busy"
          @click="fund">
          {{ confirming ? '确认' : '先' }}{{ workName(game.realm) }} {{ formatLifeMonths(work) }} · 每月 {{ formatStones(quote.wage) }} 灵石
        </button>
        <template v-if="confirming">
          {{ workName(game.realm) }}后余寿 {{ formatLifeMonths(game.limit-game.age-work) }}，机缘照常计时，阵费另付。
          <button type="button" @click="confirming=false">暂缓</button>
        </template>
      </p>
      <p v-if="watchLeft!==undefined && quote.full.batchMonths + quote.work > watchLeft" class="life-warning">旧闸接应仅余 {{ formatLifeMonths(watchLeft) }}，按整段布阵算，连同筹资将会过期。</p>
      <p v-if="comparison" class="array-comparison">
        同样修至 {{ quote.full.current + quote.full.batchGain }}，
        <template v-if="comparison.plain === null">余寿不足以清修到达。</template>
        <template v-else>清修需 {{ formatLifeMonths(comparison.plain) }}。</template>
        <template v-if="comparison.array">
          <template v-if="comparison.array.work">筹资 {{ comparison.array.work }} 月再</template>布阵 {{ comparison.array.months }} 月，共 {{ formatLifeMonths(comparison.array.total) }}。
          <strong v-if="comparison.plain !== null">{{ comparison.array.total === comparison.plain ? '两者用时相同' : (comparison.array.total < comparison.plain ? '合计省 ' : '反而多用 ') + formatLifeMonths(Math.abs(comparison.plain - comparison.array.total)) }}。</strong>
          <span v-if="maximum !== undefined && comparison.array.total > maximum" class="life-warning">算上筹资，赴约前只能布阵一段时日。</span>
        </template>
        <span v-else class="life-warning">算上筹资，余寿不够。</span>
        遇事中断另计。
      </p>
      <details><summary>阵效与消耗缘由</summary><p>
        阵法加快 {{ quote.base }}%，悟性与心得再添 {{ quote.insight * quote.skillFactor }}%，有效神识添 {{ quote.control * quote.skillFactor }}%。
        <template v-if="quote.irrigation">两岸活根同受阵力，阵费已计入灌养之用。清修无此耗费。</template>
        <template v-if="game.path === 'sword'">听风 · 每四重剑意加快 {{ quote.edgeFactor }}%，当前加快 {{ quote.edge * quote.edgeFactor }}%。<template v-if="game.realm===2 || game.nascentJourney.confluence">剑意越强，阵耗越高。</template></template>
        <template v-else-if="!game.realm">识草 · 每六点根基加快 4%，当前加快 {{ quote.thrift * 4 }}%。</template>
        <template v-else>识草 · 每六点根基可减阵费，当前每月省 {{ formatStones(Math.ceil(quote.wage * quote.fee / 100) - quote.cost) }} 灵石。</template>
      </p></details>
      <p>现有 {{ formatStones(game.stones) }} 灵石。只收实际行功的月份，出关即撤阵。</p>
    </div>
  </details>
</template>

<style scoped>
.array-horizon { background:#18372e; border-left:2px solid #e6c080; padding:8px; }

.array-plan { margin-block: 6px; border-block: 1px solid #c2ae794f; color: #d9e7d2; }
.array-plan summary { padding: 7px 0; cursor: pointer; color: #e3cb91; }
.array-terms { padding: 0 4px 8px; line-height: 1.55; font-variant-numeric: tabular-nums; }
.array-terms p { margin: 5px 0; }
.array-start small { display: block; color: #c4e2ce; }
.array-work { margin-top: 4px; }
</style>
