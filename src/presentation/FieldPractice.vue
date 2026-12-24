<script setup lang="ts">
import { activityName, workName } from "../realm-work";
import { computed, ref, watch } from "vue";
import { type Intent, type State, actionError, techniques } from "../core";
import { hasSeal } from "../turning-point/borrow";
import { swordFlow } from "../progression/cultivation";
import { sharedRoot } from "../progression/root-harvest";
import { tideForecast } from "../progression/confluence";
import { currentPractice, practiceSafeUntil } from "../progression/field-practice";
import {
  formatLifeMonths as time,
  monthsAtCurrentRate,
} from "../progression/cultivation";
import { spiritArray } from "../progression/spirit-array";
import { formatStones } from "../economy";
import { originWindow } from "../origin-road/window";
import { remainingWatch } from "../nascent-journey/gate-witness";
const props = defineProps<{ game: State; busy: boolean; plan?: number }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const hire = ref(false);
const q = computed(() => currentPractice(props.game, hire.value));
const gathering = computed(() => activityName(props.game.realm,"gather","采药"));
const windowText = computed(() => {
  const offer = q.value!;
  const now = props.game.month;
  if (offer.p.elapsed) return "途中暂歇";
  if (now > offer.lastStart || (offer.ready ?? 0) > offer.deadline) return "准备已来不及";
  if (offer.months) {
    const wait = offer.lastStart - now;
    return (wait ? "最迟 " + time(wait) + " 后开始" : "本月须开始") +
      ({ spring: gathering.value, blade: "磨剑", breath: "调息" }[offer.p.form]);
  }
  return offer.deadline === now ? "仅此月" : "余 " + time(offer.deadline - now);
});
const closing = computed(() => {
  const last = practiceSafeUntil(q.value, props.game.month);
  return last !== undefined && props.game.month + (props.plan ?? 0) > last;
});
const open = ref(false),
  confirm = ref(false);
watch(
  () => props.game,
  () => {
    confirm.value = false;
    hire.value = false;
  },
);
const heading = ref<HTMLButtonElement>();
defineExpose({
  reveal() {
    open.value = true;
    confirm.value = false;
    heading.value?.focus({ preventScroll: true });
    heading.value?.scrollIntoView({ block: "start" });
  },
});
const tides = computed(() => tideForecast(props.game, hire.value));
const watchLeft = computed(() => remainingWatch(props.game));
function span(months: number | null) {
  if (months === null) return "余寿不足";
  const left = watchLeft.value;
  return time(months) + (left !== undefined && months > left ? "（过约）" : "");
}
const ledger = computed(() => {
  const s = props.game,
    offer = q.value!;
  const remaining = s.limit - s.age - offer.cost;
  const missing = [
    360 - s.qi,
    600 - s.foundationJourney.cultivation,
    1200 - s.outerSea.cultivation,
    2400 - s.nascentJourney.growth.cultivation,
  ][s.realm]!;
  const ordinary = tides.value
    ? (tides.value.seek ?? s.limit - s.age) - offer.cost
    : monthsAtCurrentRate(s, missing - offer.gathered);
  const after = swordFlow(s) ? { ...s, qi: s.qi + offer.gain } : s;
  const saving =
    monthsAtCurrentRate(s, missing) -
    monthsAtCurrentRate(after, missing - offer.gain);
  const array = spiritArray(s);
  const fast = monthsAtCurrentRate(s, missing - offer.gathered, array.bonus);
  const danger = remaining <= ordinary + 240;
  const road = originWindow(s);
  const clash =
    road &&
    s.month +
      offer.cost +
      monthsAtCurrentRate(s, road.target - s.qi - offer.gathered) >
      road.deadline
      ? road.title + "恐赶不上，赴约需修为 " + road.target + "。"
      : watchLeft.value !== undefined && offer.cost > watchLeft.value
        ? "归来时旧闸之约已过期。立碑前可先回旧闸续守。"
        : "";
  return { remaining, ordinary, saving, fast, danger, clash, array };
});
const prepare = computed(() => {
  const s = props.game,
    o = q.value!;
  const title = {
    gather: gathering.value+"培根",
    train: "历练剑意",
    cultivate: "静坐磨剑",
    work: workName(s.realm)+"调息",
  }[o.activity];
  const error =
    o.blocked ||
    actionError(s, o.activity) ||
    (s.limit - s.age <= o.months ? "余寿不足" : "");
  return { title, error };
});
</script>
<template>
  <section v-if="q" class="field-practice">
    <small v-if="swordFlow(game) && (q.expired || q.p.choice)">截流手 · 修为 300 前，听松剑经吐纳增效七成半。</small>
    <small v-if="q.expired"
      >{{ q.path.name }} · 已错过，无法再借此修行或追索</small
    >
    <small v-else-if="q.p.choice"
      >{{ q.path.name }} ·
      {{
        q.p.choice === "retreat"
          ? "已化入修为"
          : q.p.spent
            ? "已用过护持"
            : q.path.prize
      }}</small
    >
    <small v-if="game.nascentJourney.confluence && q.p.choice">{{
      q.p.choice === "seek"
        ? q.p.hired
          ? "合授辨潮 · 部分潮汛已融入行功"
          : "亲授辨潮 · 两岸潮汛已融入行功"
        : "静室自参 · 可借灵阵与丹纹归一"
    }}</small>
    <template v-if="!q.expired && !q.p.choice">
      <button
        ref="heading" class="field-open"
        :aria-expanded="open"
        @click="
          open = !open;
          confirm = false;
        "
      >
        {{ q.path.name }} · {{ techniques[q.p.form].name }} ·
        {{ open ? "收起" : "查看取舍" }}
        <small class="timing">{{ windowText }}<span v-if="closing" class="warn"> · 此次闭关会错过</span></small>
      </button>
      <small v-if="swordFlow(game)">截流手 · 修为 300 前，听松剑经吐纳增效七成半。开阵加成另计。</small>
      <div v-if="open" class="field-ledger">
        <p class="field-sign">{{ q.sign }}</p>
        <p v-if="game.journey.main !== q.p.form" class="warn">这桩机缘认的是{{techniques[q.p.form].name}}。换回原主修可接着准备。</p>
        <p v-if="!game.realm && game.qiJourney.sealUse" class="warn">回流已入借岁阵，仍可追索泉心。</p>
        <p v-else-if="hasSeal(game)" class="warn">收功会耗尽回流，借岁阵随之失效。也可启阵后下泉护脉。</p>
        <p v-if="q.months">
          {{
            q.p.form === "spring"
              ? (q.p.progress ? "已培根 "+q.p.progress+" 月，再"+gathering+" "+q.months+" 月，随后等 " : gathering+"满三月，再候 ") +
                time(q.path.ripen) +
                "。其间可修行或外出。"
              : q.p.form === "blade"
                ? (q.activity==="cultivate" ? "清修或布阵一月便会引动剑鸣。" : "先历练一月引动剑鸣。")+"剑鸣最多留三个月，长关会错过。"
                : workName(game.realm)+"与灵阵行功可合计，已调息 "+q.p.progress+" 月，还差 "+q.months+" 月。"
          }}
        </p>
        <p v-else-if="q.ready && q.ready > game.month">
          药根还需 {{ time(q.ready - game.month) }} 成熟，可先行走或打坐。
        </p>
        <button
          v-if="
            q.ready &&
            q.ready > game.month &&
            q.ready <= q.deadline &&
            !q.blocked &&
            !actionError(game, 'cultivate') &&
            game.limit - game.age > q.ready - game.month
          "
          :disabled="busy"
          @click="
            emit('act', {
              type: 'advance',
              activity: 'cultivate',
              months: q.ready - game.month,
            })
          "
        >
          边修边候 · 最多 {{ time(q.ready - game.month) }}
        </button>
        <p
          v-if="
            !q.p.elapsed && (game.month > q.lastStart || (q.ready ?? 0) > q.deadline)
          "
          class="warn"
        >
          {{ q.p.form === 'spring' ? '已等不及药熟，勿为此再采药。' : '余下时日已不足以备齐所需。' }}
        </p>
        <template v-else-if="q.months">
          <button
            :disabled="busy || !!prepare.error"
            @click="
              emit('act', {
                type: 'advance',
                activity: q.activity,
                months: q.months,
              })
            "
          >
            {{ prepare.title }} {{ time(q.months) }} ·
            {{ prepare.error || "备齐所需" }}
          </button>
          <button
            v-if="
              q.p.form === 'breath' &&
              !prepare.error &&
              !actionError(game, 'cultivate') &&
              ledger.array.affordable >= q.months
            "
            :disabled="busy"
            @click="
              emit('act', {
                type: 'advance',
                activity: 'cultivate',
                spiritArray: true,
                months: q.months,
              })
            "
          >
            开阵 {{ time(q.months) }} · 耗
            {{ formatStones(ledger.array.cost * q.months) }}灵石
          </button>
        </template>
        <p v-else-if="q.blocked">{{ q.blocked }}</p>
        <template v-if="!q.p.elapsed && (game.realm || !game.qiJourney.sealUse)">
          <p>
            <template v-if="q.root?.picked">活根已入丹，收功只能取余息。</template>
            <template v-else-if="q.root && game.daoLineage?.practice?.last !== 6">收功会耗用活根，后期灵田入丹少得 {{sharedRoot}} 婴元。追索可留根，卖药不受影响。</template>
            <template v-if="q.sword?.spent">剑势已入丹，只能补足余韵。</template>
            <template v-else-if="q.sword?.edge || (!q.sword && q.swordBonus)">剑鸣未歇，收功多得五成。</template>
            收功可得修为 +{{ q.gain }}<template v-if="!tides">，约省 {{time(ledger.saving)}} 清修</template>。
            <template v-if="q.sword && !q.sword.spent">与本阶段收剑入定共用一次剑势。追索可保留收剑机会。<template v-if="!q.sword.edge">先打通异象二重再收功，最多可得 {{q.sword.full}}。</template></template>
          </p>
          <button
            v-if="!q.retreatError"
            :disabled="busy"
            class="field-retreat"
            @click="emit('act', { type: 'fieldPractice', choice: 'retreat' })"
          >
            收功入定 · 舍去线索
          </button>
        </template>
        <button
          v-if="q.price && !q.p.elapsed"
          :aria-pressed="hire"
          :disabled="busy || game.stones < q.price"
          @click="
            hire = !hire;
            confirm = false;
          "
        >
          {{ hire ? "取消协力" : q.help + " · 行期减半" }} ·
          {{ formatStones(q.price) }}灵石{{
            game.stones < q.price ? "（不足）" : ""
          }}
        </button>
        <p>
          {{ q.path.journey }} · {{ time(q.cost) }}。{{ q.path.prize }}。<strong
            v-if="q.gathered"
            >长春诀沿途扎根，另得修为 +{{ q.gathered }}。</strong
          >
        </p>
        <div v-if="tides" class="tide-forecast">
          <p>
            {{
              hire || q.p.hired
                ? "两岸分守，行期减半，亲历的潮汛也少些。"
                : "观潮传法，往后归一更快。"
            }}估至婴元 2399，已计行期。
          </p>
          <p v-if="!q.p.elapsed">
            收功自参 · 清修 {{ span(tides.retreat) }}，全程开阵
            {{ span(tides.retreatArray) }}
          </p>
          <p :class="{ warn: ledger.danger }">
            观潮传法 · 清修 {{ span(tides.seek) }}，全程开阵
            {{ span(tides.seekArray) }}
          </p>
          <p v-if="tides.seekPrice !== tides.retreatPrice">
            活根分扎两岸，清修不耗灵石。开阵时每月阵费由 {{formatStones(tides.retreatPrice)}} 增至 {{formatStones(tides.seekPrice)}} 灵石。
          </p>
          <p v-if="watchLeft !== undefined">
            旧闸接应{{
              watchLeft ? "还剩 " + time(watchLeft) : "只余本月"
            }}。若会过约，可先到旧闸续守。
          </p>
          <details class="array-budget">
            <summary>按现有灵石估算 · 先开阵，钱尽转清修</summary>
            <p v-if="!q.p.elapsed">收功可付 {{ time(tides.budget.retreatMonths) }} 阵费，约需 {{ span(tides.budget.retreat) }}。</p>
            <p>{{ hire ? '先扣协力费，' : '' }}观潮后可付 {{ time(tides.budget.seekMonths) }} 阵费，约需 {{ span(tides.budget.seek) }}。</p>
            <p v-if="!q.p.elapsed && tides.budget.retreat !== null && tides.budget.seek !== null">
              同到婴元 2399，观潮{{ tides.budget.seek === tides.budget.retreat ? '与收功同月抵达' :
                (tides.budget.seek > tides.budget.retreat ? '多用 ' : '少用 ') + time(Math.abs(tides.budget.seek - tides.budget.retreat)) }}，叩门时可借引渡人再试一次。
            </p>
          </details>
          <small>筹资、工程、准备与破关另计。另得机缘可提前。</small>
        </div>
        <p v-else :class="{ warn: ledger.danger }">
          返程余寿 {{ time(ledger.remaining) }}，若只清修，到圆满约需
          {{ time(ledger.ordinary) }}。{{
            ledger.danger
              ? (ledger.ordinary >= ledger.remaining
                  ? "照此清修恐寿尽。"
                  : "寿末二十年行功渐慢，宜留余地。") +
                "开阵约需 " +
                time(ledger.fast) +
                "，每月耗" +
                formatStones(ledger.array.cost) +
                "灵石，筹资另计。"
              : "另寻秘境可提早，破关另计。"
          }}
        </p>
        <p v-if="ledger.clash" class="warn">{{ ledger.clash }}</p>
        <p
          v-if="
            q.seekError &&
            !q.blocked &&
            q.ready !== undefined &&
            q.ready <= game.month
          "
        >
          {{ q.seekError }}
        </p>
        <button
          v-if="!q.seekError && !confirm"
          :disabled="busy"
          class="field-seek"
          @click="confirm = true"
        >
          {{ q.p.elapsed ? "接续" : "追索机缘" }} · {{ time(q.cost) }}
        </button>
        <template v-if="confirm && !q.seekError">
          <button
            class="field-confirm"
            :disabled="busy"
            @click="
              emit('act', {
                type: 'fieldPractice',
                choice: 'seek',
                ...(hire ? { hire: true as const } : {}),
              })
            "
          >
            确认动身 · 耗时 {{ time(q.cost)
            }}{{ hire ? " · 付" + formatStones(q.price) + "灵石" : "" }}
          </button>
          <button :disabled="busy" @click="confirm = false">再想想</button>
        </template>
      </div>
    </template>
  </section>
</template>
<style scoped>
.field-practice {
  padding: 0.4rem 0.5rem;
  background: #142c2ad9;
  color: #f2dfb4;
  border: 1px solid #b69b6066;
  border-radius: 6px;
  line-height: 1.5;
  margin-bottom: 0.4rem;
}
.field-practice .field-open {
  width: 100%;
  color: #ffe6ac;
  font-weight: 600;
}
.field-open .timing {
  display: block;
  color: #d2e6d7;
  font-size: 14px;
}
.field-ledger {
  display: grid;
  gap: 6px;
  margin-top: 6px;
  font-size: 14px;
}
.field-ledger p {
  margin: 0;
  color: #e0e7d6;
}
.field-practice .warn {
  color: #ffbc89;
}
.field-practice button {
  white-space: normal;
  line-height: 1.4;
  height: auto;
  min-height: 32px;
  padding: 5px;
}
</style>
