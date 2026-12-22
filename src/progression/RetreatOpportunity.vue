<script setup lang="ts">
import { workName } from "../realm-work";
import { computed } from "vue";
import { formatLifeMonths } from "./cultivation";
import { formatStones } from "../economy";
import { practiceCosts, retreatPlan, type RetreatPace } from "../retreat";
import { actionError, type Intent, type State } from "../world";
import { spiritArray } from "./spirit-array";
import { retreatOpportunity } from "./retreat-opportunity";
import { watchNotice, watchDeadline } from "../nascent-journey/gate-witness";
import { hasSeal, sealPrice, sealResult, sealTarget, sealYears } from "../turning-point/borrow";

const props = defineProps<{
  game: State;
  pace: RetreatPace;
  plain: ReturnType<typeof retreatPlan>;
  maximum?: number;
  busy?: boolean;
}>();
defineEmits<{ act: [intent: Intent] }>();
const offer = computed(() => {
  const s = props.game;
  const window = retreatOpportunity(s);
  if (!window) return null;
  const { travel, preparation, deadline, target } = window;
  const last = deadline - travel - preparation;
  const remaining = Math.min(last - s.month, s.limit - s.age - 1 - travel - preparation - Number(!!target));
  const limit = Math.max(0, Math.min(remaining, props.maximum ?? Infinity));
  const need = target && s.qi < target ? target : undefined;
  const goal = need ?? props.plain.target;
  const pace = need ? "long" : props.pace;
  const terms = spiritArray(s);
  const reserve = window.hire?.cost ?? 0;
  const plainWork = Math.max(0, Math.ceil((reserve - s.stones) / terms.wage));
  const affordable = Math.max(0, Math.floor((s.stones - reserve) / terms.cost));
  const before = retreatPlan(s, pace, goal, Math.max(0, limit - plainWork));
  const now = retreatPlan(s, pace, goal, Math.min(limit, affordable), terms.bonus);
  const costs = need ? practiceCosts(s, need, reserve) : null;
  const array = costs ? now : retreatPlan(s, pace, goal, props.maximum, terms.bonus);
  const work = Math.max(0, Math.ceil((array.batchMonths * terms.cost + reserve - s.stones) / terms.wage));
  const fund = costs?.array?.work ?? plainWork;
  return {
    ...window, last, remaining, before, now, costs, work, plainWork,
    full: work + array.batchMonths, fee: now.batchMonths * terms.cost,
    labor: fund && !actionError(s, "work") ? Math.max(0, Math.min(12, limit - Number(!!need), fund)) : 0,
    unsafe: props.plain.batchMonths + plainWork > remaining,
  };
});

function timing(months: number | null, available: number) {
  if (months === null) return "余寿不足";
  if (months > available) return `赶不上，迟${months - available}月`;
  return months === available ? "当月赶上" : `赶得上，余${available - months}月`;
}
</script>

<template>
  <section v-if="game.realm===3 && game.nascentJourney.gate.witness && game.nascentJourney.gate.watchPaidAt===undefined && game.month<=watchDeadline(game.nascentJourney)" class="opportunity" aria-label="旧闸接应">
    {{ watchNotice(game) }}
    <strong v-if="game.month+plain.batchMonths>watchDeadline(game.nascentJourney)" class="risk">这次清修出关时，当班的人已离开。</strong>
  </section>
  <section v-if="offer" class="opportunity" aria-label="闭关与赴约" aria-live="polite">
    <strong>{{ offer.title }}</strong>
    <span v-if="offer.remaining >= 0"> · {{ offer.remaining ? "出关前还可用 " + formatLifeMonths(offer.remaining) : "本月须出关" }}</span>
    <p v-if="offer.costs && hasSeal(game)">
      洞府案上还有借岁阵图。一月最多修至 {{ sealTarget }}，<template v-if="game.qiJourney.people.core">可用失灵阵枢与 {{ formatStones(sealPrice) }} 灵石换 {{ sealResult(game, "seal:stones") - game.qi }} 修为，或</template>折寿 {{ sealYears }} 年换 {{ sealResult(game, "seal:years") - game.qi }} 修为。与泉底收功二选一。
      <span v-if="offer.remaining < 1" class="risk">此时启阵已赶不上赴约。</span>
    </p>
    <p v-if="offer.hire">独行须{{ offer.hire.skill }}。以下估算预留 {{ formatStones(offer.hire.cost) }} 灵石雇人，赴约时再付。</p>
    <p v-if="offer.travel || offer.preparation">
      <template v-if="offer.travel">路上需{{ offer.travel }}月。</template>
      <template v-if="offer.preparation">另留{{ offer.preparation }}月开课。</template>
      {{ offer.after }}
    </p>
    <p v-else-if="!offer.target">{{ offer.after }}</p>
    <p v-if="offer.remaining < 0" class="risk">现在动身也来不及。</p>
    <template v-else>
      <template v-if="offer.costs">
        <p>修至 {{ offer.target }} 再动身，<template v-if="offer.plainWork">{{ workName(game.realm) }}{{ offer.plainWork }}月再</template>清修<template v-if="offer.costs.plain !== null">{{ offer.costs.plain - offer.plainWork }}月，</template>{{ timing(offer.costs.plain, offer.remaining) }}。</p>
        <p v-if="offer.costs.array">
          <template v-if="offer.costs.array.work">{{ workName(game.realm) }}{{ offer.costs.array.work }}月再</template>布阵{{ offer.costs.array.months }}月，
          阵费{{ formatStones(offer.costs.array.fee) }}灵石，合计{{ offer.costs.array.total }}月，{{ timing(offer.costs.array.total, offer.remaining) }}。
        </p>
        <p v-else class="risk">算上筹资，布阵也来不及。</p>
        <p>按连续修炼估算，遇事另计。修够后{{ offer.after }}</p>
      </template>
      <p v-else>
        <template v-if="offer.target">修为已够，{{ offer.after }}</template>
        <template v-if="offer.plainWork">还需{{ workName(game.realm) }}{{ offer.plainWork }}月备足雇资。</template>
        <template v-if="plain.batchMonths">
          本次清修{{ plain.batchMonths }}月，{{ timing(plain.batchMonths + offer.plainWork, offer.remaining) }}。
          <template v-if="offer.work">筹资{{ offer.work }}月再</template>布阵至本次时限或目标，预计共{{ offer.full }}月，{{ timing(offer.full, offer.remaining) }}。
        </template>
      </p>
      <p v-if="offer.plainWork > offer.remaining" class="risk">现在{{ workName(game.realm) }}已来不及备足雇资。</p>
      <p v-else-if="offer.unsafe" class="risk">照原计划清修会错过{{ offer.target ? '出发时限' : '当面相见的时机' }}。</p>
      <div v-if="offer.unsafe || offer.costs || offer.labor" class="alternatives">
        <button v-if="offer.before.batchMonths" class="secondary stop-plain" :disabled="busy"
          @click="$emit('act', {type:'advance',activity:'cultivate',months:offer.before.batchMonths})">
          {{ offer.costs && offer.before.reachesTarget ? '清修至 ' + offer.target : '先清修' }} · {{ offer.before.batchMonths }}月
        </button>
        <button v-if="offer.now.batchMonths" class="secondary stop-array" :disabled="busy"
          @click="$emit('act', {type:'advance',activity:'cultivate',months:offer.now.batchMonths,spiritArray:true})">
          {{ offer.costs && offer.now.reachesTarget ? '布阵至 ' + offer.target : '先布阵' }} · {{ offer.now.batchMonths }}月 · {{ formatStones(offer.fee) }}灵石
        </button>
        <button v-if="offer.labor" class="secondary stop-work" :disabled="busy"
          @click="$emit('act', {type:'advance',activity:'work',months:offer.labor})">
          先筹资 · {{ workName(game.realm) }}{{ offer.labor }}月
        </button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.opportunity { margin-block: 6px; padding-inline-start: 10px; border-inline-start: 2px solid #d3b975; font-size: 13px; line-height: 1.5; }
.opportunity strong { color: #f2d399; }
.opportunity p { margin-block: 3px; }
.risk { color: #ffc69c; }
.alternatives { display: flex; flex-wrap: wrap; gap: 4px; }
.alternatives button { margin: 0; padding: 5px 8px; font: inherit; white-space: normal; }
</style>
