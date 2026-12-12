<script setup lang="ts">
import { computed, onMounted, ref, useId } from 'vue';
import type { ActionReceipt } from '../../action-feedback';
import type { CombatSnapshot } from './sequence';
import { formatStones } from '../../economy';
import { blockRepeatedCommand } from './command-focus';

const props = defineProps<{ receipt: ActionReceipt & { gainsLabel?: string; breakdown?: string }; nextLabel: string; final?: CombatSnapshot }>();
const emit = defineEmits<{ continue: [] }>();
const continueButton = ref<HTMLButtonElement>();
const titleId = useId();
const notes = computed(() => props.receipt.notes.flatMap(note => note.split('本场交锋：')).filter(Boolean));
const summary = computed(() => {
  const lead = props.receipt.escortDelivery?.text ?? notes.value.find(note => /[。！？]/.test(note)) ?? notes.value[0];
  return lead?.match(/^[^。！？]*[。！？]/)?.[0] ?? lead;
});
const details = computed(() => [
  ...notes.value.filter(note => note !== summary.value),
  ...(props.receipt.payoff ?? []),
  ...(props.receipt.escortDelivery ? [props.receipt.escortDelivery.text] : []),
]);
const changes = computed(() => props.receipt.changes.filter(change => change.before !== change.after));
function amount(label: string, value: number) {
  const size = label === '灵石' ? formatStones(Math.abs(value)) : Math.abs(value);
  return `${value < 0 ? '−' : '+'}${size}`;
}
onMounted(() => {
  const button = continueButton.value;
  if (!button || button.closest('[inert]')) return;
  const active = button.ownerDocument.activeElement;
  const dialogHeading = button.closest('[role="dialog"]')?.getAttribute('aria-labelledby');
  if (!active || !active.isConnected || active === button.ownerDocument.body ||
      active.hasAttribute('data-combat-skip') || (dialogHeading && active.id === dialogHeading)) {
    button.focus({ preventScroll: true });
  }
});
</script>

<template>
  <section class="battle-settlement" :data-tone="receipt.tone" :aria-labelledby="titleId">
    <h3 :id="titleId">{{ receipt.title }}</h3>
    <div class="settlement-reading">
      <p v-if="summary" class="battle-summary">{{ summary }}</p>
      <p v-if="final" class="battle-final-vitals">终局气势　你 {{ final.player }} · {{ final.enemyName }} {{ final.enemy }}</p>
      <p v-if="receipt.breakdown" class="battle-final-vitals">{{ receipt.breakdown }}</p>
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
      <details v-if="details.length"><summary>查看战报</summary><p v-for="(note, index) in details" :key="index">{{ note }}</p></details>
    </div>
    <div class="settlement-actions">
      <button ref="continueButton" :aria-describedby="titleId" @keydown="blockRepeatedCommand" @click="emit('continue')">{{ nextLabel }}</button>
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
.battle-settlement[data-tone="neutral"] { border-top-color:#96a9a5; }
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
.settlement-reading { min-height:0; overflow:auto; overflow-wrap:anywhere; }
.battle-final-vitals { font-size:.9em; font-variant-numeric:tabular-nums; }
.battle-gains, .battle-gains ul { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 12px; }
.battle-gains ul { margin:0; padding:0; list-style:none; }
.battle-gains li { font-variant-numeric:tabular-nums; }
.battle-gains [data-good="true"] { color:#c5e5bd; }
.battle-gains [data-good="false"] { color:#ffc2ac; }
.battle-gains .battle-unlock { color:#f4deb0; font-weight:600; }
.settlement-actions { margin-top:8px; }
.settlement-actions button { width:auto; padding:6px 15px; background:#d5bd85; color:#13241f; border:1px solid #e1cc9d; border-radius:4px; }
.settlement-actions button:hover, .settlement-actions button:focus-visible { background:#edd5a0; color:#13241f; }
.settlement-reading summary { cursor:pointer; color:#e1c992; }
@keyframes settlement-arrive { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:translateY(0); } }
@keyframes settlement-fade { from { opacity:0; } to { opacity:1; } }
@keyframes result-line { from { transform:scaleX(0); } to { transform:scaleX(1); } }
@media (prefers-reduced-motion:reduce) { .battle-settlement, .battle-settlement h3::after { animation:none; } }
</style>
