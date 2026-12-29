<script setup lang="ts">
import RetreatPause from "./timeline/RetreatPause.vue";
import { opening, riftTarget } from "./retreat-rift/rules";
import { companionHorizon } from "./timeline/retreat-years";
import { commitmentRetreatLimit } from "./correspondence/retreat-planning";
import { foundationObjective } from "./growth-continuity/foundation-objective";
import { meetingObjective } from "./growth-continuity/meeting-objective";
import MeetingObjective from "./growth-continuity/MeetingObjective.vue";
import PreparationNotes from "./growth-continuity/PreparationNotes.vue";
import CommitmentTiming from "./correspondence/CommitmentTiming.vue";
import { remainingWatch } from "./nascent-journey/gate-witness";
import { lessonAt, scaleAt } from "./nascent-journey/field-lessons";
import { retreatReturn } from "./nascent-journey/view";
import { unityOutlook } from "./nascent-journey/unity-outlook";
import {nascentJourneyQuote} from "./nascent-journey/rules";
import {nascentBaseGain, nascentBlock, nascentEvidenceCount, nascentGateAction} from "./nascent-journey/growth";
import {goldenBlock} from "./conclave/state";
import { advancementPromise } from "./recognition/view";
import { foundationBlock } from "./foundation-journey/growth-state";
import { foundationMiddleRetreat, foundationRetreat } from "./foundation-journey/middle-retreat";
import MiddleRetreat from "./foundation-journey/MiddleRetreat.vue";
import LatePreparation from "./foundation-journey/LatePreparation.vue";
import GoldenRetreatPlan from "./growth-continuity/GoldenRetreatPlan.vue";
import { computed, ref, watch } from "vue";
import { retreatDurations, retreatPlan, type RetreatPace } from "./retreat";
import type { Intent } from "./core";
import { actionError } from "./core";
import type { State } from "./world";
import { cultivationProjection, formatLifeMonths } from "./progression";
import ArrayRetreat from "./progression/ArrayRetreat.vue";
import RetreatOpportunity from "./progression/RetreatOpportunity.vue";
const props = withDefaults(
  defineProps<{
    game: State;
    target?: number;
    months?: number;
    automatic?: boolean;
    busy?: boolean;
    compact?: boolean;
    meetingPlan?: boolean;
    showFoundationMiddle?: boolean;
    showGoldenRetreat?: boolean;
  }>(),
  { months: 3, meetingPlan: true, showGoldenRetreat: true },
);
const emit = defineEmits<{ act: [intent: Intent, source?: "preview"]; standing: []; inspect: []; shore: []; contest: []; plan: [months: number]; longLimit: [months: number] }>();
const pace = ref<RetreatPace>(props.game.realm === 3 ? "long" : "regular");
const continueAccumulating = ref(false);
const stopForCommitments = ref(props.game.realm === 3);
const preparationMonths = ref(3);
const appointmentPlan = computed(() => commitmentRetreatLimit(props.game, preparationMonths.value));
const plansForTide = computed(() => appointmentPlan.value.next?.commitment.window?.kind === "tide");
const meeting = computed(() => meetingObjective(props.game));
const objective = computed(() => foundationObjective(props.game));
const foundationPlans = computed(() => props.automatic || props.showFoundationMiddle);
const lateRetreat = computed(() => foundationPlans.value ? foundationRetreat(props.game, "foundationLate") : null);
const regularTarget = computed(() => props.target ?? lateRetreat.value?.target ?? (objective.value?.canContinue && continueAccumulating.value ? 599 : objective.value?.target));
const stop = ref<"rift"|"scale"|"">("");
const awaitScale = computed(() => props.compact && props.automatic && scaleAt < (regularTarget.value ?? Infinity)
  && lessonAt(props.game)?.ready === false);
const rift = computed(() => {
  if (!props.compact || !props.automatic || !props.game.realm || props.game.injury) return;
  const mark = riftTarget(props.game);
  return mark && mark.target < (regularTarget.value ?? Infinity) ? mark : undefined;
});
const availableRift = computed(() => props.compact && props.game.realm && !props.game.injury ? opening(props.game) : undefined);
const target = computed(() => stop.value === "scale" && awaitScale.value ? scaleAt
  : stop.value === "rift" && rift.value ? rift.value.target : regularTarget.value);
watch(() => props.game.month, () => { stop.value = ""; });
const durations = computed(() => retreatDurations(props.game));
const retreat = computed(() =>
  retreatPlan(props.game, pace.value, target.value,
    stopForCommitments.value ? appointmentPlan.value.months : undefined),
);
const toAppointment = computed(() => !props.game.realm && retreat.value.stopsForStory &&
  props.game.story.stage === "waiting" && props.game.month + retreat.value.batchMonths === props.game.story.deadline);
const middleRetreat = computed(() => foundationPlans.value ? foundationMiddleRetreat(props.game) : null);
const watchLeft = computed(() => remainingWatch(props.game));
const outlook = computed(() => middleRetreat.value ?? lateRetreat.value ?? cultivationProjection(props.game, target.value));
const showRetreatPlanner = computed(() => props.automatic && durations.value.length > 0 && (props.game.realm !== 3 || outlook.value.missing > 0));
const returnLeg = computed(() => props.compact && props.automatic ? retreatReturn(props.game) : undefined);
const nascentGate = computed(() => props.game.realm === 3 ? nascentGateAction(props.game) : null);
const unity = computed(() => unityOutlook(props.game));
const cultivationError = computed(() => actionError(props.game, 'cultivate'));
const contestReplyDue = computed(() => props.game.realm === 1 && props.game.sectContest.stage === 'invited' && props.game.sectContest.reminded && props.game.month < props.game.sectContest.starts + 12);
// Quote the same target and reserve when the player explicitly switches pace at the mat.
watch(() => props.automatic && props.game.realm && pace.value !== "long"
  ? retreatPlan(props.game, "long", target.value, appointmentPlan.value.months).batchMonths : 0,
  months => emit("longLimit", months), { immediate: true });
watch(() => retreat.value.batchMonths, months => emit("plan", months), { immediate: true });
const oldFriend = computed(() => companionHorizon(props.game, retreat.value.batchMonths));
</script>
<template>
  <aside class="cultivation-outlook" aria-label="吐纳耗时与寿元">
    <section v-if="returnLeg" class="room-return">
      <strong>{{ returnLeg.kind === 'returnFerry' ? '静室在古渡岸上，先折返古渡，再沿浅滩小路入室。' : '回到静室方可闭关。' }}</strong>
      <button type="button" :disabled="busy" @click="emit('act', { type: 'nascentJourney', action: { kind: returnLeg.kind } })">
        {{ returnLeg.kind === 'returnFerry' ? '折返古渡' : '回古渡静室' }} · {{ returnLeg.months ? formatLifeMonths(returnLeg.months) : '不耗月' }}
      </button>
    </section>
    <section v-if="showRetreatPlanner" aria-label="安排闭关">
      <div class="retreat-forecast" aria-label="闭关进境" role="group" aria-live="polite">
        <div>
          <strong>{{ game.realm === 3 ? "婴元" : "修为" }} {{ retreat.current }} → {{ retreat.current + retreat.batchGain }}</strong>
          <span>目标 {{ retreat.target }}</span>
        </div>
        <div v-if="retreat.target" class="retreat-track" aria-hidden="true">
          <i :style="{ width: retreat.current / retreat.target * 100 + '%' }" />
          <i :style="{ width: Math.min(retreat.batchGain, retreat.missing) / retreat.target * 100 + '%' }" />
        </div>
      </div>
      <p v-if="!compact">
        {{ meeting ? "自选修炼目标：积累修为至" : "目标：积累修为至" }}
        {{ retreat.target }}；达到目标即出关，突破条件仍需另外完成。
      </p>
      <p v-if="oldFriend" class="life-warning">{{ oldFriend }}</p>
      <p v-if="watchLeft !== undefined && retreat.batchMonths > watchLeft" class="life-warning">
        旧闸接应{{ watchLeft ? "还剩 " + formatLifeMonths(watchLeft) : "只余本月" }}，这次闭关会错过。可缩短闭关，或先去旧闸续守。
      </p>
      <p v-if="retreat.missing && retreat.remainingAfterTarget !== null && retreat.remainingAfterTarget <= 240" class="life-warning">
        清修至 {{ retreat.target }} 后只余 {{ formatLifeMonths(retreat.remainingAfterTarget) }}，尚未计入外出与叩关。余寿不足二十年，吐纳会逐月减慢。
      </p>
      <CommitmentTiming :game="game" :months="retreat.batchMonths" />
      <div class="retreat-controls">
        <label>
          闭关时长
          <select v-model="pace" :disabled="busy" aria-label="闭关时长">
            <option
              v-for="option in durations"
              :key="option.pace"
              :value="option.pace"
            >
              {{ option.label }} · 最长 {{ formatLifeMonths(option.months) }}
            </option>
          </select>
        </label>
        <button
          class="secondary retreat-start"
          :disabled="busy || retreat.batchMonths <= 0 || !!cultivationError"
          @click="
            emit('act', {
              type: 'advance',
              activity: 'cultivate',
              months: retreat.batchMonths,
            })
          "
        >
          <template v-if="retreat.batchMonths > 0"><span>开始闭关 {{ formatLifeMonths(retreat.batchMonths) }}</span> <span>{{ retreat.batchGain ? (game.realm === 3 ? "预计婴元 +" : "预计修为 +") + retreat.batchGain : "积累未满一点" }}</span></template>
          <template v-else>{{ stopForCommitments && appointmentPlan.count ? (plansForTide ? '先核对探潮行程或调整整备余量' : '先安排赴会或调整整备余量') : '当前无可安排的修行年月' }}</template>
        </button>
      </div>
      <p class="retreat-terms">清修不消耗灵石、丹药，也不赚灵石。已度过的年月不能撤回。</p>
      <RetreatOpportunity v-if="(!cultivationError && retreat.batchMonths) || (!game.realm && game.qiJourney.originRoad && !retreat.missing)"
        :game="game" :pace="pace" :plain="retreat" :busy="busy"
        :maximum="stopForCommitments ? appointmentPlan.months : undefined" @act="emit('act', $event)" />
      <label v-if="awaitScale && !cultivationError" class="rift-stop scale-stop">
        <input v-model="stop" true-value="scale" false-value="" type="checkbox" :disabled="busy" />
        <span>天门倒影 · {{ stop==='scale'?'已选':'勾选后' }}修至 {{scaleAt}} 婴元收功<br>
          <small>一钟双响，可分念入隙。清修与聚灵阵均可，时限先到也会出关。</small>
        </span>
      </label>
      <label v-if="rift && !cultivationError" class="rift-stop">
        <input v-model="stop" true-value="rift" false-value="" type="checkbox" :disabled="busy" />
        <span>{{ rift.ground.name }} · 还差 {{ rift.missing }} {{ game.realm === 3 ? "婴元" : "修为" }}<br>
          <small>{{ stop==='rift' ? '已选' : '勾选后' }} · 本次修到 {{ rift.target }} 即收功。清修、聚灵阵均可，时限先到也会出关。</small>
        </span>
      </label>
      <button v-else-if="availableRift" type="button" class="rift-stop" :disabled="busy" @click="emit('inspect')">
        {{ availableRift.ground.sign }} · 察看{{ availableRift.ground.name }}（未出招可退出）
      </button>
      <RetreatPause v-if="compact" :game="game" :months="retreat.batchMonths" :busy="busy"
        :shore="game.realm === 2" :blocked="!!cultivationError" @act="emit('act', $event)" @shore="emit('shore')" />
      <ArrayRetreat v-if="!cultivationError && retreat.batchMonths && (game.realm || game.qiJourney.cultivation.middle)"
        :game="game" :pace="pace" :target="target" :busy="busy"
        :maximum="stopForCommitments ? appointmentPlan.months : undefined" @act="emit('act', $event)" />
      <p v-if="game.foundationSetback && !game.realm && game.qi >= 240 && retreat.missing">旧脉已通，此番补回修为比初修快。</p>
      <p v-if="retreat.batchMonths > 0 && !cultivationError">
        清修出关年龄 {{ formatLifeMonths(retreat.exitAge) }}，剩余寿元 {{ formatLifeMonths(retreat.remainingAtExit) }}。
        {{
          retreat.reachesTarget
            ? "本次预计达到目标。"
            : retreat.stopsForMeeting
              ? "会期来信时出关，可从古渡赴约。"
              : retreat.stopsForStory
                ? (toAppointment ? "出关即赴渡口，届时可决定是否与陆迟同行。" : "遇要事即出关。")
              : meeting
                ? "本次结束后可整备赴会，也可继续修炼。"
                : "出关后可继续修行。"
        }}
      </p>
      <fieldset v-if="appointmentPlan.count" class="retreat-appointments">
        <legend>本次会期安排</legend>
        <label><input v-model="stopForCommitments" type="checkbox" :disabled="busy" />为关注会期提前出关</label>
        <label v-if="stopForCommitments">整备余量
          <select v-model.number="preparationMonths" :disabled="busy" :aria-label="plansForTide ? '探潮整备余量' : '赴会整备余量'">
            <option :value="1">1 个月</option><option :value="3">3 个月</option><option :value="6">6 个月</option>
          </select>
        </label>
        <p v-if="stopForCommitments && appointmentPlan.warning" role="status">{{ appointmentPlan.warning }}</p>
        <p v-else-if="stopForCommitments && appointmentPlan.next">
          为{{ appointmentPlan.next.commitment.title }}最晚在第{{ appointmentPlan.next.month }}月出关，
          留出{{ appointmentPlan.next.commitment.travelMonths }}月行程、{{ preparationMonths }}月整备<template v-if="appointmentPlan.next.commitment.window">和{{ appointmentPlan.next.commitment.window.months }}月{{ appointmentPlan.next.commitment.window.kind === "tide" ? "探查及返渡" : "交锋" }}</template>。
          达成所愿、遇到要事或功行受阻时，会提前出关。
        </p>
        <small v-if="plansForTide">仅安排本次闭关，返渡后请在古渡现场选择探查方式。</small>
        <small v-else>仅安排本次闭关，不自动报名或赴会；下次打开修行页时重新选择。</small>
      </fieldset>
      <p v-if="cultivationError && (game.realm !== 3 || outlook.missing > 0)" class="life-warning" role="status">
        {{ cultivationError }}<template v-if="contestReplyDue">。去松间石台赴会，或走下山路选择暂不参加，即可继续修行。
          <button type="button" :disabled="busy" @click="emit('contest')">查看宗门邀约 · 暂不报名</button>
        </template>
      </p>
      <p
        v-if="retreat.batchMonths < retreat.duration && !(stopForCommitments && appointmentPlan.count) && !retreat.reachesTarget && !retreat.stopsForMeeting && !retreat.stopsForStory"
        class="life-warning"
        role="status"
      >
        余寿不足，已缩短至寿尽前一月；按当前修行效率仍无法达到目标。
      </p>
    </section>
    <MiddleRetreat v-if="middleRetreat" :game="game" :plan="middleRetreat" :busy="busy" @act="emit('act', $event, 'preview')" />
    <LatePreparation v-if="foundationPlans && game.realm === 1 && !middleRetreat" :game="game" :plan="lateRetreat" :busy="busy" @act="emit('act', $event)" />
    <GoldenRetreatPlan v-if="automatic && showGoldenRetreat && game.realm === 2 && game.conclave.stage !== 1" :game="game"
      :goal="game.conclave.stage === 0 ? 'goldenMiddle' : 'nascentPreparation'"
      :busy="busy" @act="emit('act', $event)" />
    <section v-if="objective && !lateRetreat" aria-label="此番修行的用途" class="growth-objective">
      <strong>{{ objective.title }}</strong>
      <details v-if="compact && showRetreatPlanner && !objective.next">
        <summary>查看修行用途</summary>
        <p>{{ objective.purpose }}</p>
      </details>
      <p v-else>{{ objective.purpose }}</p>
      <template v-if="objective.next">
        <button :disabled="busy || !!objective.next.error" @click="emit('act', objective.next.intent)">{{ objective.next.label }}</button>
        <p v-if="objective.next.error">{{ objective.next.error }}</p>
      </template>
      <label v-if="objective.canContinue && target !== undefined && props.target === undefined">
        <input v-model="continueAccumulating" type="checkbox" :disabled="busy" />先继续积累，再去试运（最多至 599）
      </label>
    </section>
    <MeetingObjective v-if="meetingPlan" :game="game" :busy="busy" @act="emit('act', $event)" />
    <p v-if="!compact" class="realm-promise">
      {{ advancementPromise(game)
      }}<button v-if="game.realm < 2 && game.journey.branch !== 'none'" :disabled="busy" @click="$emit('standing')">
        查看亲历与任用
      </button>
    </p>
    <p v-if="!showRetreatPlanner || !retreat.batchMonths">剩余寿元 {{ formatLifeMonths(outlook.remainingMonths) }}。</p>
    <details>
      <summary>{{ compact ? '修行成效与逐月明细' : '逐月修行明细' }}</summary>
      <p>山中第 {{Math.floor(game.month/12)+1}} 年 · {{["春","夏","秋","冬"][Math.floor(game.month%12/3)]}}，如今 {{Math.floor(game.age/12)}} 岁。遇要事或瓶颈提前出关。{{ game.realm === 3 ? "根骨、当前主修与本境首次实证计入婴元增益。" : "功法与已装备法器的修行效果已计入预估。" }}</p>
      <p v-if="compact" class="realm-promise">{{ advancementPromise(game) }}<button v-if="game.realm < 2 && game.journey.branch !== 'none'" :disabled="busy" @click="$emit('standing')">查看亲历与任用</button></p>
      <p>
        剩余寿元 {{ formatLifeMonths(outlook.remainingMonths) }}。下月吐纳实际
        +{{ outlook.monthlyGain }}，寿元效率
        {{ Math.round(outlook.efficiency * 100) }}%。本点已积累
        {{
          Math.floor((game.realm === 3 ? game.nascentJourney.growth.remainder / 1000 : game.cultivationRemainder / 240) * 100)
        }}%；未满一点的积累也会留下，休整或重读旧记都不会散。
      </p>
      <p v-if="game.realm === 3 && game.nascentSoul.ability === 'done' && game.nascentJourney.growth.cultivation < 2400">
        当前功法与根骨折算每月 {{ Number(nascentBaseGain(game, game.nascentJourney.growth.cultivation).toFixed(3)) }} 婴元，另计余寿衰减。{{ nascentEvidenceCount(game.nascentJourney) ? "已计入本境首次实证的 8% 加成。" : "" }}
      </p>
      <p v-if="game.realm === 3 && game.nascentJourney.growth.insight">实证心得尚存 {{ game.nascentJourney.growth.insight }} 点。{{ game.nascentJourney.growth.cultivation === 2400 ? "圆满后留存于此生行录。" : "开关后每月最多化入婴元 1 点，照实扣减。" }}</p>
    </details>
    <details v-if="unity">
      <summary>{{ game.nascentJourney.growth.cultivation === 2400 ? "元婴圆满 · 查看工程实证" : "归一准备 · 查看叩门底子" }}</summary>
      <p>{{ unity.method }}{{ game.nascentJourney.fullWorks.phase === 3 ? "全域实测" : "小试" }}。{{ unity.trial }}</p>
      <p>定标已有古渡至{{ unity.returnRoute }}的往返实证，半门两岸与支脉的读数已归档。</p>
      <p>护婴 · {{ unity.ward }}。有效神识 {{ unity.sense }}，根基 {{ unity.foundation }}。</p>
    </details>
    <p v-if="returnLeg" class="fineprint">只安排眼前这段归程，抵达后自行选择闭关时长。</p>
    <p v-else-if="outlook.missing && !middleRetreat && !lateRetreat">
      {{ meeting ? "若继续修炼至" : "修至" }} {{ outlook.target }} 还差 {{ outlook.missing }}；
      <template v-if="outlook.monthsToTarget !== null"
        >预计需 {{ formatLifeMonths(outlook.monthsToTarget) }}，届时剩余寿元
        {{ formatLifeMonths(outlook.remainingAfterTarget ?? 0) }}。</template
      >
      <template v-else
        >{{ outlook.remainingMonths <= 1 ? "余寿不足以完成一次行功，下一月便是此生终点。可先回望卷宗、保存这段旅程。" : "按当前功法继续吐纳，寿尽前无法达到；可探险取得修为与功法机缘，但仍须留足往返和整备年月。" }}</template
      >
    </p>
    <p v-else-if="!middleRetreat && !lateRetreat && objective?.ready">此番积累已可付诸实用，可按眼前的去路继续。</p>
    <p v-else-if="!middleRetreat && !lateRetreat && outlook.bottleneck">
      {{
        game.realm === 3 ? nascentBlock(game) : game.realm === 2 ? goldenBlock(game) : game.realm === 1
          ? foundationBlock(game)
          : !game.qiJourney.cultivation.middle ? "灵息已满，先在洞府贯通小周天。" : "修为已抵当前瓶颈，出门历练取得材料并炼化后，才能继续晋升。"
      }}
    </p>
    <p v-else-if="!middleRetreat && !lateRetreat">
      当前修行目标已达到。
      <template v-if="game.realm === 1 && outlook.current >= 600"
        >可筹备凝丹主药、丹药与灵地，尝试突破金丹。</template
      >
      <template v-else-if="game.realm === 0 && outlook.current >= 360"
        >须备齐筑基丹才能尝试突破筑基。</template
      >
      <template v-else-if="game.realm === 2 && outlook.current >= 1200">丹元已积满，可回古渡静室核对备劫准备、安顿旧约，再叩元婴关。</template>
      <template v-else>可继续积累或寻找机缘。</template>
    </p>
    <p v-if="nascentGate === 'prepareUnity' && lessonAt(game)">合脉后便错过传艺。{{lessonAt(game)?.clue}}</p>
    <button v-if="nascentGate"
      :disabled="busy || !!nascentJourneyQuote(game, nascentGate).error" @click="emit('act', {type:'nascentJourney', action:{kind:nascentGate}})">
      {{ nascentGate === 'prepareUnity' ? "依小试定法 · 进入归一准备" : nascentGate === 'advanceLate' ? "合域收功 · 晋入元婴后期" : "合念收功 · 晋入元婴中期" }}
    </button>
    <p v-if="!compact && !middleRetreat">
      <template v-if="game.realm === 2">闭关按所定年月逐月结算，到目标或会期来信时自会提前出关。</template>
      <template v-else-if="automatic"
        >逐月行动每次
        {{ months }} 月以内；自动行动会逐月推进，可随时停下。</template
      >
      <template v-else>本次最长 {{ formatLifeMonths(months) }}。</template>
      遇要事或寿尽即止。预估已逐月计入寿元衰减，途中另有机缘或耽搁，所需时日会有变化。
    </p>
    <PreparationNotes :game="game" :busy="busy" @act="emit('act', $event)" />
    <CommitmentTiming v-if="!showRetreatPlanner" :game="game" :months="automatic ? retreat.batchMonths : months" />
    <p
      v-if="outlook.remainingMonths <= months"
      class="life-warning"
      role="status"
    >
      寿元不足以完成这次行动：第
      {{ outlook.remainingMonths }} 月寿尽，此段人生落幕，当月不再获得收益。
    </p>
  </aside>
</template>
<style scoped>
.room-return {display:grid; gap:6px; color:#f5dc9d; line-height:1.55}
.cultivation-outlook .rift-stop { display:flex; align-items:center; gap:10px; color:#edd199; text-align:left; background:#49452955; border:1px solid #827149; margin:7px 0; padding:6px 10px; cursor:pointer; line-height:1.45 }
.rift-stop input {width:17px; height:17px; flex:none; accent-color:#c7e4bc}
.rift-stop small {color:#d6e8d6}
.cultivation-outlook {
  margin: 8px 0;
  padding: 8px 10px;
  border: 1px solid #a59b6855;
  border-radius: 6px;
}
.retreat-forecast { font-variant-numeric: tabular-nums; color: #f2d399; }
.retreat-forecast > div { display: flex; justify-content: space-between; align-items: center; }
.retreat-forecast strong { color: #ace8c9; }
.retreat-track { margin: 6px 0; background: #0e1a16; height: 5px; }
.retreat-forecast .retreat-track { justify-content: start; }
.retreat-track i { height: 100%; background: #4fa38a; }
.retreat-track i + i { background: #f1cd83; }
.cultivation-outlook summary { cursor: pointer; color: #e6ce9b; }
.cultivation-outlook p {
  margin: 4px 0;
  font-size: 13px;
  line-height: 1.7;
}
.growth-objective { border-left: 2px solid #b7aa7c; padding: 8px 12px; margin-bottom: 12px; }
.growth-objective label { display: block; margin-top: 8px; font-size: 13px; }
.life-warning {
  color: #ffceaa;
  font-weight: 600;
}

select {
  max-width: 100%;
  margin: 6px 0;
  padding: 8px;
  background: #273c33;
  color: #f4dfad;
  border: 1px solid #ad9156;
}
.retreat-appointments { margin: 10px 0; border: 1px solid #a59b6855; padding: 10px; }
.retreat-appointments label { display: block; }
.retreat-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
}
.retreat-controls label { display: flex; align-items: center; gap: 6px; white-space: nowrap; }
.retreat-controls .retreat-start span { display:inline-block; }
.retreat-controls .retreat-start { display:flex; flex-wrap:wrap; align-content:center; justify-content:center; align-items:center; gap:1px 10px; flex: 1 1 10rem; white-space: normal; margin: 0; padding: 8px 6px; }
@media (min-width: 1100px) {
  :global(.cultivation-exploring .cultivation-panel.scene-controls:has(.cultivation-preparation .conditions):not(.opening-retreat-card)) {
    top: max(82px, 10dvh);
    width: min(560px, 47%);
  }
  :global(.cultivation-panel:has(.cultivation-preparation .conditions) #cultivation-pane-details .progress-label h2) { margin: 2px 0 6px; }
  :global(.cultivation-panel:has(.cultivation-preparation .conditions) #cultivation-pane-details .qi-track) { margin: 4px 0 8px; }
  :global(.cultivation-panel:has(.cultivation-preparation .conditions) .cultivation-panel-footer .cultivation-actions button) { padding-block: 7px; }
}
</style>
