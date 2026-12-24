<script setup lang="ts">
import { marketEcho } from '../proof-chronicle/settlement';
import WoodenArrow from "../presentation/WoodenArrow.vue";
import { formatStones, stoneUnits } from "../economy";
import { computed, ref, shallowRef, watch } from "vue";
import type { ActionReceipt } from "../action-feedback";
import type { State, Intent } from "../core";
import type { ShortLoopAction } from "./rules";
import { shortLoopView } from "./view";
import SceneResponse from "../SceneResponse.vue";
const props = defineProps<{ game: State; busy: boolean; receipt?: ActionReceipt | null; preferredJob?: string }>();
const emit = defineEmits<{ act: [Intent]; pause: [] }>();
const view = computed(() => shortLoopView(props.game));
const board = ref<HTMLElement>();
const delivered = ref("");
watch(() => props.game.shortLoops.completed.cart, (count, previous) => {
  if (count && !previous) delivered.value = props.game.shortLoops.last;
});
const latest = shallowRef<ActionReceipt | null>(null);
watch(() => props.receipt, value => {
  if (!value?.marketBoard) return;
  latest.value = value;
  const pane = board.value?.closest(".narrative-inspector");
  if (pane) pane.scrollTop = 0;
}, { flush: "post" });
const jobs = computed(() => [...view.value.here].sort((a, b) =>
  Number(!!a.locked) - Number(!!b.locked) ||
  Number(b.id === props.preferredJob) - Number(a.id === props.preferredJob) ||
  Number(b.id === "cart" && !b.locked) - Number(a.id === "cart" && !a.locked)));
function send(action: ShortLoopAction) {
  if (props.busy) return;
  emit("act", { type: "shortLoop", action });
}
const resourceNames: Record<string, string> = {
  stones: "灵石",
  herbs: "灵草",
  iron: "玄铁料",
  ward: "护脉丹",
  pills: "筑基丹",
  contribution: "贡献",
};
function costText(cost: Record<string, number | undefined>) {
  return Object.entries(cost)
    .filter(([, n]) => !!n)
    .map(([k, n]) => `${resourceNames[k] ?? k} ${k === "stones" ? formatStones(n ?? 0) : n}`)
    .join(" · ");
}
function gainText(
  reward: Record<string, number | undefined>,
  bonus: { study?: number },
  studyFull = false,
  compact = false,
) {
  const parts: string[] = [];
  for (const [key, amount] of Object.entries(reward)) {
    if (!amount) continue;
    const name = resourceNames[key] ?? key;
    const quantity = key === "stones" ? formatStones(amount) : amount;
    if (compact) parts.push(key === "stones" && amount < stoneUnits.middle ? `${amount}灵石` : `${quantity}${name}`);
    else parts.push(`${name} ${quantity}`);
  }
  if (bonus.study) parts.push(studyFull ? "心得已满" : `心得 +${bonus.study}`);
  return parts.join(compact ? "、" : " · ");
}
</script>
<template>
  <section ref="board" class="short-loop" :class="{ 'short-loop-cart': view.active?.id === 'cart' }" aria-label="坊市短差">
    <p v-if="!view.active && marketEcho(game)" class="loop-prompt">市口听闻 · {{ marketEcho(game) }}</p>
    <div v-if="latest && (view.active?.id !== 'cart' || latest.changes.length || latest.months)" class="loop-receipt" role="status">
      <strong>{{ latest.title }}</strong>
      <span v-for="change in latest.changes" :key="change.label">{{ change.label }} {{ change.after > change.before ? '+' : '−' }}{{ change.label === '灵石' ? formatStones(Math.abs(change.after - change.before)) : Math.abs(change.after - change.before) }}</span>
      <span v-if="latest.months">本步用时 {{ latest.months }} 月</span>
    </div>
    <p v-if="view.feedback && !view.active" class="loop-prompt" role="status">{{ view.feedback }}</p>
    <p v-if="delivered && delivered === view.last" class="bend-result" role="status">{{ delivered }}</p>
    <slot v-if="!game.shortLoops.work" name="onward" />
    <slot v-if="!view.active && latest?.changes.some(change => change.after > change.before)" name="settled" />
    <template v-if="view.active">
      <div class="loop-head">
        <strong>{{ view.active.title }}</strong>
        <span>第 {{ view.active.step + 1 }} / {{ view.active.total }} 步</span>
        <span class="loop-strain"
          >压力 {{ view.active.strain }} / {{ view.active.failedAt }}</span
        >
      </div>
      <p class="loop-gain">
        完成后得 {{ gainText(view.active.reward, view.active.bonus, view.studyFull) }}
        <template v-if="view.active.injuryOnFail">；失手不发工钱，还会受伤</template>
        <template v-else>；失手不发工钱</template>
      </p>
      <p v-if="view.active.id === 'cart' && view.active.step === 1 && latest?.months && view.feedback && !view.feedback.startsWith('活计被眼前的事打断')" class="loop-prompt" role="status">{{ view.feedback }}</p>
      <details v-else-if="view.feedback && view.active.id === 'cart' && !view.feedback.startsWith('活计被眼前的事打断')" class="cart-previous">
        <summary>车轮已稳 · 回看下坡经过</summary>
        <p class="loop-prompt">{{ view.feedback }}</p>
      </details>
      <p v-else-if="view.feedback" class="loop-prompt" role="status">{{ view.feedback }}</p>
      <p class="loop-prompt">{{ view.active.prompt }}</p>
      <div class="loop-options">
        <button
          v-for="option in view.active.options"
          :key="option.id"
          :disabled="busy || !!option.error"
          @click="send(`step:${option.id}` as ShortLoopAction)"
        >
          <span>{{ option.label }}<small>{{ option.hint }}<template v-if="costText(option.cost)"> · {{ option.cost.herbs ? '耗' : '垫付' }} {{ costText(option.cost) }}</template><template v-if="option.willFail"> · 必失手，不发工钱</template><template v-else-if="option.benefit"> · 成功后{{ option.benefit }}</template></small><small v-if="option.error">{{ option.error }}</small></span>
          <WoodenArrow />
        </button>
      </div>
      <div class="loop-exits">
        <button class="loop-leave" :disabled="busy" @click="emit('pause')">暂放活计 · 进度保留</button>
        <button class="loop-leave" :disabled="busy" @click="send('leave')">交还活计 · 不领工钱，已用物资不退</button>
      </div>
    </template>
    <template v-else-if="view.stranded">
      <p class="loop-empty">
        这桩活计的记录已不完整，或它已不在当前的差事册上。你可以交还它，再重新接活。
      </p>
      <button class="loop-leave" :disabled="busy" @click="send('leave')">
        交还活计 · 不领工钱，已用物资不退
      </button>
    </template>
    <template v-else>
      <article v-for="job in jobs" :key="job.id" class="loop-job">
        <div class="job-terms">
          <h4>{{ job.title }} <span class="job-pay">· 得{{ gainText(job.reward, job.bonus, view.studyFull, true) }}</span></h4>
          <small>办理 {{ job.durationMin }}–{{ job.durationMax }} 月 · {{ costText(job.cost) ? '垫付 ' + costText(job.cost) : '接单无需垫付' }}<template v-if="job.months"> · 承接耗时 {{ job.months }} 月</template></small>
        </div>
        <div class="job-accept">
          <button :aria-label="`接下这桩：${job.title}`" :aria-describedby="job.locked ? `lock-${job.id}` : undefined" :disabled="busy || !!job.locked" @click="send(`accept:${job.id}` as ShortLoopAction)">接下这桩</button>
          <small v-if="job.locked" :id="`lock-${job.id}`">{{ job.locked }}</small>
        </div>
        <div class="job-notes"><small class="job-risk">压力到 {{ job.failedAt }} 即失手，{{ job.injuryOnFail ? "不发工钱并受伤" : "不发工钱" }}<template v-if="view.fatigue"> · 承接时压力 {{ view.fatigue }}</template></small>
        <details><summary>工钱细则与差事缘由</summary><small v-if="job.rushPrices.length">赶工每步 {{ job.rushPrices.map(n => formatStones(n)).join(' 或 ') }}灵石</small><p>{{ job.brief }}</p><p>{{ job.use }}</p></details></div>
        <details v-if="job.done" class="completed-record"><summary>已验收 {{job.done}} 次 · 查看交差记录</summary><p>{{job.doneText}}</p></details>
      </article>
      <p v-if="!view.here.length" class="loop-empty">
        坊市的活计今日已派完，可先去别处，或改日再来。
      </p>
    </template>
    <p class="loop-fatigue">手头灵石 {{ formatStones(game.stones) }} · 灵草 {{ game.herbs }} · 疲累 {{ view.fatigue }} / {{ view.fatigueMax }} · 每过一月减 1</p>
    <details v-if="(view.last && !view.feedback) || (game.adventure.road.result && game.adventure.road.result !== view.last)" class="work-history">
      <summary>回看刚才的经过</summary>
      <SceneResponse v-if="view.last && !view.feedback" label="短差记录" :text="view.last" />
      <p v-if="game.adventure.road.result && game.adventure.road.result !== view.last">{{ game.adventure.road.result }}</p>
    </details>
  </section>
</template>
<style scoped>
.short-loop {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.short-loop-cart { gap: 6px; }
.bend-result { margin:0; color:#f1deb5; line-height:1.6; }
.cart-previous summary { cursor:pointer; font-size:14px; color:#e1c790; }
.short-loop-cart .loop-prompt { line-height:1.5; }
.short-loop-cart .loop-gain { margin:0; font-size:14px; }
.short-loop-cart .loop-options button { line-height:1.4; }
.short-loop-cart .loop-options small { margin-top:1px; }
.loop-job {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(72px, 25%);
  gap: 4px 10px;
  padding: 10px 12px;
  background: #162d24;
  border-left: 2px solid #a38b59;
}
.loop-job .job-terms h4 { margin: 0; font-size: 17px; }
.loop-job .job-pay { color: #f1d79e; margin: 4px 0; }
.job-terms small, .job-risk, .job-accept small { font-size: 12px; line-height: 1.45; }
.short-loop .job-accept button { text-align: center; padding: 7px; }
.job-accept small { color: #efc3a8; }
.job-notes, .completed-record { grid-column: 1 / -1; }
.job-notes { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 8px; }
.job-notes details[open] { flex-basis: 100%; }
.short-loop .job-notes .job-risk { margin: 0; }
.short-loop .loop-job details { margin: 2px 0 0; color: #c8c3ac; font-size: 12px; }
.loop-receipt { display: flex; flex-wrap: wrap; gap: 4px 12px; padding: 8px 12px; border-left: 2px solid #cab075; background: #294335; }
.loop-receipt strong { width: 100%; color: #f2dbac; }
.loop-receipt span { font-size: 13px; }
.loop-gain { color: #e2cd9a; font-size: 13px; }
.loop-options button,
.loop-leave {
  flex-shrink: 0;
  min-height: 40px;
  padding: 8px 14px;
  color: #f4ead1;
  background: #294839;
  border: 1px solid #a59060;
  cursor: pointer;
}
.loop-exits { display: flex; flex-wrap: wrap; gap: 8px; }
.loop-head {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  align-items: baseline;
}
.loop-head strong {
  color: #e7cd94;
  font-size: 16px;
}
.loop-strain {
  color: #e2b3a0;
}
.loop-prompt {
  margin: 0;
  color: #f0e4c8;
  line-height: 1.8;
}
.loop-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.short-loop-cart .loop-options { gap: 5px; }
.loop-options button {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  text-align: left;
}
.loop-options small {
  display: block;
  margin-top: 4px;
  color: #cfc3a6;
}
.short-loop-cart .loop-options button { padding-block: 6px; }
.loop-leave {
  align-self: flex-start;
  background: transparent;
}
.loop-empty {
  margin: 0;
  color: #cfc3a6;
}
.loop-fatigue {
  margin: 0;
  color: #e2b3a0;
  font-size: 12px;
  line-height: 1.6;
}
</style>
