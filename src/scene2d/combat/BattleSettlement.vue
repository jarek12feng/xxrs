<script setup lang="ts">
import SceneNotes from "../../presentation/SceneNotes.vue";
import GearReport from "../../feedback/GearReport.vue";
import { computed, onMounted, onUnmounted, ref, useId } from 'vue';
import type { ActionReceipt } from '../../action-feedback';
import type { CombatSnapshot } from './sequence';
import { styleResult, type BattleContribution } from './battle-contribution';
import { formatStones } from '../../economy';
import { blockRepeatedCommand } from './command-focus';
import TurnReview from './TurnReview.vue';

const props = defineProps<{ receipt: ActionReceipt & { gainsLabel?: string; breakdown?: string; contribution?: BattleContribution }; nextLabel: string; final?: CombatSnapshot }>();
const emit = defineEmits<{ continue: [] }>();
const continueButton = ref<HTMLButtonElement>();
const titleId = useId();
const reports = useId();
const gear = computed(() => props.receipt.contribution?.gear);
const highlight = computed(() => props.receipt.contribution?.highlight);
const sources = computed(() => [...new Set(props.receipt.contribution?.sequence?.map(step => step.source).filter(Boolean))].join("、"));
const feature = computed(() => styleResult(props.receipt.contribution));
const notes = computed(() => props.receipt.notes.flatMap(note => note.split('本场交锋：')).filter(Boolean));
const summary = computed(() => {
  const lead = notes.value.find(note => /[。！？]/.test(note)) ?? notes.value[0];
  return lead?.match(/^[^。！？]*[。！？]/)?.[0] ?? lead;
});
const details = computed(() => [...new Set([
  ...notes.value,
  ...(props.receipt.payoff ?? []),
].map(note => note.trim()).filter(note => note && note !== summary.value?.trim()))]);
const changes = computed(() => props.receipt.changes.filter(change => change.before !== change.after));
function revealTurns(event: Event) {
  const section = event.currentTarget as HTMLDetailsElement;
  if (!section.open) return;
  const strip = section.querySelector<HTMLElement>(".turn-order");
  const selected = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
  if (strip && selected)
    strip.scrollLeft += selected.getBoundingClientRect().left - strip.getBoundingClientRect().left
      - (strip.clientWidth - selected.clientWidth) / 2;
}
function amount(label: string, value: number) {
  const size = label === '灵石' ? formatStones(Math.abs(value)) : Math.abs(value);
  return `${value < 0 ? '−' : '+'}${size}`;
}
// Withdrawal can mount the receipt while the returning backdrop is still
// inert. Hand over focus once it is painted, without stealing it from a menu.
let waiting: MutationObserver | undefined;
function focusContinue() {
  waiting?.disconnect();
  const button = continueButton.value;
  if (!button?.isConnected) return;
  const backdrop = button.closest('[inert][data-waiting-land]');
  if (backdrop) {
    waiting = new MutationObserver(focusContinue);
    waiting.observe(backdrop, { attributes: true, attributeFilter: ["inert"] });
    return;
  }
  if (button.closest('[inert]')) return;
  const active = button.ownerDocument.activeElement;
  const dialogHeading = button.closest('[role="dialog"]')?.getAttribute('aria-labelledby');
  if (!active || !active.isConnected || active === button.ownerDocument.body ||
      active.hasAttribute('data-combat-skip') || (dialogHeading && active.id === dialogHeading)) {
    button.focus({ preventScroll: true });
  }
}
onMounted(focusContinue);
onUnmounted(() => waiting?.disconnect());
</script>

<template>
  <section class="battle-settlement" :data-tone="receipt.tone" :aria-labelledby="titleId">
    <h3 :id="titleId">{{ receipt.title }}</h3>
    <div class="settlement-reading">
      <p v-if="summary" class="battle-summary">{{ summary }}</p>
      <div class="battle-gains">
        <strong>{{ receipt.gainsLabel || '本场得失' }}</strong>
        <ul v-if="changes.length || receipt.months || receipt.unlocks?.length">
          <li v-for="change in changes" :key="change.label" :data-good="change.good">
            {{ change.label }} {{ amount(change.label, change.after - change.before) }}
          </li>
          <li v-if="receipt.months">经过 {{ receipt.months }} 月</li>
          <li v-for="unlock in receipt.unlocks" :key="unlock" class="battle-unlock">{{ unlock }}</li>
        </ul>
        <span v-else>无新增收支或伤势。</span>
      </div>
      <p v-if="receipt.next" class="battle-next">{{ receipt.next }}</p>
      <p v-if="final" class="battle-final-vitals">终局气势　你 {{ final.player }} · {{ final.enemyName }} {{ final.enemy }}</p>
      <div v-if="highlight" class="battle-highlight" aria-label="关键一合">
        <strong>{{ receipt.contribution?.resumed ? "续战" : "" }}第 {{ highlight.turn }} 合 · {{ highlight.name }}</strong>
        <span v-if="highlight.reversal">抢先制胜，若用「{{ highlight.move }}」本合会落败</span>
        <template v-else>
        <span>比同合{{ highlight.move }}</span>
        <span v-if="highlight.damage" :class="{ cost: highlight.damage < 0 }">{{ highlight.damage > 0 ? "多削势" : "少削势" }} {{ Math.abs(highlight.damage) }}</span>
        <template v-if="highlight.healing || highlight.remaining !== -highlight.incoming">
          <span v-if="highlight.remaining" :class="{ cost: highlight.remaining < 0 }">{{ highlight.remaining > 0 ? "多留气势" : "少留气势" }} {{ Math.abs(highlight.remaining) }}</span>
          <span v-else class="even">余势相同</span>
        </template>
        <span v-else-if="highlight.incoming" :class="{ cost: highlight.incoming > 0 }">{{ highlight.incoming > 0 ? "多承伤" : "少承伤" }} {{ Math.abs(highlight.incoming) }}</span>
        <span v-if="highlight.herbs" :class="{ cost: highlight.herbs > 0 }">{{ highlight.herbs > 0 ? "多耗草" : "少耗草" }} {{ Math.abs(highlight.herbs) }}</span>
        </template>
      </div>
      <p v-if="receipt.breakdown" class="battle-final-vitals">{{ receipt.breakdown }}</p>
    </div>
    <div class="settlement-actions">
      <button ref="continueButton" :aria-describedby="titleId" @keydown="blockRepeatedCommand" @click="emit('continue')">{{ nextLabel }}</button>
      <GearReport v-if="gear" :gear="gear" :label="receipt.contribution?.resumed ? '续战器物战果' : '器物战果'" />
      <SceneNotes v-if="receipt.contribution" class="battle-contribution" :group="reports"
        :label="(receipt.contribution.sequence?.length ? '逐合复盘' : '招式贡献') + ' · ' + (receipt.contribution.resumed ? '续战 ' : '') + receipt.contribution.turns + ' 合'"
        @toggle="revealTurns">
        <p>削势 {{ receipt.contribution.damage }}<span v-if="feature"> · {{ feature }}</span><span v-if="sources"> · {{ sources }}</span></p>
        <TurnReview v-if="receipt.contribution.sequence?.length" :steps="receipt.contribution.sequence"
          :resumed="receipt.contribution.resumed" :highlight="highlight?.turn" />
        <p v-if="highlight?.healing">
          第 {{ highlight.turn }} 合与{{ highlight.move }}相比，<template v-if="highlight.incoming">承伤 {{ amount('承伤', highlight.incoming) }}，</template>回气 {{ amount('回气', highlight.healing) }}。
        </p>
        <p v-for="entry in receipt.contribution.entries" :key="entry.name">
          <strong>{{ entry.name }} ×{{ entry.turns }}</strong>　削势 {{ entry.damage }} · 承伤 {{ entry.incoming }}
          <span v-if="entry.healing"> · 回气 {{ entry.healing }}</span>
          <span v-if="entry.herbs"> · 耗草 {{ entry.herbs }}</span>
          <span v-if="entry.saved"> · 比同合基础招式少承伤 {{ entry.saved }}</span>
        </p>
      </SceneNotes>
      <SceneNotes v-if="details.length" label="查看战报" :group="reports">
        <p v-for="(note,index) in details" :key="index">{{note}}</p>
      </SceneNotes>
    </div>
  </section>
</template>

<style scoped>
.battle-settlement {
  position:absolute; z-index:4; left:50%; translate:-50%; bottom:0; width:min(760px, 94%);
  pointer-events:auto;
  display:grid; grid-template-rows:auto minmax(0,1fr) auto;
  max-height:64%; padding:12px 18px; color:#f4e8cf;
  background:#11241ff5; border:1px solid #917d56; border-top:2px solid #c7ad75;
  border-radius:5px; box-shadow:0 8px 28px #0008;
  animation:settlement-arrive .18s ease-out;
}
.battle-settlement[data-tone="warning"] {
  border-top-color:#d78c77;
  background:linear-gradient(150deg,#35241f,#142420 65%);
  animation:settlement-fade .3s ease-out both;
}
@media (min-width: 960px) {
  .battle-settlement { width: min(820px, 64vw, 94%); }
}
.battle-settlement[data-tone="neutral"] { border-top-color:#96a9a5; }
.battle-highlight { display:flex; flex-wrap:wrap; gap:2px 12px; align-items:baseline; padding:6px 9px; font-size:14px; color:#9be5bf; background:linear-gradient(95deg,#43655160,transparent); font-variant-numeric:tabular-nums }
.battle-highlight strong { color:#f4d699 }
.battle-highlight strong + span { color:#d8dccb }
.battle-highlight .cost { color:#ffb799 }
.battle-highlight .even { color:#d8dccb }
.battle-settlement h3 { margin:0; font-size:clamp(20px,2.3vw,26px); color:inherit; }
.battle-settlement[data-tone="success"] h3 { color:#f4deb0; }
.battle-settlement[data-tone="warning"] h3 { color:#ffc4ae; }
.battle-settlement:is([data-tone="success"],[data-tone="warning"]) h3::after {
  content:""; display:block; width:min(100%, 15rem); height:1px; margin:5px 0 1px;
}
.battle-settlement[data-tone="success"] h3::after {
  background:linear-gradient(90deg,#dac189,transparent);
  transform-origin:left; animation:result-line .5s ease-out both;
}
.battle-settlement[data-tone="warning"] h3::after {
  background:linear-gradient(90deg,#d78c77,transparent);
}
.battle-settlement p { margin:6px 0; color:inherit; line-height:1.45; }
.settlement-reading { min-height:0; overflow:auto; overflow-wrap:anywhere; scrollbar-width:thin; overscroll-behavior:contain; }
.settlement-reading .battle-next {color:#f7dda3}
.battle-settlement .battle-final-vitals {color:#c6d5cb}
.battle-settlement .battle-gains {margin-block:9px; padding-block:7px; border-block:1px solid #c9b87d55}

.settlement-actions button {min-height:38px;line-height:1.4}
@media (max-height:680px) { .battle-settlement {max-height:72%;padding:9px 14px} }
.battle-final-vitals { font-size:.9em; font-variant-numeric:tabular-nums; }
.battle-gains, .battle-gains ul { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 12px; }
.battle-gains ul { margin:0; padding:0; list-style:none; }
.battle-gains li { font-variant-numeric:tabular-nums; }
.battle-gains [data-good="true"] { color:#c5e5bd; }
.battle-gains [data-good="false"] { color:#ffc2ac; }
.battle-gains .battle-unlock { color:#f4deb0; font-weight:600; }
.settlement-actions { display:flex; align-items:center; flex-wrap:wrap; gap:6px 18px; margin-top:8px; font-size:var(--scene-panel-detail,14px); }
.settlement-actions > button { margin-inline-end:auto; font-size:var(--scene-panel-text,16px); }
.settlement-actions button { width:auto; padding:6px 15px; background:#d5bd85; color:#13241f; border:1px solid #e1cc9d; border-radius:4px; }
.settlement-actions button:hover, .settlement-actions button:focus-visible { background:#edd5a0; color:#13241f; }

@keyframes settlement-arrive { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:translateY(0); } }
@keyframes settlement-fade { from { opacity:0; } to { opacity:1; } }
@keyframes result-line { from { transform:scaleX(0); } to { transform:scaleX(1); } }
@media (prefers-reduced-motion:reduce) { .battle-settlement, .battle-settlement h3::after { animation:none; } }
</style>
