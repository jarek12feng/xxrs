<script setup lang="ts">
import { computed, ref, watch } from "vue";
import SnowSupplyPanel from "./SnowSupplyPanel.vue";
import type { State, Intent } from "../world";
import {
    estateQuote, estatePay,
  estateRelationship,
  jobName,
  type BenchAction,
} from "./rules";
import { resourceNames, type ResourceAmounts, type Resource } from "../economy";
import { revisitView } from "../world-revisits/projection";
import { PACKING_HERB_SAVING } from "./benefits";
import WestBankSign from "./WestBankSign.vue";
import { firstEscortClue } from "./escort";
import { apprenticeOrder } from "./apprentice-order";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const life = computed(() => props.game.estateLife);
const work = computed(() => life.value.work);
const handover = ref<HTMLElement>();
watch(() => life.value.completed.medicine, (count, before) => {
  if (count > before) handover.value?.scrollIntoView?.({ block: "nearest" });
}, { flush: "post" });
const apprentice = computed(() => {
  const offer = !work.value && apprenticeOrder(props.game);
  return offer && { ...offer, quote: estateQuote(props.game, offer.action) };
});
function duration(months: number) {
  return months
    ? `耗时${months}月 · 完成后年龄${Math.floor((props.game.age + months) / 12)}岁${(props.game.age + months) % 12}月 · 余寿${Math.max(0, props.game.limit - props.game.age - months)}月`
    : "不耗年月";
}
const clue = computed(() => firstEscortClue(life.value));
const hasCompletedWork = computed(() => life.value.completed.medicine > 0 || life.value.completed.escort > 0);
const refined = computed(() => props.game.realm === 1 && props.game.foundationJourney.growth.refined);
const relation = computed(() => estateRelationship(props.game));
const labels: Record<BenchAction, string> = {
  buy: "直接购药",
  medicine: "真火炼潮药",
  escort: "查药签上的逆印",
  dry: "真火缓烘",
  cool: "引诀散热",
  separate: "分层隔湿",
  ridge: "真元照印",
  canal: "循水脉回溯",
  repair: "温养灵印",
  herbs: "交接 · 领取灵蕴草",
  stones: "交接 · 领取灵石",
  learn: "携记录向岑霁求教",
  cancel: "交还未完合作",
};
const hints = computed<Record<BenchAction, string>>(() => ({
  buy: "按需购药",
  medicine: `备药一月、封存两月，缓烘另计。得${estatePay(life.value,"medicine").choice}。`,
  escort: `${life.value.completed.escort ? "弟子已验两印，只需镇住末印" : "合齐三印，查明药气去向"}。得${estatePay(life.value,"escort").choice}。`,
  dry: "省辅药、耗一月：湿气−2、余热+2；余热不可超过4。",
  cool: "余热−2，不耗灵草。",
  separate: life.value.packing
    ? "用已学封药手法，湿气−1、余热−1，不耗灵草。"
    : "耗一株灵草引水，湿气−1、余热−1。",
  ridge: `灵印损耗+${life.value.packing ? 1 : 2}，不可超过4。`,
  canal: refined.value && work.value?.progress === 1 ? "凝练灵元映出第二印，省一月，无损。" : "水脉行缓，灵印无损。",
  repair: "引泉温养，损耗−2。",
  herbs: "可用于筑基丹方。",
  stones: "可用于购药、工坊或旅行准备。",
  learn: `完成任一合作后可学分层封药：制药隔湿免耗草，真元照印损耗降低；自行处理寒髓晶省辅草${PACKING_HERB_SAVING}。`,
  cancel: "无报酬；已耗物资、年月不退。以后可重新接下。",
}));
const actions = computed(() =>
  (work.value
    ? [
        ...(work.value.kind === "medicine"
          ? ["dry", "cool", "separate"]
          : work.value.progress < 3 ? ["ridge", "canal", ...(work.value.strain ? ["repair"] : [])] : []),
        ...(work.value.kind === "medicine" || work.value.progress === 3 ? ["herbs", "stones"] : []),
        "cancel",
      ]
    : ["medicine", "escort", ...(!life.value.packing ? ["learn"] : [])]
  ).map((a) => ({
    id: a as BenchAction,
    label: a === "escort" && life.value.completed.escort ? "为弟子镇住末印"
      : labels[a as BenchAction] + (a === "herbs" || a === "stones"
        ? " " + estatePay(life.value, work.value!.kind)[a === "herbs" ? "materials" : "stones"] : ""),
    hint: hints.value[a as BenchAction],
    quote: estateQuote(props.game, a as BenchAction),
  })),
);
const amounts = (v: ResourceAmounts) =>
  Object.entries(v)
    .map(([k, n]) => `${resourceNames[k as Resource]}${n}`)
    .join("、");
const oldOffer = computed(() => revisitView(props.game, "estate")?.offers[0]);
const buyError = computed(() => estateQuote(props.game, "buy").error);
function buy() {
  emit("act", { type: "estateLife", action: "buy" });
}
</script>
<template>
  <section class="estate-life" aria-label="药庄合作">
    <section v-if="apprentice" class="apprentice" aria-label="山祠传下的手艺">
      <p>{{ apprentice.line }}</p>
      <button type="button" :disabled="busy || !!apprentice.quote.error"
        @click="emit('act', { type: 'estateLife', action: apprentice.action })">
        {{ apprentice.label }} · 接下潮药
      </button>
      <small>{{ apprentice.herbs ? '自备灵草 ' + apprentice.herbs + ' 株' : '免备辅草' }} · 初始湿气 {{ apprentice.wet }} / 4</small>
      <small>{{ duration(apprentice.quote.months) }}</small>
      <small v-if="apprentice.quote.error" class="reason">{{ apprentice.quote.error }}</small>
    </section>
    <p v-if="work?.kind === 'medicine' && life.last" class="receipt" role="status">{{ life.last }}</p>
    <p v-else>
      <span v-if="refined" class="estate-refinement">你抬手拂过泉面，第二重印纹清晰可辨。</span>
      <template v-if="!refined || hasCompletedWork">{{ relation }}</template>
    </p>
    <div v-if="!work && hasCompletedWork" class="settled-shelf" aria-label="药庄交接记录">
      <span v-if="life.completed.medicine">封存药签 · 潮药已验收 {{life.completed.medicine}} 批</span>
      <span v-if="life.completed.escort">灵印谱 · 已合印 {{life.completed.escort}} 次</span>
    </div>
    <p v-if="!work">
      两类合作各在交清十二月后补货，也可按需购药。
    </p>
    <p v-if="life.packing" class="learned">
      已领悟 · 分层封药：隔湿免耗草，照印损耗减半；自行处理寒髓晶省辅草{{ PACKING_HERB_SAVING }}。
    </p>
    <div v-if="work" class="workbench" :class="work.kind" aria-live="polite">
      <strong>{{ jobName(work.kind) }}</strong>
      <template v-if="work.kind === 'medicine'">
        <div class="leaves" aria-hidden="true">
          <i v-for="n in 4" :key="n" :class="{ wet: n <= work.progress }"></i>
        </div>
        <p>湿气 {{ work.progress }} / 4 · 余热 {{ work.strain }} / 4</p>
        <p>封存条件：湿气尽、余热不超过1。余热过高先散热，药案可暂放。</p>
      </template>
      <template v-else>
        <div class="baskets" aria-hidden="true">
          <i
            v-for="n in 3"
            :key="n"
            :class="{ delivered: n <= work.progress }"
            >{{ n <= work.progress ? "已合" : "待验" }}</i
          >
        </div>
        <p>已合 {{ work.progress }} / 3 印 · 灵印损耗 {{ work.strain }} / 4</p>
        <template v-if="clue">
          <p v-if="life.last && work.progress" class="receipt" role="status">{{ life.last }}</p>
          <p class="escort-clue">{{ clue }}</p>
          <WestBankSign :game="game" :busy="busy" @act="emit('act', $event)" />
        </template>
        <p v-else>弟子已验过前两印，末印由你主持。</p>
      </template>
    </div>
    <div class="choices">
      <article v-for="a in actions" :key="a.id">
        <button
          :disabled="busy || !!a.quote.error"
          @click="emit('act', { type: 'estateLife', action: a.id })"
        >
          {{ a.label }}
        </button>
        <p>{{ a.hint }}</p>
        <small
          >{{ duration(a.quote.months) }}{{
            amounts(a.quote.cost) ? " · 消耗" + amounts(a.quote.cost) : ""
          }}</small
        >
        <small v-if="a.quote.error" class="reason">{{ a.quote.error }}</small>
      </article>
    </div>
    <SnowSupplyPanel v-if="!work" :game="game" :busy="busy" @act="emit('act',$event)" />
    <details>
      <summary>直接购药与用途</summary>
      <p>灵草可供原有工坊自炼丹药；不想等待下一批合作时，可按需购买。</p>
      <button :disabled="busy || !!buyError" @click="buy">
        购灵草4 · 灵石{{ oldOffer?.cost.stones ?? 8 }} · 不耗年月</button
      ><small v-if="buyError">{{ buyError }}</small>
    </details>
    <p v-if="life.last && work?.kind !== 'medicine' && !(clue && work?.progress)" ref="handover" class="receipt" role="status">{{ life.last }}</p>
    <p class="optional">
      此处合作不影响境界资格。可离庄修行或远游，已做的步骤保留；亦可交还合作。
    </p>
  </section>
</template>
<style scoped>
.settled-shelf{display:flex;gap:10px;flex-wrap:wrap;padding:10px 0}.settled-shelf span{padding:8px 12px;border:1px solid #baa16c;color:#e4d3a9;background:#bca47018;border-left:4px double #baa16c}
.estate-life {
  color: #eee4c9;
}
.apprentice { border-bottom: 1px solid #baa16c77; padding-bottom: 8px; }
.apprentice button { margin-bottom: 4px; }
.escort-clue { padding-left: 12px; border-left: 3px double #cfa368; color: #ffe5a9; }
.estate-life p {
  line-height: 1.65;
  margin: 8px 0;
}
.estate-refinement {
  color: #ffedbb;
}
@media (prefers-reduced-motion: no-preference) {
  .estate-refinement {
    animation: estate-refinement-light 650ms ease-out;
  }
  @keyframes estate-refinement-light {
    from { background-color: #c2b57936; }
    to { background-color: transparent; }
  }
}
.choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.choices article {
  padding: 10px;
  border: 1px solid #8c9c7866;
  background: #152f2b99;
}
.estate-life button {
  min-height: 42px;
  padding: 9px 12px;
  background: #294a40;
  color: #ffedbb;
  border: 1px solid #ad9e74;
  cursor: pointer;
  text-align: left;
}
.estate-life button:disabled {
  opacity: 0.5;
  cursor: default;
}
.estate-life button:focus-visible,
.estate-life summary:focus-visible {
  outline: 2px solid #ffe5a2;
  outline-offset: 3px;
}
.estate-life small {
  display: block;
  line-height: 1.6;
  color: #d0c9b4;
}
.reason {
  color: #edba9c !important;
}
.workbench {
  padding: 12px;
  background: #263d3066;
  border: 1px solid #9eaa78;
}
.leaves,
.baskets {
  display: flex;
  gap: 14px;
  margin: 12px;
}
.leaves i {
  width: 32px;
  height: 18px;
  border-radius: 70% 5%;
  background: #aa9865;
  transform: rotate(-18deg);
}
.leaves i.wet {
  background: #5c9d7c;
  box-shadow: 0 0 0 2px #81bdc35c;
}
.baskets i {
  font-style: normal;
  border: 2px double #a08a61;
  padding: 8px;
  background: #65523155;
}
.baskets i.delivered {
  background: #5b89645e;
  border-color: #b7c58b;
}
.receipt,
.learned {
  padding: 10px;
  border-left: 2px solid #c2b579;
  background: #4e684633;
}
.optional {
  font-size: 0.9em;
  color: #c3c7b1;
}
.estate-life details {
  margin: 14px 0;
}
.estate-life summary {
  cursor: pointer;
  padding: 8px 0;
}
@media (max-width: 600px) {
  .choices {
    grid-template-columns: 1fr;
  }
}
</style>
