<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Intent, State } from "../world";
import { formatStones } from "../economy";
import { formatLifeMonths } from "../progression/cultivation";
import { qiQuote } from "../qi-journey/rules";
import { retreatPlan } from "../retreat";
import { sealPrice, sealResult, sealTarget, sealYears, type SealUse } from "../turning-point/borrow";
import { hirePrice, roadClue } from "./rules";
import { originWindow } from "./window";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const panel = ref<HTMLDialogElement>();
const selection = ref<SealUse>();
const reading = ref(false);
watch(() => props.game, () => { panel.value?.close(); });
const offers = computed(() => (["seal:stones", "seal:years"] as const).map(action => {
  const quote = qiQuote(props.game, action);
  const years = action === "seal:years";
  return {
    action, years, qi: sealResult(props.game, action),
    title: years ? "以寿元入阵" : "以灵石入阵",
    cost: years ? `永久折寿 ${sealYears} 年` : `耗阵枢与 ${formatStones(sealPrice)} 灵石`,
    error: quote.error,
    months: quote.months,
    stones: props.game.stones - (quote.settlement.cost.stones ?? 0),
    life: props.game.limit - props.game.age - quote.months - (years ? sealYears * 12 : 0),
  };
}));
const current = computed(() => offers.value.find(o => o.action === selection.value && !o.error));
const timing = computed(() => {
  const s = props.game;
  const window = originWindow(s);
  if (!window || !reading.value) return "";
  const remaining = window.deadline - s.month - offers.value[0].months;
  if (remaining < 0) return "本月须动身，启阵会错过" + window.title + "。";
  if (s.qi >= window.target) return "修为已够赴约，可先看案上路引。";
  const plain = retreatPlan(s, "long", window.target).monthsToTarget;
  return plain === null ? "余寿不足以清修至赴约所需修为。" :
    `清修至 ${window.target} 约需 ${formatLifeMonths(plain)}` +
    (s.month + plain > window.deadline ? `，会错过${window.title}。` : "，尚在行期内。");
});
const forecast = computed(() => {
  const s = props.game, offer = current.value;
  if (!offer) return "";
  const window = originWindow(s);
  const after = {
    ...s, month: s.month + offer.months, age: s.age + offer.months,
    limit: s.limit - (offer.years ? sealYears * 12 : 0), qi: offer.qi,
  };
  const compareRoad = window && s.qi < window.target && after.month <= window.deadline;
  const target = window && compareRoad ? window.target : offer.qi;
  const need = retreatPlan(after, "long", target).monthsToTarget;
  if (need === null) return "出阵后余寿不足以清修赴约。";
  const plain = retreatPlan(s, "long", target).monthsToTarget;
  const savedMonths = plain === null ? 0 : plain - offer.months - need;
  const net = savedMonths - (offer.years ? sealYears * 12 : 0);
  const life = net ? "，届时余寿" + (net > 0 ? "多 " : "少 ") + formatLifeMonths(Math.abs(net)) : "，届时余寿相同";
  const saved = plain === null ? "" : `修至 ${target} 比清修快 ${formatLifeMonths(savedMonths)}` +
    (offer.years ? life : "") + "。";
  if (!window || !compareRoad) return saved;
  const left = window.deadline - after.month - need;
  if (left < 0) return saved + "出阵后只靠清修仍会迟 " + formatLifeMonths(-left) + "，须另寻加速之法。";
  if (need >= offer.life - 1) return saved + "修为虽够，余寿已不足赴约。";
  if (!need && !left) return saved + "出阵当月就要动身。";
  return saved + (need ? "再清修 " + formatLifeMonths(need) + " 可赴约，" : "可直接赴约，") +
    (left ? "尚余 " + formatLifeMonths(left) + "。" : "当月须动身。");
});
const warning = computed(() => {
  const s = props.game, option = current.value, window = originWindow(s);
  if (!option || !window || s.month + option.months > window.deadline) return "";
  if (option.life <= 1) return "出阵后余寿不足一趟来回。";
  if (!roadClue(s).skilled && option.stones < hirePrice)
    return "出阵后尚缺 " + formatStones(hirePrice - option.stones) + " 灵石雇人赴约。";
  return "";
});
function inspect() {
  selection.value = undefined;
  reading.value = true;
  panel.value?.showModal();
}
function commit() {
  if (props.busy || !panel.value?.open || !current.value) return;
  const action = current.value.action;
  selection.value = undefined;
  panel.value.close();
  emit("act", { type: "qiJourney", action });
}
</script>

<template>
  <div class="seal-scroll">
    <button type="button" class="map" :disabled="busy" @click="inspect">
      <img src="/art/items/manual-lantern.webp" alt="">
      <span>借岁阵图<small>一月最多至 {{ sealTarget }}</small></span>
    </button>
    <dialog ref="panel" aria-labelledby="seal-title" @keydown.stop @close="reading = false">
      <header>
        <h2 id="seal-title">内府遗刻 · 借岁阵</h2>
        <button type="button" @click="panel?.close()">收起</button>
      </header>
      <p>行功一月，阵成图毁。最多修至 {{ sealTarget }}，代价照付。<template v-if="!game.fieldPractice?.qi?.choice">回流入阵后，不可再用泉底回流收功，仍可下泉护脉。</template></p>
      <p v-if="timing" class="gold">{{ timing }}</p>
      <div class="payments">
        <button v-for="o in offers" :key="o.action" type="button" :disabled="busy || !!o.error"
          :aria-pressed="selection === o.action" @click="selection = o.action">
          {{ o.title }}<small>修为 {{ game.qi }} → {{ o.qi }}（+{{ o.qi - game.qi }}）</small><small>{{ o.cost }}</small>
          <small v-if="o.error" class="risk">{{ o.error }}</small>
        </button>
      </div>
      <div aria-live="polite">
        <p v-if="forecast" class="gold">{{ forecast }}</p>
        <p>灵石 {{ formatStones(game.stones) }}<template v-if="current && !current.years"> → {{ formatStones(current.stones) }}</template></p>
        <p>余寿 {{ formatLifeMonths(game.limit - game.age) }}<template v-if="current"> → {{ formatLifeMonths(current.life) }}</template></p>
        <p v-if="current && !current.years" class="risk">阵枢会碎，不能再交给裴铸换钱，或留到筑基后研修护身诀。</p>
        <p v-if="warning" class="risk">{{ warning }}</p>
      </div>
      <button v-if="current" type="button" class="confirm" :disabled="busy" @click="commit">
        确认启阵 · {{ current.cost }}
      </button>
    </dialog>
  </div>
</template>

<style scoped>
.seal-scroll { position: absolute; left: 0; bottom: calc(100% + 6px); width: 100%; }
.seal-scroll :is(dialog, button) { font-size: var(--scene-panel-text, 16px); }
.seal-scroll small { font-size: var(--scene-panel-detail, 14px); }
.map { display: flex; align-items: center; gap: 7px; width: 100%; text-align: left; }
.map img { width: 44px; height: 44px; object-fit: contain; }
button { color: #faebc8; border: 1px solid #bd9c62; border-radius: 5px; background: #18342ff7; padding: 8px 12px; cursor: pointer; }
button:is(:hover, :focus-visible, [aria-pressed=true]) { background: #385349; border-color: #ffdc83; }
button:disabled { opacity: .76; cursor: default; }
small { display: block; margin-top: 3px; }
dialog { margin: auto; width: min(540px, 92vw); max-height: 85vh; overflow: auto; padding: 16px 22px; background: #102e2afc; color: #f3e6c9; border: 1px solid #ceb477; box-shadow: inset 0 0 0 4px #293c30; border-radius: 6px; line-height: 1.55; }
dialog::backdrop { background: #08191a66; }
header { display: flex; align-items: center; justify-content: space-between; padding: 0 0 8px; }
h2 { font: 600 22px serif; margin: 0; color: #f0cf90; }
p { margin: 8px 0; }
.payments { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.gold, small { color: #efd69c; }
.risk { color: #ffbd94; }
button.confirm { width: 100%; color: #202a22; background: #ebce91; font-weight: bold; }
</style>
