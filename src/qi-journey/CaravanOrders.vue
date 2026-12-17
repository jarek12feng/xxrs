<script setup lang="ts">
import { computed, shallowRef, watch } from "vue";
import type { ResourceSettlement } from "../economy";
import type { State } from "../world";
import type { caravanVisit } from "./caravan";
import { caravanLetter, type Letter } from "./caravan-letters";
import { commissions } from "./content";
import { qiQuote } from "./rules";
import FloodRoad from "./FloodRoad.vue";
import type { FloodAction } from "./high-water";
import ReturnKnot from "./ReturnKnot.vue";
import CommissionRecords from "./CommissionRecords.vue";

const props = defineProps<{ game: State; busy: boolean; visit?: ReturnType<typeof caravanVisit> }>();
type Order = keyof typeof commissions;
const emit = defineEmits<{ deliver:[action: FloodAction | `commission:${Order}`] }>();
const delivery = shallowRef<{ line:string; detail:string }>();
const reading = shallowRef<Letter>();
const inspectingRoad = shallowRef(false);
const line = computed(() => props.visit && reading.value
  ? caravanLetter(props.game, reading.value, props.visit.phase) : "");
function inspect(id: Letter) {
  inspectingRoad.value = false;
  delivery.value = undefined;
  reading.value = reading.value === id ? undefined : id;
}
watch(() => props.game, (after,before) => {
  delivery.value = undefined;
  reading.value = undefined;
  if (before.qiJourney.essence || after.pending || after.status !== "alive" ||
      after.qiJourney.commissions.length !== before.qiJourney.commissions.length + 1) return;
  const detail = [
    `${after.month-before.month} 月交清`,
    before.herbs !== after.herbs && `灵草 ${before.herbs} → ${after.herbs}`,
    before.growth.medicines.healing !== after.growth.medicines.healing &&
      `回春散 ${before.growth.medicines.healing} → ${after.growth.medicines.healing}`,
    `灵石 ${before.stones} → ${after.stones}`,
    after.journey.contribution > before.journey.contribution && `贡献 +${after.journey.contribution-before.journey.contribution}`,
  ].filter(Boolean).join(" · ");
  delivery.value = { line:after.qiJourney.last, detail };
});
const paid = computed(() => props.game.qiJourney.commissions);
const offers = computed(() => (Object.keys(commissions) as Order[])
  .filter(id => !paid.value.includes(id))
  .map(id => {
    const action = `commission:${id}` as const;
    const { settlement, error, months } = qiQuote(props.game, action);
    const { cost, reward }: ResourceSettlement = settlement;
    const need = cost.herbs ? `灵草 ${cost.herbs} 株（有 ${props.game.herbs}）`
      : cost.healing ? `回春散 ${cost.healing} 份（有 ${props.game.growth.medicines.healing}）` : "誊录行路图";
    return { id, action, name: commissions[id].name, need, error, months,
      reward: `灵石 +${reward.stones}` + (reward.contribution ? ` · 贡献 +${reward.contribution}` : "") };
  }).sort((a,b) => Number(!!a.error)-Number(!!b.error)));
</script>
<template>
  <div class="caravan-orders">
    <template v-if="visit">
      <small class="clock">{{ visit.clock }}</small>
      <div class="letters" aria-label="药车往来">
        <button type="button" :disabled="busy" :aria-pressed="reading === 'herbs'" @click="inspect('herbs')">
          <img src="/art/items/medicine-tag.webp" alt="" />温蘅的药签
        </button>
        <button v-if="visit.book" type="button" :disabled="busy" :aria-pressed="reading === 'survey'" @click="inspect('survey')">
          <img src="/art/items/route-map.webp" alt="" />郁青的归程簿
        </button>
      </div>
    </template>
    <FloodRoad v-if="visit?.road" :game="game" :busy="busy" v-model:open="inspectingRoad" @choose="emit('deliver', $event)" />
    <template v-if="!inspectingRoad">
    <div v-if="delivery" role="status">
      <strong>{{ delivery.detail }}</strong>
      <p>{{ delivery.line }}</p>
      <small v-if="visit">{{ visit.sight }}</small>
    </div>
    <template v-else-if="visit">
      <blockquote v-if="line" role="status">{{ line }}</blockquote>
      <template v-else>
        <p>{{ visit.sight }}</p>
        <ReturnKnot v-if="visit.phase === 'home' && visit.book" :game="game" :busy="busy" />
        <blockquote v-if="visit.note">{{ visit.note }}</blockquote>
      </template>
      <p v-if="visit.crossing" class="route">{{ visit.crossing }}</p>
    </template>
    <section v-if="offers.length" aria-label="山下委托">
      <button v-for="o in offers" :key="o.id" :data-commission="o.id" type="button" :disabled="busy || !!o.error" :class="{ answering:o.id === reading }"
        @click="emit('deliver',o.action)">
        <strong>{{ o.name }}</strong><span>{{ o.reward }}</span>
        <small>{{ o.error || (o.need + ' · ' + o.months + ' 月交付') }}</small>
      </button>
    </section>
    <details v-if="paid.length"><summary>已交清的委托 · {{ paid.length }} 份</summary><CommissionRecords :game="game" /></details>
    </template>
  </div>
</template>
<style scoped>
.clock { color:#eaca8e; }
.caravan-orders p, blockquote { margin:6px 0; line-height:1.5; }
blockquote { background:#322c1c66; padding:6px 10px; border-left:2px solid #ddb674; }
.route { color:#c2e9db; }
.caravan-orders button { display:flex; align-items:baseline; flex-wrap:wrap; width:100%; padding:6px 9px; gap:1px 6px; text-align:left; margin:5px 0; }
button strong { margin-right:auto; }
button span { color:#f0d194; font-size:14px; }
button small { flex-basis:100%; display:block; line-height:1.4; }
.letters { display:flex; gap:6px; }
.letters button { align-items:center; flex-wrap:nowrap; justify-content:center; padding:4px; }
.letters img { height:30px; width:30px; object-fit:contain; }
.letters button[aria-pressed=true], .caravan-orders button.answering { border-color:#f5cc82; background:#3a4530; }
.caravan-orders button:disabled { opacity:1; background:#192d27; color:#bfc9bf; border-color:#546359; }
.caravan-orders button:disabled span { color:inherit; }
</style>
