<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { type AutoSituation, isChainArt, autoDecision, availableStyle, openingProblem, reservedHerbs, sequenceIndex, combatArts, type CombatArt, moves, type Move } from "../../combat";
import { techniques } from "../../techniques/catalog";
import type { CombatOption } from "./CombatBar.vue";
import { useBattleTempo } from "./battle-tempo";
import { loadPlans, rememberPlans, strategies } from "./auto-preferences";
import DuelPlans from "./DuelPlans.vue";
import DuelSequence from "./DuelSequence.vue";
import StyleOpening from "./StyleOpening.vue";
import { blockRepeatedCommand } from "./command-focus";
import { artImplement } from "./artifact-effects";
import { getEquipment } from "../../equipment/catalog";
import { handoffReason, keyFollowUp, safeExchange } from "./auto-response";

const props = defineProps<{
  units?: AutoSituation["units"];
  options: CombatOption[];
  busy: boolean;
  turn: number;
  roundLabel?: string;
  player: number;
  playerMax: number;
  enemy: number;
  enemyMax: number;
  enemyName: string;
  tell: string;
  heavy?: boolean;
  takeover?: boolean;
  direct?: boolean;
  mortal?: string;
  pauseReason?: string;
  objective?: string;
  main?: string | null;
  herbs: number;
  previous: string;
}>();
const emit = defineEmits<{ move: [id: string]; manual: [reason?: "chain" | "heavy"] }>();
const tempo = useBattleTempo() ?? { playing: ref(false), rate: ref(1) };
const book = ref(loadPlans());
const plan = computed(() => book.value.slots[book.value.active]);
const hasOpening = computed(() => plan.value.opening.some(Boolean));
function fillOpening(ids: string[]) {
  if (!hasOpening.value && !running.value) {
    plan.value.opening = ids;
    plan.value.repeatFrom = null;
  }
}
const saved = ref(true);
watch(book, value => { saved.value = rememberPlans(value); }, { deep: true });
// A story choice may sit beside combat buttons, but can never be planned or emitted here.
const playable = computed(() => props.options.filter(o => Object.hasOwn(moves, o.id) || Object.hasOwn(combatArts, o.id)));
const school = computed(() => availableStyle(props.main, playable.value));
const recommended = ref(false);
const usingStyle = computed(() => recommended.value && !!school.value);
const ruleCount = computed(() => Object.values(plan.value.rules).filter(Boolean).length);
const customized = computed(() => hasOpening.value || ruleCount.value || plan.value.strategy !== "style");
// Special encounters can omit the main art. Do not overwrite the player's normal strategy.
const strategy = computed(() => usingStyle.value ? "style"
  : plan.value.strategy === "style" && !school.value ? "balanced" : plan.value.strategy);
const strategyLabel = computed(() => strategy.value === "style" && school.value
  ? techniques[school.value].name : strategies[strategy.value]);
const choices = computed(() => playable.value.filter(o => !isChainArt(o.id)).map(option => {
  const tool = option.category === "art" ? artImplement(option.id as CombatArt) : undefined;
  const label = tool ? option.label + " · " + getEquipment(tool).name : option.label;
  return { id: option.id, label };
}));
const limit = ref(0);
const accepted = ref(false);
const improvise = ref(false);
const skipSequence = computed(() => improvise.value || usingStyle.value);
const opening = computed(() => skipSequence.value ? [] : plan.value.opening);
const repeatFrom = computed(() => skipSequence.value ? null : plan.value.repeatFrom);
const rate = ref(1);
const running = ref(false);
const paused = ref(false);
const issue = ref("");
const current = ref("");
const position = ref(-1);
const bar = ref<HTMLElement>();
let firstTurn = props.turn;
let initialHerbs = props.herbs;
const sentTurn = ref(-1);
function clearConsent() {
  limit.value = 0;
  accepted.value = false;
}
function toggleRecommendation() {
  clearConsent();
  recommended.value = !usingStyle.value;
  issue.value = "";
}
watch(() => book.value.active, () => {
  clearConsent();
  recommended.value = false;
  improvise.value = false;
});
watch(() => props.mortal, () => {
  if (running.value) stop("战况有变，请重新确认风险。");
  else clearConsent();
}, { flush: "sync" });
watch(() => props.pauseReason, reason => {
  if (reason && running.value) stop(reason);
}, { flush: "sync" });
watch([plan, limit], () => { issue.value = ""; }, { deep: true, flush: "sync" });
const remaining = computed(() => Math.max(0, Math.min(props.herbs, limit.value - Math.max(0, initialHerbs - props.herbs))));
const missing = computed(() => plan.value.opening.map(id => {
  if (!id || choices.value.some(choice => choice.id === id)) return "";
  const art = id as CombatArt;
  const tool = artImplement(art);
  return Object.hasOwn(combatArts, art) ? combatArts[art].name + (tool ? " · " + getEquipment(tool).name : "") : moves[id as Move];
}));
const planProblem = computed(() => {
  const { opening, repeatFrom } = plan.value;
  const absent = missing.value.findIndex(Boolean);
  if (absent >= 0) return `第${absent + 1}合 · ${missing.value[absent]} 不可用，请检查装配或换招。`;
  const error = openingProblem(opening, props.previous, repeatFrom);
  if (error) return error;
  const first = props.options.find(o => o.id === opening[0]);
  const cost = (first?.forecast?.herbs ?? reservedHerbs(opening.slice(0, 1))) + reservedHerbs(opening.slice(1));
  if (cost > props.herbs) return `起手需灵草 ${cost} 株，本场可用 ${props.herbs} 株，请换招。`;
  if (cost > limit.value) return `起手需灵草 ${cost} 株，请调高用量或换招。`;
  if (first?.disabled) return first.detail || "起手招式暂不可用";
  if (first?.warning) return first.warning;
  return "";
});
const problem = computed(() => props.pauseReason || (skipSequence.value ? "" : planProblem.value));
const blocked = computed(() => props.busy || !!problem.value || !firstChoice.value || (!!props.mortal && !accepted.value));
const quick = computed(() => !props.mortal && !props.objective && !props.pauseReason);

function start(speed: 1 | 4) {
  if (blocked.value || running.value || (speed === 4 && !quick.value)) return;
  rate.value = speed;
  firstTurn = props.turn;
  initialHerbs = props.herbs;
  sentTurn.value = -1;
  current.value = "";
  position.value = -1;
  issue.value = "";
  running.value = true;
  paused.value = false;
}
function pause() {
  if (running.value) paused.value = true;
}
function background() {
  if (document.hidden) pause();
}
function manual(reason?: "heavy" | "chain") {
  running.value = false;
  if (reason) emit("manual", reason);
  else emit("manual");
}
function stop(reason:string) {
  clearConsent();
  issue.value = reason;
  running.value = false;
  rate.value = 1;
  tempo.rate.value = 1;
}
// Preview only the current committed situation, through exactly the same decision as playback.
function selectMove(elapsed: number, allowance: number) {
  const index = sequenceIndex(opening.value.length, repeatFrom.value, elapsed);
  const planned = opening.value[index];
  // Reserve only this pass's fixed costs. Repeating never renews the encounter's allowance.
  const reserve = index < 0 ? 0 : reservedHerbs(opening.value.slice(index + 1));
  const budget = Math.max(0, allowance - reserve);
  const decision = autoDecision(playable.value, props.player, strategy.value, budget, planned, {
    units: props.units, main: school.value, previous: props.previous,
    rules: usingStyle.value ? { defend: false, recover: false, pursue: false } : plan.value.rules,
    playerMax: props.playerMax, enemy: props.enemy, enemyMax: props.enemyMax, heavy: props.heavy,
  });
  const option = playable.value.find(o => o.id === decision?.id);
  if (!option || !safeExchange(option, props.player))
    return { halt: handoffReason(playable.value, props.player, props.herbs, budget, planned, props.mortal) };
  return { option, position: planned ? index : -1, reason: planned && planned !== option.id ? "变招" : decision?.reason };
}
const preview = computed(() => !running.value && !problem.value
  ? selectMove(0, Math.min(props.herbs, limit.value)) : undefined);
const firstChoice = computed(() => preview.value?.option);
const warning = computed(() => props.pauseReason || issue.value || problem.value || preview.value?.halt);
const shortBudget = computed(() => Math.min(props.herbs, 3));
const guardOverLimit = computed(() => school.value === "spring" && !problem.value &&
  (playable.value.find(option => option.id === "guard")?.forecast?.herbs ?? 0) > limit.value);
function advance() {
  if (!running.value || paused.value || tempo.playing.value || props.busy) return;
  if (props.pauseReason || (props.mortal && !accepted.value)) {
    stop(props.pauseReason || "请先确认身陨风险。");
    return;
  }
  if (document.hidden || bar.value?.closest("[inert]") ||
      [...document.querySelectorAll('dialog[open], [aria-modal="true"]')].some(m => !m.contains(bar.value!))) {
    pause();
    return;
  }
  if (sentTurn.value === props.turn) {
    stop("上一招未落定，已停止自动斗法。");
    return;
  }
  // The player already saw the starting exchange when confirming this run.
  // Hand back only a new, settled turn, before choosing or spending anything.
  if (props.takeover && props.turn > firstTurn) {
    if (props.heavy) return manual("heavy");
    if (playable.value.some(keyFollowUp))
      return manual("chain");
  }
  const selected = selectMove(props.turn - firstTurn, remaining.value);
  if (!selected.option) {
    stop(selected.halt);
    return;
  }
  const { option, reason } = selected;
  position.value = selected.position;
  current.value = [reason, option.label].filter(Boolean).join(" · ");
  sentTurn.value = props.turn;
  tempo.rate.value = rate.value;
  emit("move", option.id);
}

// Only a committed next turn can unlock another command. Never loop over a
// speculative battle, including when playback is skipped or a save is slow.
watch([running, paused, rate, () => props.busy, tempo.playing, () => props.turn, sentTurn],
  (_, __, clean) => {
    if (!running.value || paused.value || props.busy || tempo.playing.value) return;
    const timer = setTimeout(advance, sentTurn.value === props.turn ? 1500 : rate.value ? 200 / rate.value : 0);
    clean(() => clearTimeout(timer));
  }, {flush:"post"});
onMounted(() => {
  document.addEventListener("visibilitychange", background);
  window.addEventListener("blur", pause);
  if (props.direct && quick.value) start(1);
});
onBeforeUnmount(() => {
  window.removeEventListener("blur", pause);
  document.removeEventListener("visibilitychange", background);
  tempo.rate.value = 1;
});
import {useTraining} from "./training";
const training=useTraining();
</script>

<template>
  <section ref="bar" class="duel-plan" :class="{running}" aria-label="自动斗法" @keydown="blockRepeatedCommand">
    <div class="meters">
      <span>气势 <span class="count">{{ player }} / {{ playerMax }}</span></span>
      <meter min="0" :max="playerMax" :value="player" aria-label="你的气势"/>
      <strong v-if="roundLabel">{{ roundLabel }}</strong>
      <strong v-else>第 {{ running && current ? sentTurn + 1 : turn + 1 }} 合</strong>
      <meter min="0" :max="enemyMax" :value="enemy" :aria-label="enemyName + '气势'"/>
      <span>{{ enemyName }} <span class="count">{{ enemy }} / {{ enemyMax }}</span></span>
    </div>
    <small v-if="objective" class="goal">{{ objective }}</small>
    <small v-if="!running && playable.some(o => o.concealed)" class="goal">来势未明，按招序和习惯出招。辨清后才能推演伤势。</small>
    <template v-if="!running">
      <div class="overview">
        <div class="opening">
          <b>{{ usingStyle ? '本场随' + strategyLabel : strategy === 'style' ? '随' + strategyLabel : strategyLabel }}</b>
          <span v-if="!skipSequence && hasOpening">按招序{{ repeatFrom !== null ? '循环' : '起手' }}</span>
          <span v-if="!usingStyle && ruleCount">{{ ruleCount }} 项应变</span>
          <span v-if="training && firstChoice" class="first-choice">先出{{ firstChoice.label }} · {{ firstChoice.forecast?.herbs ? '耗草 ' + firstChoice.forecast.herbs + ' 株' : '不耗草' }}</span>
        </div>
        <button v-if="school && customized" type="button" @click="toggleRecommendation">{{ usingStyle ? '恢复原方案' : '本场用主修推荐' }}</button>
        <label>本场最多用草
          <select v-model="limit" aria-label="本场灵草上限">
            <option v-for="n in Math.min(herbs,18) + 1" :key="n" :value="n-1">{{ n-1 }} 株</option>
          </select>
        </label>
        <template v-if="guardOverLimit && !limit && shortBudget">
          <small>允许用草后，守势可恢复气势</small>
          <button type="button" class="allow-herbs" @click="limit = shortBudget">允许使用 {{ shortBudget }} 株</button>
        </template>
        <small v-else-if="guardOverLimit">用草额度不足，暂不选守势</small>
      </div>
      <details v-if="!usingStyle" class="advanced">
        <summary>高级编排<span>{{ plan.name || '方案 ' + (book.active + 1) }} · 招序与应变</span></summary>
        <DuelPlans v-model="book" :saved="saved" :heavy="heavy" />
        <StyleOpening v-if="training && !improvise" :main="school ?? null" :previous="previous" :options="playable" :herbs="herbs"
          :limit="limit" :readonly="hasOpening" :following="strategy === 'style'" @apply="fillOpening" />
        <DuelSequence v-if="!improvise" v-model="book.slots[book.active]" :choices="choices" :missing="missing" />
        <div class="line">
          <b>应变</b>
          <template v-for="(name,key) in strategies" :key="key">
            <button v-if="key !== 'style' || school" :aria-pressed="strategy === key" @click="plan.strategy = key">{{ name }}</button>
          </template>
          <button v-if="improvise || hasOpening" class="ignore-plan" @click="improvise=!improvise; issue=''">
            {{ improvise ? '恢复原招序' : '本场临机应变' }}
          </button>
        </div>
        <small>循环不重置用草上限。招序受限时临场变招，预估败退时停手。</small>
      </details>
      <div class="decision">
        <label v-if="mortal" class="danger">
          <input v-model="accepted" type="checkbox" aria-label="知晓身陨风险" />
          <span><strong>我已知晓身陨风险</strong>　{{ mortal }}</span>
        </label>
        <div class="line">
          <small :class="{warning: !!warning}" role="status">{{ warning || tell }}</small>
          <div class="launch">
            <button type="button" @click="manual()">手动斗法</button>
            <button v-if="quick" type="button" class="quick" :disabled="blocked" @click="start(4)">4× 开打</button>
            <button type="button" class="primary" :disabled="blocked" @click="start(1)">开始斗法</button>
          </div>
        </div>
      </div>
    </template>
    <div v-else class="play">
      <div class="progress">
        <strong role="status"><template v-if="paused">已暂停 · </template>{{ current || "起势" }}</strong>
        <small>
          <span>{{ strategyLabel }}</span>
          <span v-if="position >= 0">{{ repeatFrom !== null && position >= repeatFrom ? '循环' : '招序' }} {{ position+1 }}/{{ opening.length }}</span>
          <span>已过 {{ turn - firstTurn }} 合</span>
          <span>{{ limit ? '可用草 ' + remaining + ' 株' : '不耗草' }}</span>
        </small>
      </div>
      <div class="speeds" role="group" aria-label="演出速度">
        <button v-for="value in [1,2,4]" :key="value" :aria-pressed="rate === value" @click="rate=value">{{ value }}×</button>
      </div>
      <div class="play-actions">
        <button class="pause" @click="paused=!paused">{{ paused ? '继续斗法' : '暂停' }}</button>
        <button class="primary" @click="manual()">手动接管</button>
        <button :disabled="rate===0 && !paused" @click="rate=0; paused=false">跳至结算</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.duel-plan {
  position:absolute; z-index:9; pointer-events:auto; bottom:2%; left:50%; transform:translateX(-50%);
  container-type:inline-size;
  width:min(94%,920px); max-height:65%; overflow:auto; box-sizing:border-box; padding:12px 20px;
  color:#efe5cb; background:linear-gradient(105deg,#102920fa,#10231efa);
  border:1px solid #bfa270aa; box-shadow:0 8px 26px #0005; font-size:var(--scene-panel-detail,14px);
}
.duel-plan.running { width:min(94%,980px); padding-block:10px; background:#0c221ee8; }
.meters,.line,label { display:flex; align-items:center; gap:10px; }
.meters { justify-content:space-between; font-variant-numeric:tabular-nums; }
.meters .count,.meters strong { white-space:nowrap; }
.meters > span:last-child { text-align:right; }
.meters meter { flex:1; min-width:30px; height:12px; }
@container (max-width: 640px) {
  .meters { display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr); gap:1px 8px; }
  .meters strong { grid-area:1/2/3/3; }
  .meters > span { align-self:end; }
  .meters meter { width:100%; grid-row:2; }
  .meters .count { display:block; }
}
meter::-webkit-meter-bar { background:#233e39; border:0; }
meter::-webkit-meter-optimum-value { background:#8bc3ad; }
meter:last-of-type { transform:rotate(180deg); }
meter:last-of-type::-webkit-meter-optimum-value { background:#db9663; }
.line { margin-top:9px; flex-wrap:wrap; }
b,strong { color:#f5d394; }
label { gap:5px; }
.danger { margin-top:8px; padding:7px 10px; color:#ffc7ac; background:#482a25; border-left:3px solid #dd885b; cursor:pointer; }
.danger input { width:18px; height:18px; flex:none; cursor:pointer; accent-color:#b97842; }
.danger strong { color:#ffddb5; }
.ignore-plan { margin-left:auto; }
.overview,.opening { display:flex; align-items:center; flex-wrap:wrap; gap:6px 12px; }
.overview { margin-top:12px; }
.opening { flex:1 1 230px; }
.opening b { border-left:3px solid #c9ab71; padding-left:9px; font-size:1.12em; }
.opening span,.advanced summary span { color:#bccfbf; }
.opening .first-choice { color:#f7e4b6; }
.overview .allow-herbs { background:#433721; border-color:#b69758; color:#ffdda1; }
.advanced { margin-top:8px; border-top:1px solid #a98f5e52; }
.advanced summary { padding:8px 0 3px; cursor:pointer; color:#e2ca98; }
.advanced summary span { margin-left:14px; font-size:.92em; }
.advanced[open] summary { color:#ffe4b6; }
.advanced > small { display:block; padding-top:6px; }
.decision small { line-height:1.5; text-wrap:pretty; }
.launch,.speeds,.play-actions { display:flex; align-items:center; flex-wrap:wrap; gap:6px; }
.launch { margin-left:auto; }
.launch .quick { border-color:#80b89b; color:#b6efd0; }
.play { display:flex; align-items:center; flex-wrap:wrap; gap:8px 14px; margin-top:8px; }
.progress { flex:1 1 230px; min-width:0; line-height:1.5; }
.progress small { display:flex; flex-wrap:wrap; gap:0 .9em; font-variant-numeric:tabular-nums; }
.progress span,.launch button,.play button { white-space:nowrap; }
.play-actions { margin-left:auto; }
.play-actions .pause { min-width:calc(4em + 26px); }
.speeds button { min-width:38px; padding-inline:7px; }
.overview label select { margin:0; width:auto; }
.decision { position:sticky; bottom:-12px; padding-block:1px 6px; background:#10241f; }
.goal { color:#f8d599; }
@media (min-width: 901px) and (max-height: 780px) {
  .duel-plan:not(.running) { padding-block:8px; }
  .decision { bottom:-8px; padding-bottom:2px; }
  .decision .line { margin-top:5px; }
}
.line label select { flex:1; width:auto; margin:0; border-radius:3px; }
.line small:first-child { flex:1; min-width:120px; }
small { color:#d7d4bf; font-size:inherit; }
.duel-plan > small { display:block; margin-top:4px; color:#c1c4b5; font-size:0.93em; }
.warning { color:#ffc298; }
button, select {
  font:inherit; color:#f1e5c9; padding:6px 12px; background:#19382f;
  border:1px solid #a5905f90; min-height:34px; cursor:pointer;
}
button:hover, select:hover { border-color:#e5c582; }
button[aria-pressed=true] { color:#ffde9c; background:#4c482a; border-color:#e2c37f; }
button.primary { background:#e6ca90; color:#132e23; font-weight:700; }
button:disabled { opacity:.55; cursor:default; }
@media (max-width: 760px) {
  .duel-plan { padding:9px; font-size:13px; }
  .meters,.line { gap:5px; }
  .meters { flex-wrap:wrap; }
  button,select { padding-inline:7px; }
}
</style>
