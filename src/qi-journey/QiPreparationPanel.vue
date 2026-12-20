<script setup lang="ts">
import type { State, Intent } from "../core";
import {
  preparationRoutes,
  preparationReady,
  preparationTrialStep,
  qiRoutePower,
  type PreparationRoute,
  type PreparationAction,
} from "./preparation";
import { qiError } from "./rules";
import { computed } from "vue";
import { orbitPath, orbitPrice } from "./orbit-path";
import { originPractice } from "../origin";

const props = defineProps<{ game: State; busy: boolean }>();
const path = computed(() => orbitPath(props.game));
const practice = computed(() => originPractice(props.game));
const emit = defineEmits<{ act: [intent: Intent]; sect: []; focusRoute: [route: PreparationRoute] }>();
const action = (r: PreparationRoute, s: string) =>
  `prep:${r}:${s}` as PreparationAction;
const choices = {
  medicine: ["沿水路 · 灵草 −2", "辨兽踪 · 神识 8"],
  sect: ["包扎随队伤者 · 灵草 −2", "以剑开路 · 剑意 4、伤势 +1"],
  wander: ["辨阵绕行 · 神识 8", "强破禁制 · 灵石 −8、伤势 +1"],
} as const;
const current = (g: State) => g.qiJourney.preparations[g.qiJourney.gates]!;
const inProgress = computed(() => Object.values(current(props.game) ?? {}).some(value => value === 1 || value === 2));
const chosen = (g: State) =>
  (["medicine", "sect", "wander"] as const)
    .filter((k) => current(g)[k] > 0)
    .map(
      (k) =>
        `${preparationRoutes[k].name} ${current(g)[k]} / 3${current(g)[k] === 3 ? " · 已完成" : ""}`,
    )
    .join("；");
const specialties = (g: State) => {
  const p = qiRoutePower(g);
  const out = [
    p.medicine ? `药谷守势 ×${p.medicine}：气势上限 +${p.hp}` : "",
    p.sect ? `宗门护送 ×${p.sect}：护甲 +${p.sect}` : "",
    p.wander ? `散修破阵 ×${p.wander}：伤害 +${p.wander}` : "",
  ].filter(Boolean);
  return out.length
    ? out.join("；")
    : "行路中的本领，须亲手试过才记得牢。";
};
function routeStatus(g: State, route: PreparationRoute) {
  const progress = current(g)[route];
  if (progress === 3) return '已走通，取得入谷资格';
  if (progress === 1) return preparationRoutes[route].steps[1];
  if (progress === 2) return preparationRoutes[route].steps[2];
  return qiError(g, action(route, 'prepare')) || preparationRoutes[route].steps[0];
}
</script>
<template>
  <section
    :class="{ underway: inProgress && !game.qiJourney.gates }"
    v-if="
      game.qiJourney.gates < 2 &&
      !game.qiJourney.node &&
      !game.qiJourney.essence &&
      game.qi >= 120
    "
    aria-label="晋升成长路线"
    class="preparation"
  >
    <h4>{{ game.qiJourney.gates ? "凝元" : "淬脉" }}准备 · 三条路线择一</h4>
    <p v-if="game.qiJourney.gates === 0 && !inProgress">{{ preparationReady(game)
      ? '已取得入谷资格。可去泉口挑一种入谷办法。'
      : '走通一条历练，就能去淬脉泉取凝露草。三条路练出的本领不同，都会带进入谷后的交锋。' }}</p>
    <p v-else-if="game.qiJourney.gates !== 0">{{ preparationReady(game)
      ? '这一轮历练已走通。到内府路标核对丹方、内府图和入府行装。'
      : '药谷、药队、古阵各有一道难关。走通一条，便满足入府的历练条件。' }}</p>
    <slot name="entry" />
    <details
      v-for="(r, key) in preparationRoutes"
      :key="key"
      :open="
        game.qiJourney.preparations[game.qiJourney.gates]![key] > 0 &&
        game.qiJourney.preparations[game.qiJourney.gates]![key] < 3
      "
    >
      <summary v-if="game.qiJourney.gates === 0" class="route-heading" @click="emit('focusRoute', key)">
        <strong>{{ r.name }} · {{ r.benefit }}</strong>
        <small>{{ routeStatus(game, key) }}<span v-if="path?.route === key" class="orbit"> · {{ path.name }}</span></small>
        <small v-if="practice?.route === key && current(game)[key] < 2" class="orbit">{{ practice.name }} · {{ practice.hint }}</small>
      </summary>
      <summary v-else>
        {{ r.name }} · {{ current(game)[key] }} / 3{{ current(game)[key] === 3 ? " · 已完成" : "" }}
        <small>{{ r.benefit }}</small>
        <small v-if="practice?.route === key && current(game)[key] < 2" class="orbit">{{ practice.name }} · {{ practice.hint }}</small>
      </summary>
      <p v-if="game.qiJourney.gates || !current(game)[key] || current(game)[key] === 3">{{ current(game)[key] === 3 ? '这一程已经走过，所学会随你带往下一处险地。' : key === 'medicine' && game.qiJourney.gates ? '旧泉口被青蟒占住了。它循水寻味，药草却扎在泉眼石缝；不妨先看看水势。' : r.purpose }}</p>
      <p v-if="current(game)[key] === 0" class="route-cost">
        {{ r.cost }}<span v-if="path?.route === key" class="orbit">整备后也可运转小周天，耗{{ orbitPrice(path) }}。</span>
      </p>
      <p v-if="game.qiJourney.gates === 0 && key === 'medicine' && current(game).medicine === 0">{{ r.reward }}入泉后，顺着妖兽起手守势可少承伤 2。</p>
      <details v-else-if="game.qiJourney.gates !== 0 || key !== 'medicine'" class="route-reward"><summary>此行所得</summary><p>{{ key === 'medicine' ? '完成得灵草 4，气势上限永久 +6。' : r.reward }}</p></details>
      <p v-if="game.qiJourney.gates === 0 && key === 'medicine' && current(game).medicine > 0 && current(game).medicine < 3">已备护身药。现有灵草 {{ game.herbs }} 株、神识 {{ game.sense }}。</p>
      <button
        v-if="key === 'medicine' && !game.qiJourney.people.scout"
        :disabled="busy || !!qiError(game, 'person:scout')"
        @click="emit('act', { type: 'qiJourney', action: 'person:scout' })"
      >
        认识许照岚 · 一月<small>{{ qiError(game, "person:scout") }}</small>
      </button>
      <button
        v-if="key === 'sect' && game.journey.branch === 'none'"
        :disabled="busy"
        @click="emit('sect')"
      >
        到药坪向温蘅求教
      </button>
      <button
        v-if="game.qiJourney.preparations[game.qiJourney.gates]![key] === 0"
        :disabled="busy || !!qiError(game, action(key, 'prepare'))"
        @click="
          emit('act', { type: 'qiJourney', action: action(key, 'prepare') })
        "
      >
        {{ game.qiJourney.gates === 0 ? r.steps[0] : '开始整备' }} · 一月<small>{{
          qiError(game, action(key, "prepare"))
        }}</small>
      </button>
      <div
        v-if="game.qiJourney.preparations[game.qiJourney.gates]![key] === 1"
        class="choices"
      >
        <button v-if="practice?.route === key" class="orbit"
          :disabled="busy || !!qiError(game, action(key, 'origin'))"
          @click="emit('act', { type: 'qiJourney', action: action(key, 'origin') })">
          {{ practice.name }} · {{ practice.hint }}
          <small>{{ qiError(game, action(key, 'origin')) || '无需另备灵草、灵石，随后仍须独自实战。' }}</small>
          <small v-if="game.aptitude === 'perceptive'">两次都走通此路且有效神识达 10，凝元后赴约所需修为从 320 降至 300。</small>
        </button>
        <button v-if="path?.route === key" class="orbit"
          :disabled="busy || !!qiError(game, action(key, 'orbit'))"
          @click="emit('act', { type: 'qiJourney', action: action(key, 'orbit') })">
          {{ path.name }} · 耗{{ orbitPrice(path) }} · 一月
          <small v-if="qiError(game, action(key, 'orbit'))">{{ qiError(game, action(key, 'orbit')) }}</small>
        </button>
        <button
          v-for="(step, i) in ['careful', 'bold'] as const"
          :key="step"
          :disabled="busy || !!qiError(game, action(key, step))"
          @click="emit('act', { type: 'qiJourney', action: action(key, step) })"
        >
          {{ choices[key][i] }} · 一月<small>{{
            qiError(game, action(key, step))
          }}</small>
        </button>
      </div>
      <button
        v-if="game.qiJourney.preparations[game.qiJourney.gates]![key] === 2"
        :disabled="busy || !!qiError(game, action(key, 'trial'))"
        @click="
          emit('act', { type: 'qiJourney', action: action(key, 'trial') })
        "
      >
        {{ preparationTrialStep(game, key as PreparationRoute) }} · 一月<small>{{
          qiError(game, action(key, "trial")) ||
          (game.qiJourney.gates === 0 && key === 'medicine'
            ? '护住药篓三次或击退灵貂。败退伤势 +1，已备之物仍在。'
            : '可撤退；败退只添伤势 +1，已备之物仍在')
        }}</small>
      </button>
    </details>
    <details class="route-history">
      <summary>已走的路与所学</summary>
      <p>{{ chosen(game) || '尚未选择路线。中途可换路，已备之物保留，物资不退。' }}</p>
      <p>{{ specialties(game) }}</p>
    </details>
  </section>
</template>
<style scoped>
.preparation {
  border: 1px solid #a9986d;
  border-radius: 6px;
  padding: 12px;
  margin: 12px 0;
  background: #20352a;
}
.preparation h4 {
  color: #f4dfaa;
}
.preparation details {
  padding: 10px 0;
  border-top: 1px solid #64745d;
}
.summary {
  border-top: 1px solid #64745d;
  padding-top: 8px;
}
.summary p {
  margin: 6px 0;
}
.preparation summary {
  cursor: pointer;
  line-height: 1.5;
}
.route-heading small {
  margin-inline-start: 1.2em;
  color: #d7cbb0;
}
.preparation p {
  line-height: 1.6;
}
.preparation button {
  white-space: normal;
  text-align: left;
  padding: 10px;
  margin: 4px 0;
}
.preparation small {
  display: block;
}
.choices {
  display: grid;
  gap: 8px;
}
.preparation.underway { padding: 6px 10px; margin-block: 4px; }
.underway :is(h4,p) { margin-block: 4px; }
.underway .choices { gap: 2px; }
.underway .choices button { margin: 2px 0; padding-block: 7px; }
.orbit { color:#ffdc91; }
.preparation button:disabled {
  opacity: 1;
  background: #38483c;
  color: #d9e1d4;
  border: 1px solid #778571;
  cursor: not-allowed;
}
</style>
