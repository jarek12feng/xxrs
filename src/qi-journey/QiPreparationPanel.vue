<script setup lang="ts">
import type { State, Intent } from "../core";
import {
  preparationRoutes,
  preparationIds,
  preparationMinimum,
  repeatedPractice,
  preparationReady,
  preparationTrialStep,
  qiRoutePower,
  type PreparationRoute,
  type PreparationAction,
} from "./preparation";
import { reserveHint } from "./preparation-hint";
import { returnInvitation } from "./invitation";
import { formatResourceAmount } from "../economy";
import { qiError } from "./rules";
import { computed } from "vue";
import { orbitPath, orbitPrice, orbitTerms } from "./orbit-path";
import { shrinePractice } from "../opening-combat/early-craft";
import { originPractice } from "../origin";

const props = defineProps<{ game: State; busy: boolean }>();
const path = computed(() => orbitPath(props.game));
const shrine = computed(() => shrinePractice(props.game));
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
const routes = computed(() => {
  const s = props.game;
  return preparationIds.map(key => {
    const step = current(s)?.[key];
    const invite = returnInvitation(s, key);
    const cost = invite?.cost;
    const price = cost?.herbs ? formatResourceAmount("herbs", cost.herbs)
      : cost?.stones ? formatResourceAmount("stones", cost.stones) : "";
    const priority = step === 1 || step === 2 ? 0 : invite || shrine.value?.route === key ? 1 : 2;
    return { key, step, invite, price, priority, r: preparationRoutes[key] };
  }).sort((a, b) => a.priority - b.priority);
});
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
  if (progress === 2) return preparationTrialStep(g, route);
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
    <h4>{{ game.qiJourney.gates ? "凝元" : "淬脉" }}准备 · 走通一条即可</h4>
    <p v-if="game.qiJourney.gates === 0 && !inProgress">{{ preparationReady(game)
      ? '已取得入谷资格。可去泉口挑一种入谷办法。'
      : '历练后去淬脉泉取凝露草。三条路练出的本领不同，入谷后仍能用。' }}</p>
    <p v-else-if="game.qiJourney.gates !== 0">{{ preparationReady(game)
      ? '这一轮历练已走通。到内府路标核对丹方、内府图和入府行装。'
      : '淬脉时所学仍在。可重走熟路，也可换路。' }}</p>
    <slot name="entry" />
    <details
      v-for="{ r, key, step, invite, price } in routes"
      :key="key"
      :open="step === 1 || step === 2"
      :class="{ invited: invite }"
    >
      <summary v-if="game.qiJourney.gates === 0" class="route-heading" @click="emit('focusRoute', key)">
        <strong>{{ r.name }} · {{ r.benefit }}</strong>
        <small v-if="shrine?.route === key" class="orbit">{{ shrine.name }} · {{ shrine.benefit }}</small>
        <small class="route-preview">{{ routeStatus(game, key) }}<span v-if="path?.route === key" class="orbit"> · {{ path.name }}</span></small>
        <small v-if="practice?.route === key && current(game)[key] < 2" class="orbit route-preview">{{ practice.name }} · {{ practice.hint }}</small>
      </summary>
      <summary v-else class="route-heading">
        <strong>{{ r.name }} · {{ step === 3 ? '已完成' : step + ' / 3' }}</strong>
        <span v-if="invite" class="orbit"> · {{ invite.speaker }}邀你{{ invite.name }}</span>
        <small>{{ r.benefit }}<template v-if="game.qi < preparationMinimum(game, key)"> · 修为 {{ preparationMinimum(game, key) }} 后可走</template><template v-else-if="step < 3"> · {{ routeStatus(game, key) }}</template></small>
      </summary>
      <div v-if="invite" class="invitation">
        <p>{{ invite.speaker }}来信　“{{ invite.speech }}”</p>
        <small v-if="step < 2">先完成{{ step === 0 ? '整备和沿途选择' : '沿途选择' }}，实战时再决定是否赴约。</small>
        <small v-if="step < 2">赴约另耗{{ price }} · {{ invite.advantage }}</small>
        <button v-else class="join-trial" :disabled="busy || !!qiError(game, action(key, 'invite'))"
          @click="emit('act', {type:'qiJourney', action:action(key, 'invite')})">
          应约 · {{ invite.name }} · 一月 · 耗{{ price }}
          <small>{{ qiError(game, action(key, 'invite')) || invite.advantage }}</small>
        </button>
      </div>
      <p v-else-if="!step">{{ key === 'medicine' && game.qiJourney.gates ? '旧泉口被青蟒占住了。它循水寻味，药草却扎在泉眼石缝。' : r.purpose }}</p>
      <p v-if="current(game)[key] === 0" class="route-cost">
        {{ r.cost }}<span v-if="path?.route === key" class="orbit">整备后也可运转小周天，耗{{ orbitPrice(path) }}。</span>
      </p>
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
          qiError(game, action(key, "prepare")) || reserveHint(game, key, "prepare")
        }}</small>
      </button>
      <p v-if="game.qiJourney.gates === 0 && key === 'medicine' && current(game).medicine === 0">{{ r.reward }}入泉后，顺着妖兽起手守势可少承伤 2。</p>
      <div
        v-if="game.qiJourney.preparations[game.qiJourney.gates]![key] === 1"
        class="choices"
      >
        <button v-if="practice?.route === key" class="orbit"
          :disabled="busy || !!qiError(game, action(key, 'origin'))"
          @click="emit('act', { type: 'qiJourney', action: action(key, 'origin') })">
          {{ practice.name }} · {{ practice.hint }}
          <small>{{ qiError(game, action(key, 'origin')) || '无需另备灵草、灵石，随后仍须实战。' }}</small>
          <small v-if="game.aptitude === 'perceptive'">两次都走通此路且有效神识达 10，凝元后赴约所需修为从 320 降至 300。</small>
        </button>
        <button v-if="path?.route === key" class="orbit"
          :disabled="busy || !!qiError(game, action(key, 'orbit'))"
          @click="emit('act', { type: 'qiJourney', action: action(key, 'orbit') })">
          {{ path.name }} · 耗{{ orbitPrice(path) }} · 一月
          <small>{{ orbitTerms(path, shrine?.route === key) }}</small>
          <small v-if="qiError(game, action(key, 'orbit'))">{{ qiError(game, action(key, 'orbit')) }}</small>
        </button>
        <button
          v-for="(step, i) in ['careful', 'bold'] as const"
          :key="step"
          :disabled="busy || !!qiError(game, action(key, step))"
          @click="emit('act', { type: 'qiJourney', action: action(key, step) })"
        >
          {{ choices[key][i] }} · 一月<small>{{
            qiError(game, action(key, step)) || reserveHint(game, key, step)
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
        {{ invite ? '独行 · ' : '' }}{{ preparationTrialStep(game, key) }} · 一月<small>{{
          qiError(game, action(key, "trial")) ||
          (game.qiJourney.gates === 0 && key === 'medicine'
            ? '护住药篓三次或击退灵貂。败退伤势 +1，已备之物仍在。'
            : '可撤退；败退只添伤势 +1，已备之物仍在')
        }}</small>
      </button>
      <small v-if="step === 2 && invite">同一路只能完成一次。撤退可重试，赴约物资每次重付。</small>
      <details v-if="game.qiJourney.gates || key !== 'medicine'" class="route-reward">
        <summary>此行所得<template v-if="game.qiJourney.gates && game.qiJourney.preparations[0]?.[key] === 3"> · 内府熟路</template></summary>
        <p>{{ key === 'medicine' ? '完成得灵草 4，气势上限永久 +6。' : r.reward }}</p>
        <p v-if="key === 'sect' && game.social.gender === 'male'">通过一次护送考校，内府再学截流手，主修并研修听松剑经可在凝元后借剑势加快吐纳。</p>
        <p v-if="game.qiJourney.gates && game.qiJourney.preparations[0]?.[key] === 3">再走此路 · {{ repeatedPractice[key] }}{{ key === 'wander' && game.social.gender === 'male' ? '，可叩暗门拓下借岁阵图' : '' }}</p>
      </details>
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
.preparation h4, .preparation p { margin: 4px 0; }
.preparation .invitation { border-left: 2px solid #d8af69; padding: 0 0 0 10px; margin: 6px 0; }
.invitation p { color: #ffe7b4; }
.invitation small, .preparation > details > small { line-height: 1.5; color: #e4dcca; }
.preparation .join-trial { width: 100%; border-color: #d8af69; color: #ffdfa3; }
.preparation .route-reward { padding: 4px 0; border: none; color: #dbcfaf; }
.preparation .invited > summary strong { color: #ffeabc; }
.preparation summary {
  cursor: pointer;
  line-height: 1.5;
}
.preparation details[open] > .route-heading .route-preview { display: none; }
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
