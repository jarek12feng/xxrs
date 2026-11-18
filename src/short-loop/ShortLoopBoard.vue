<script setup lang="ts">
import WoodenArrow from "../presentation/WoodenArrow.vue";
import { formatStones } from "../economy";
import { computed } from "vue";
import type { State, Intent } from "../core";
import type { ShortLoopAction } from "./rules";
import { shortLoopView } from "./view";
import SceneResponse from "../SceneResponse.vue";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [Intent] }>();
const view = computed(() => shortLoopView(props.game));
const money = computed(() => ({
  stones: props.game.stones,
  herbs: props.game.herbs,
}));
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
) {
  const parts = Object.entries(reward)
    .filter(([, n]) => !!n)
    .map(([k, n]) => `${resourceNames[k] ?? k} ${k === "stones" ? formatStones(n ?? 0) : n}`);
  if (bonus.study) parts.push(studyFull ? "心得已满" : `心得 +${bonus.study}`);
  return parts.join(" · ");
}
</script>
<template>
  <section class="short-loop" aria-label="坊市短差">
    <header>
      <h3>坊市短差</h3>
      <small>完成后可再接其他活计；失手不发工钱，部分差事还会受伤。</small>
    </header>
    <p class="loop-fatigue">
      疲累 {{ view.fatigue }} / {{ view.fatigueMax }} ·
      接活时转为初始压力；每过一月减 1，连续赶工会累积。
    </p>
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
      <p class="loop-prompt">{{ view.active.prompt }}</p>
      <div class="loop-options">
        <button
          v-for="option in view.active.options"
          :key="option.id"
          :disabled="busy || !!option.error"
          @click="send(`step:${option.id}` as ShortLoopAction)"
        >
          <span>{{ option.label }}<small>{{ option.hint }}<template v-if="costText(option.cost)"> · 垫付 {{ costText(option.cost) }}</template><template v-if="option.willFail"> · 必失手，不发工钱</template></small><small v-if="option.error">{{ option.error }}</small></span>
          <WoodenArrow />
        </button>
      </div>
      <button class="loop-leave" :disabled="busy" @click="send('leave')">
        交还活计 · 不领工钱，已用物资不退
      </button>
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
      <article v-for="job in view.here" :key="job.id" class="loop-job">
        <div>
          <strong>{{ job.title }}</strong>
          <details><summary>差事缘由与用途</summary><p>{{ job.brief }}</p><p>{{ job.use }}</p></details>
          <details v-if="job.done" class="completed-record"><summary>已验收 {{job.done}} 次 · 查看交差记录</summary><p>{{job.doneText}}</p></details>

          <small class="loop-meta">
            <span>报酬 {{ gainText(job.reward, job.bonus, view.studyFull) }}</span>
            <span>办理 {{ job.durationMin }}–{{ job.durationMax }} 月，依每步选择；赶工费用另计</span>
            <span v-if="job.months">承接耗时 {{ job.months }} 月</span>
            <span v-if="costText(job.cost)">垫付 {{ costText(job.cost) }}</span>
            <span v-if="view.fatigue">承接时压力 {{ view.fatigue }}</span>
            <span
              >压力到 {{ job.failedAt }} 即失手{{
                job.injuryOnFail ? "，不发工钱并受伤" : "，不发工钱"
              }}</span
            >
            <span v-if="job.locked">{{ job.locked }}</span>
            <span v-if="job.availableAt > game.month">
              第 {{ job.availableAt }} 月可再接
            </span>
          </small>
        </div>
        <button
          :disabled="busy || !!job.locked || game.month < job.availableAt"
          @click="send(`accept:${job.id}` as ShortLoopAction)"
        >
          接下这桩
        </button>
      </article>
      <p v-if="!view.here.length" class="loop-empty">
        坊市的活计今日已派完，可先去别处，或改日再来。
      </p>
    </template>
    <SceneResponse v-if="view.last" label="刚才的经过" :text="view.last" />
    <p class="loop-purse">
      手头 · 灵石 {{ formatStones(money.stones) }} · 灵草 {{ money.herbs }}
    </p>
  </section>
</template>
<style scoped>
.short-loop {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.short-loop header h3 {
  margin: 0;
  color: #e7cd94;
  font-size: 17px;
}
.short-loop header small {
  display: block;
  margin-top: 4px;
  color: #cfc3a6;
  line-height: 1.6;
}
.loop-job {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 12px;
  align-items: flex-start;
  justify-content: space-between;
  padding: 12px;
  background: #0b211ab8;
  border-left: 2px solid #c2a974;
}
.loop-job > div {
  width: 100%;
  min-width: 0;
  overflow-wrap: anywhere;
}
.loop-job > button {
  align-self: stretch;
}
.loop-job p {
  margin: 6px 0;
  color: #e8dcc2;
}
.loop-use,
.loop-gain {
  display: block;
  margin: 6px 0 0;
  color: #e2cd9a;
  font-size: 12px;
  line-height: 1.6;
}
.loop-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin-top: 6px;
  color: #cfc3a6;
  font-size: 12px;
}
.loop-meta > span { display:block; margin-top:4px; line-height:1.6; }
.loop-job > button,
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
.loop-purse {
  margin: 0;
  color: #cfc3a6;
  font-size: 13px;
}
</style>
