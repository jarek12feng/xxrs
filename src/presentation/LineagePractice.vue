<script setup lang="ts">
import { activityName, workName } from "../realm-work";
import { echoTiming } from "../progression/echo-record";
import { sharedRoot } from "../progression/root-harvest";
import { currentPractice } from "../progression/field-practice";
import { computed, ref, watch } from "vue";
import { type Intent, type State } from "../core";
import { daoForms, retemperMonths } from "../golden-core/lineage";
import {
  lineagePlan,
  relicPrice,
  type LineageCommand,
} from "../progression/lineage-practice";
import { formatStones } from "../economy";
import { monthlyWorkIncome } from "../preparation-rates";
import { formatLifeMonths as time } from "../progression";
import {
  activeAid,
  watchDeadline,
  watchTerm,
  watchCost,
} from "../nascent-journey/gate-witness";
import { opening, refreshedAt, riftReady } from "../retreat-rift/rules";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; inspect: [] }>();
const plan = computed(() => lineagePlan(props.game));
const fieldOffer = computed(() => currentPractice(props.game));
const reveal = ref(false);
type Choice = LineageCommand["action"];
const confirm = ref<Choice | "work">();
const goal = ref(0);
const stone = (amount: number) => formatStones(amount) + "灵石";
const text = computed(() => {
  const s = props.game,
    p = plan.value;
  if (!p) return "";
  if (!s.daoLineage) return "补修丹纹";
  if (p.used) return "本阶段已收功";
  if (p.ready && !p.errors.refine && p.form === "blade")
    return `剑鸣已起 · 收剑可得${s.realm === 3 ? "婴元" : "修为"} +${p.gain}`;
  if (p.ready)
    return { spring: "药已熟", blade: "剑鸣已起", breath: "阵图已成" }[p.form];
  if (p.form === "spring")
    return p.p?.planted !== undefined
      ? "药熟尚需 " + time(p.months)
      : "灵田待种";
  if (p.form === "blade") {
    if (s.injury) return "先养伤再磨剑";
    if (!riftReady(s)) return "回静室再看异象";
    if (opening(s)) return "可入异象磨剑";
    return s.rift?.realm === s.realm && refreshedAt(s) || "剑意未聚";
  }
  return "阵图还差 " + time(p.need);
});
const watchDue = computed(() => {
  const s = props.game,
    j = s.nascentJourney;
  if (
    s.realm !== 3 ||
    j.growth.cultivation < 1199 ||
    j.pilgrimage.monument ||
    j.gate.watchPaidAt !== undefined
  )
    return false;
  return !!activeAid(s) || j.gate.response === "none";
});
const jobs = computed(() => {
  const p = plan.value,
    s = props.game;
  if (!p || p.blocked) return [];
  const targets: [number, string][] = [];
  if (!s.daoLineage) targets.push([p.retemperPrice, "补修"]);
  else if (!p.used) {
    if (p.form === "spring" && p.p?.planted === undefined)
      targets.push([p.plantPrice, "栽药"]);
    if (p.form === "breath") targets.push([p.refinePrice, "合阵"]);
  }
  if (watchDue.value && watchCost(s)) targets.push([watchCost(s), "续守"]);
  if (
    s.daoLineage &&
    s.realm === 3 &&
    !p.p?.relic &&
    !s.nascentJourney.pilgrimage.monument
  )
    targets.push([relicPrice, "温养"]);
  return targets
    .filter(([cost]) => cost > s.stones)
    .map(([cost, label]) => ({
      label,
      months: Math.ceil((cost - s.stones) / monthlyWorkIncome(s)),
    }));
});
function missesWatch(months: number) {
  const s = props.game;
  return (
    watchDue.value &&
    !!activeAid(s) &&
    s.month + months > watchDeadline(s.nascentJourney)
  );
}
function choose(action: Choice) {
  if (action === "refine" || action === "sell" || confirm.value === action)
    emit("act", { type: "lineage", action });
  else confirm.value = action;
}
function work(months: number) {
  if (confirm.value === "work" && goal.value === months)
    emit("act", { type: "advance", activity: "work", months });
  else {
    goal.value = months;
    confirm.value = "work";
  }
}
watch(
  () => props.game,
  () => {
    confirm.value = undefined;
  },
);
</script>
<template>
  <section v-if="plan" class="lineage">
    <button
      class="lineage-open"
      :aria-expanded="reveal"
      @click="
        reveal = !reveal;
        confirm = undefined;
      "
    >
      {{ daoForms[plan.form].name }} · {{ text }}　{{
        reveal ? "收起" : "查看"
      }}
    </button>
    <div v-if="reveal" class="choices">
      <p v-if="plan.blocked">{{ plan.blocked }}</p>
      <template v-else>
        <template v-if="!game.daoLineage">
          <p>{{ daoForms[plan.form].detail }} 补修后丹纹随身，不能改换。</p>
          <button
            :disabled="busy || !!plan.errors.retemper"
            @click="choose('retemper')"
          >
            {{ confirm === "retemper" ? "确认补修" : "重开丹火" }} ·
            {{ time(retemperMonths) }} · {{ stone(plan.retemperPrice) }}
          </button>
          <small v-if="plan.errors.retemper">{{ plan.errors.retemper }}</small>
        </template>
        <template v-else-if="!plan.used">
          <p>每个小境界可收功一次，修为至瓶颈为止。</p>
          <small v-if="plan.root?.withdrawn">活根已在天门回潮收功时用过。入丹少得 {{ sharedRoot }} 婴元，卖药仍按全价。</small>
          <small v-else-if="plan.root && !fieldOffer?.expired && !fieldOffer?.p.choice">入丹会先取活根，天门回潮收功少得 {{ sharedRoot }} 婴元。可改卖药，或追索天门回潮。</small>
          <small v-if="plan.form === 'breath' && game.nascentJourney.confluence && game.nascentJourney.growth.cultivation < echoTiming.first.until">留图至小试后、婴元 {{ echoTiming.first.at }} 至 {{ echoTiming.first.until - 1 }} 时，可借两岸水声分念。合阵或卖图后便不能再分念。</small>
          <template v-if="plan.form === 'spring' && !plan.ready">
            <p>
              栽下后可出行或闭关，药熟可服食或卖给药行。{{
                time(plan.months)
              }}后可收。
            </p>
            <template v-if="plan.p?.planted === undefined">
              <button
                class="plant"
                :disabled="busy || !!plan.errors.plant"
                @click="choose('plant')"
              >
                {{ confirm === "plant" ? "确认栽种" : "辟田养药" }} · 灵草 12 ·
                {{ stone(plan.plantPrice) }}
              </button>
              <small v-if="plan.errors.plant">{{ plan.errors.plant }}</small>
              <button
                v-if="game.herbs < 12 && game.age + 2 < game.limit"
                :disabled="busy"
                @click="
                  emit('act', {
                    type: 'advance',
                    activity: 'gather',
                    months: 2,
                  })
                "
              >
                {{ activityName(game.realm,"gather","采药") }}两月
              </button>
            </template>
          </template>
          <template v-if="plan.form === 'blade' && !plan.ready">
            <p>
              打通洞府异象第二重或更深处，收功带回剑意。{{
                game.realm === 2 ? "攻破退潮遗迹或离照内池也能蓄势。" : ""
              }}败退会受伤，须养好伤再收剑。
            </p>
            <button
              v-if="opening(game)"
              :disabled="busy || !!game.injury"
              @click="emit('inspect')"
            >
              {{ game.injury ? "先养伤" : "入异象磨剑" }}
            </button>
            <small v-else-if="riftReady(game)">{{ refreshedAt(game) }}</small>
          </template>
          <template v-if="plan.form === 'breath' && !plan.ready">
            <p>
              {{ workName(game.realm) }}或开阵再积
              {{ time(plan.need) }} 可成阵图。可付灵石自用，或交给坊市换取报酬。
            </p>
            <button
              :disabled="busy || game.age + plan.need >= game.limit"
              @click="work(plan.need)"
            >
              承接阵务 · {{ workName(game.realm) }} {{ time(plan.need) }}
            </button>
          </template>
          <template v-if="plan.ready">
            <small v-if="plan.form==='blade' && fieldOffer?.sword && !fieldOffer?.p.choice && !fieldOffer?.expired">先收剑会扣去同阶段机缘的收功进境。想两者兼得，可追索机缘再收剑。</small>
            <button
              class="lineage-refine"
              :disabled="busy || !!plan.errors.refine"
              @click="choose('refine')"
            >
              {{
                { spring: "采药入丹", blade: "收剑入定", breath: "合阵回元" }[
                  plan.form
                ]
              }}
              · {{ game.realm === 3 ? "婴元" : "修为" }} +{{ plan.gain
              }}{{ plan.refinePrice ? " · 耗" + stone(plan.refinePrice) : "" }}
            </button>
            <small v-if="plan.errors.refine">{{ plan.errors.refine }}</small>
            <button
              class="lineage-sell"
              v-if="plan.form !== 'blade'"
              :disabled="busy || !!plan.errors.sell"
              @click="choose('sell')"
            >
              舍去此次修为 · {{ plan.form === "spring" ? "交药" : "交图" }}得{{
                stone(plan.sale)
              }}
            </button>
          </template>
        </template>
        <p v-else>丹纹已沉寂，进入下一阶段再行修持。</p>
        <template
          v-if="
            game.realm === 3 &&
            game.daoLineage &&
            !game.nascentJourney.pilgrimage.monument
          "
        >
          <p>
            {{
              plan.p?.relic ? "本命器已温养。" : "以丹火温养本命器。"
            }}携出战器物叩门，三关可任选一次挽回失手。{{
              plan.p?.relic ? "" : "温养所需灵石相当于十八年阵务所得。"
            }}
          </p>
          <button
            class="lineage-relic"
            v-if="!plan.p?.relic"
            :disabled="busy || !!plan.errors.relic"
            @click="choose('relic')"
          >
            {{ confirm === "relic" ? "确认温养" : "温养本命器" }} ·
            {{ stone(relicPrice)
            }}{{ plan.errors.relic ? " · " + plan.errors.relic : "" }}
          </button>
        </template>
        <p v-if="watchDue">
          旧闸 · {{
            activeAid(game)
              ? "接应还剩 " + time(watchDeadline(game.nascentJourney) - game.month)
              : watchTerm(game.nascentJourney)
          }}。当班期内、立碑前可赴闸{{watchCost(game) ? "交"+stone(watchCost(game)) : "持灯免资"}}续守，限原先约定的一关。
        </p>
        <template v-if="confirm === 'work'">
          <button
            :disabled="busy || game.age + goal >= game.limit"
            @click="work(goal)"
          >
            确认{{ workName(game.realm) }} {{ time(goal) }} · 最多得{{
              stone(goal * monthlyWorkIncome(game))
            }}，余寿 {{ time(game.limit - game.age - goal) }}
          </button>
          <small v-if="missesWatch(goal)"
            >做满这趟差事会错过旧闸续守的期限。</small
          >
          <small>途中遇事会停下，机缘和约定照常计时。</small>
        </template>
        <template v-else>
          <button
            v-for="j in jobs"
            :key="j.label"
            :disabled="
              busy ||
              game.age + j.months >= game.limit ||
              (j.label === '续守' && missesWatch(j.months))
            "
            @click="work(j.months)"
          >
            筹{{ j.label }}费用 · {{ workName(game.realm) }} {{ time(j.months)
            }}{{
              j.label === "续守" && missesWatch(j.months) ? " · 来不及续守" : ""
            }}
          </button>
        </template>
        <button v-if="confirm" @click="confirm = undefined">暂缓</button>
      </template>
    </div>
  </section>
</template>
<style scoped>
.lineage {
  border: 1px solid #98845b82;
  border-radius: 6px;
  margin-bottom: 6px;
  padding: 5px 7px;
  color: #e7e1cd;
  background: #1a302cda;
}
.choices {
  display: grid;
  gap: 6px;
  margin: 6px 0;
  font-size: 14px;
  line-height: 1.5;
}
.lineage button {
  height: auto;
  width: 100%;
  white-space: normal;
  min-height: 32px;
  padding: 5px 9px;
  line-height: 1.45;
}
.lineage .lineage-open {
  font-weight: 600;
  color: #ffe7b2;
}
.choices p {
  margin: 0;
}
.choices small {
  color: #ffc48c;
}
</style>
