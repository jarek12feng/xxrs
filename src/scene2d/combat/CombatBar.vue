<script setup lang="ts">
import { chainLabel, isChainArt, type BattleState, type BattleOutcome, type TurnExchange } from "../../combat";
import { computed, ref, useId, watch } from "vue";
import AutoDuel from "./AutoDuel.vue";
import { blockRepeatedCommand, useCombatCommandFocus } from "./command-focus";
export interface CombatOption {
  id: string;
  category?: "art";
  label: string;
  detail?: string;
  brief?: string;
  preview?: string;
  warning?: string;
  forecast?: TurnExchange & { outcome?: BattleOutcome };
  disabled?: boolean;
}
const props = withDefaults(
  defineProps<{
    turn: number;
    player: number;
    battle?: BattleState;
    playerMax: number;
    enemy: number;
    enemyMax: number;
    enemyName: string;
    tell: string;
    objective?: string;
    lastExchange?: string;
    help?: string;
    options: CombatOption[];
    busy?: boolean;
    retreatLabel?: string;
    retreatDisabled?: boolean;
    fieldLabel?: string;
    autoBattle?: {
      key: string; herbs: number; previous: string; heavy?: boolean; main?: string | null;
      mortal?: string; pauseReason?: string;
    };
  }>(),
  { busy: false, retreatDisabled: false, retreatLabel: "沿原路撤退" },
);
const referenceGroup = useId();
const panel = ref<"basic" | "arts" | "chain">("basic");
const arts = computed(() => props.options.filter(o => o.category === "art" && !isChainArt(o.id)));
const chains = computed(() => props.options.filter(o => o.category === "art" && isChainArt(o.id)));
watch([chains, arts], () => {
  if ((panel.value === "chain" && !chains.value.length) || (panel.value === "arts" && !arts.value.length))
    panel.value = "basic";
});
const autoOpen = ref(false);
watch(() => props.autoBattle?.key, () => autoOpen.value = false);
const controls = ref<HTMLElement>();
const trackKeyboardCommand = useCombatCommandFocus(() => controls.value, () => props.busy);
const fieldOpen = ref(!!props.fieldLabel);
const visibleOptions = computed(() => panel.value === "chain" ? chains.value :
  panel.value === "arts" ? arts.value : props.options.filter(o => o.category !== "art"));
const forecasts = computed(() => visibleOptions.value.filter(option => option.preview));
const emit = defineEmits<{ move: [id: string]; retreat: [] }>();
function choose(id: string, event: MouseEvent) {
  const option = props.options.find((option) => option.id === id);
  if (!props.busy && option && !option.disabled) {
    trackKeyboardCommand(event);
    emit("move", id);
  }
}
function retreat() {
  if (!props.busy && !props.retreatDisabled) emit("retreat");
}
</script>
<template>
  <AutoDuel v-if="autoOpen && autoBattle" :key="autoBattle.key" :herbs="autoBattle.herbs"
    :mortal="autoBattle.mortal" :pause-reason="autoBattle.pauseReason" :objective="objective"
    :previous="autoBattle.previous" :heavy="autoBattle.heavy" :main="autoBattle.main" :player="player" :enemy="enemy" :turn="turn" :tell="tell"
    :player-max="battle?.maxHp ?? playerMax" :enemy-max="battle?.maxEnemy ?? enemyMax"
    :options="options" :busy="busy" :enemy-name="enemyName"
    @move="emit('move', $event)" @manual="autoOpen = false" />
  <section v-else ref="controls" class="combat-bar" :class="{ 'dual-mode': autoBattle }" aria-label="战场招式与来势" @keydown="blockRepeatedCommand">
    <p class="combat-tell" aria-live="polite"><b>第 {{ turn + 1 }} 合</b> {{ tell }}</p>
    <div class="combat-vitals">
      <span>你的气势 {{ player }} / {{ battle?.maxHp ?? playerMax }}</span
      ><span v-if="objective">{{ objective }}</span
      ><span>{{ enemyName }} {{ enemy }} / {{ battle?.maxEnemy ?? enemyMax }}</span>
    </div>
    <slot name="result" />
    <slot v-if="!fieldLabel" name="preparation" />
    <div v-if="autoBattle || fieldLabel || options.some(o => o.category === 'art')" class="combat-tabs" aria-label="招式分类">
      <button v-if="fieldLabel" :aria-pressed="fieldOpen" @click="fieldOpen = true">{{ fieldLabel }}</button>
      <button :aria-pressed="panel === 'basic' && !fieldOpen" @click="panel = 'basic'; fieldOpen = false">基础攻守</button>
      <button v-if="arts.length" :aria-pressed="panel === 'arts' && !fieldOpen" @click="panel = 'arts'; fieldOpen = false">功法与御器 · {{ arts.length }}</button>
      <button v-if="chains.length" class="chain-tab" :aria-pressed="panel === 'chain' && !fieldOpen" @click="panel = 'chain'; fieldOpen = false">接招 · {{ chainLabel(chains) }}</button>
      <button v-if="autoBattle" class="auto-toggle" :disabled="busy" @click="autoOpen = true">自动斗法</button>
    </div>
    <slot v-if="fieldLabel && fieldOpen" name="preparation" />
    <div class="combat-commands" :class="{ 'field-retreat': fieldLabel && fieldOpen, 'art-commands': panel === 'arts' }">
      <button
        v-for="option in fieldLabel && fieldOpen ? [] : visibleOptions"
        :key="option.id"
        :data-combat-command="option.id"
        :title="autoBattle ? option.detail : undefined"
        :disabled="busy || option.disabled"
        @click="choose(option.id, $event)"
      >
        <strong>{{ option.label }}</strong
        ><small v-if="panel === 'chain' && option.detail">{{ option.detail }}</small>
        <small v-else-if="option.brief && !option.disabled" class="brief">{{ option.brief }}</small>
        <small v-else-if="autoBattle && option.forecast && !option.disabled && option.category === 'art'" class="brief">
          {{ option.forecast.outcome === 'win' ? '抢先制胜' : '伤敌 ' + option.forecast.damage }}<template v-if="option.forecast.herbs"> · 耗草 {{ option.forecast.herbs }}</template><template v-if="option.forecast.healing"> · 回气 {{ option.forecast.healing }}</template>
        </small><small v-else-if="option.detail">{{ option.detail }}</small><small v-if="option.warning" class="lethal-warning">{{ option.warning }}</small></button
      ><button
        class="combat-retreat"
        :disabled="busy || retreatDisabled"
        @click="retreat"
      >
        {{ retreatLabel }}
      </button>
    </div>
    <div v-if="lastExchange || help || forecasts.length" class="combat-reference">
      <details v-if="lastExchange" class="combat-help" :name="referenceGroup"><summary>上一合</summary><p>{{ lastExchange }}</p></details>
      <details v-if="help" :key="enemyName" class="combat-help" :name="referenceGroup">
        <summary>应对提示</summary>
        <p>{{ help }}</p>
      </details>
      <details v-if="forecasts.length" :key="`${enemyName}-forecast`" class="combat-help" :name="referenceGroup">
        <summary>本合推演</summary>
        <slot name="forecast" />
        <p v-for="option in forecasts" :key="option.id">{{ option.label }}：<template v-if="autoBattle && option.category === 'art' && option.detail && !option.disabled">{{ option.detail }} · </template>{{ option.preview }}</p>
      </details>
    </div>
  </section>
</template>
<style scoped>
.combat-bar {
  position: absolute;
  left: 4%;
  right: 4%;
  bottom: 2%;
  z-index: 6;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  max-height: 56%;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 12px 18px;
  color: #f4ead3;
  background: linear-gradient(100deg, #0b201af7, #18392df5);
  border: 1px solid #b49d6a99;
  box-shadow: 0 6px 24px #0006;
}
.combat-vitals {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: var(--scene-panel-detail, 14px);
  color: #e0d2ab;
}
.combat-tell {
  font-size: var(--scene-panel-text, 16px);
  line-height: 1.45;
  margin: 8px 0;
  color: #f7e9c9;
}
.combat-tell b { margin-right: 8px; color: #ebcc88; }
.combat-vitals { margin-bottom: 8px; }
.combat-bar > :not(.combat-reference) { flex-shrink: 0; }
.combat-reference {
  display: flex;
  flex-wrap: wrap;
  gap: 0 18px;
  flex: 0 1 auto;
  min-height: 2em;
  max-height: min(128px, 18dvh);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}
.combat-help { margin: 6px 0; font-size: var(--scene-panel-detail, 14px); }
.combat-help summary { cursor: pointer; color: #e0d2ab; }
.combat-help p { margin: 6px 0; line-height: 1.5; }
.combat-tabs {display:flex;flex-wrap:wrap;gap:8px;margin:7px 0;}
.combat-tabs button {border:1px solid #9d9267;background:#172f25;color:#e4d7b5;padding:5px 12px;cursor:pointer;font-size:var(--scene-panel-detail, 14px);}
.combat-tabs .chain-tab {color:#ffdb94;border-color:#cba564;}
.combat-tabs button[aria-pressed="true"] {background:#4c6041;color:#fff3cd;}
.combat-commands {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.combat-commands button {
  display: grid;
  gap: 4px;
  align-content: start;
  min-height: 52px;
  padding: 8px 12px;
  cursor: pointer;
  border: 1px solid #ae9969;
  background: #294839;
  color: #f4e7cd;
  text-align: left;
}
.combat-commands button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.combat-commands small {
  font-size: var(--scene-panel-detail, 14px);
  color: #ddd7c2;
  line-height: 1.4;
}
.combat-commands strong {
  font-size: var(--scene-panel-text, 16px);
}
.combat-commands .combat-retreat {
  grid-column: 1 / -1;
  justify-self: end;
  min-height: 36px;
  white-space: nowrap;
  background: #28342c;
  text-align: center;
  font-size: var(--scene-panel-detail, 14px);
}
.combat-commands button:focus-visible {
  outline: 2px solid #f4d899;
  outline-offset: 3px;
}
@media (max-width: 900px) {
  .combat-bar {
    left: 2%;
    right: 2%;
    padding: 10px;
  }
  .combat-commands {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }
  .combat-commands .combat-retreat {
    grid-column: 1/-1;
    min-height: 34px;
  }
}
.combat-commands .lethal-warning { color: #ffceac; font-weight: 700; }
.combat-tabs .auto-toggle { margin-left:auto; color:#ffe3a1; border-color:#c6a665; padding-inline:18px; background:#3d4029; }
.combat-tabs .auto-toggle:hover { background:#575638; }
.dual-mode .combat-tell { margin:0 0 4px; }
.dual-mode .combat-vitals { margin-bottom:0; }
.dual-mode .combat-tabs { margin-block:4px; }
.dual-mode .brief { color:#d6d9be; font-variant-numeric:tabular-nums; }
.dual-mode .combat-commands { gap:6px; }
.dual-mode .combat-reference { flex:none; min-height:0; max-height:none; overflow:visible; }
.dual-mode .combat-help { margin:3px 0 0; }
@media (min-width: 901px) {
  .combat-bar.dual-mode { padding-block:8px; }
  .dual-mode .combat-commands button { padding-block:5px; }
  .dual-mode .combat-commands:not(.art-commands) { grid-template-columns:repeat(3,minmax(0,1fr)) minmax(140px,.7fr); }
  .dual-mode .combat-commands:not(.art-commands) .combat-retreat {
    grid-column:auto; justify-self:stretch; align-content:center; white-space:normal;
  }
}
/* Keep all summaries reachable while a long exchange scrolls underneath. */
@supports selector(details::details-content) {
  .combat-reference { align-content:flex-start; }
  .combat-help { display:contents; }
  .combat-help summary { padding:4px 0; }
  .combat-help[open] summary { color:#ffdc83; }
  .combat-help::details-content {
    order:1;
    flex:1 0 100%;
    min-width:0;
    max-height:min(82px,11dvh);
    overflow-y:auto;
    scrollbar-width:thin;
  }
}
</style>
<style scoped>
.field-retreat{display:flex;justify-content:flex-end}.field-retreat .combat-retreat{min-width:180px;padding:6px 12px}
</style>

<style scoped>
.combat-commands button{min-width:0;word-break:normal;line-height:1.5}.combat-vitals{flex-wrap:wrap}.combat-vitals span{white-space:nowrap}.combat-tabs button{white-space:nowrap}
</style>

<style>
/* Leave the stage clear until the exchange has finished, including its return beat. */
.narrative-stage:has(.combat-field[data-phase]:not([data-phase="ready"])) .combat-bar {
  visibility: hidden;
}
.narrative-stage:has(.duel-plan.running) .combat-skip { display:none; }
.narrative-stage:has(.duel-plan) .combat-enemy .combat-name { visibility:hidden; }
</style>

<style>
@media (min-width: 901px) {
  .narrative-stage.in-combat:is(.conclave:not(.side-field), .outer-sea, .lizhao-stage.outer-battle) {
    & .combat-commands:has(> .combat-retreat:nth-child(4)) {
      grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(180px, .8fr);
      & .combat-retreat {
        grid-column: auto;
        justify-self: stretch;
        align-content: center;
        white-space: normal;
      }
    }
  }
}
</style>
