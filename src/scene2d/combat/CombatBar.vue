<script setup lang="ts">
import type { BattleState } from "../../combat";
import { computed, ref } from "vue";
export interface CombatOption {
  id: string;
  category?: "art";
  label: string;
  detail?: string;
  preview?: string;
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
  }>(),
  { busy: false, retreatDisabled: false, retreatLabel: "沿原路撤退" },
);
const artsOpen = ref(false);
const visibleOptions = computed(() => props.options.filter(o => artsOpen.value ? o.category === "art" : o.category !== "art"));
const emit = defineEmits<{ move: [id: string]; retreat: [] }>();
function choose(id: string) {
  const option = props.options.find((option) => option.id === id);
  if (!props.busy && option && !option.disabled) emit("move", id);
}
function retreat() {
  if (!props.busy && !props.retreatDisabled) emit("retreat");
}
// Holding a key must not spend successive turns after persistence unlocks the bar.
function keyboard(event: KeyboardEvent) {
  if (event.repeat && (event.key === "Enter" || event.key === " "))
    event.preventDefault();
}
</script>
<template>
  <section class="combat-bar" aria-label="战场招式与来势" @keydown="keyboard">
    <p class="combat-tell" aria-live="polite"><b>第 {{ turn + 1 }} 合</b> {{ tell }}</p>
    <div class="combat-vitals">
      <span>你的气势 {{ player }} / {{ battle?.maxHp ?? playerMax }}</span
      ><span v-if="objective">{{ objective }}</span
      ><span>{{ enemyName }} {{ enemy }} / {{ battle?.maxEnemy ?? enemyMax }}</span>
    </div>
    <slot name="preparation" />
    <div v-if="options.some(o => o.category === 'art')" class="combat-tabs" aria-label="招式分类">
      <button :aria-pressed="!artsOpen" @click="artsOpen = false">基础攻守</button>
      <button :aria-pressed="artsOpen" @click="artsOpen = true">功法与御器 · {{options.filter(o => o.category === 'art').length}}</button>
    </div>
    <div class="combat-commands">
      <button
        v-for="option in visibleOptions"
        :key="option.id"
        :disabled="busy || option.disabled"
        @click="choose(option.id)"
      >
        <strong>{{ option.label }}</strong
        ><small v-if="option.detail">{{ option.detail }}</small></button
      ><button
        class="combat-retreat"
        :disabled="busy || retreatDisabled"
        @click="retreat"
      >
        {{ retreatLabel }}
      </button>
    </div>
    <div class="combat-reference">
      <details v-if="lastExchange" class="combat-help"><summary>上一合</summary><p>{{ lastExchange }}</p></details>
      <details v-if="help" :key="enemyName" class="combat-help">
        <summary>应对提示</summary>
        <p>{{ help }}</p>
      </details>
      <details v-if="visibleOptions.some(option => option.preview)" :key="`${enemyName}-forecast`" class="combat-help">
        <summary>本合推演</summary>
        <p v-for="option in visibleOptions.filter(o => o.preview)" :key="option.id">{{ option.label }}：{{ option.preview }}</p>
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
  font-size: 13px;
  color: #e0d2ab;
}
.combat-tell {
  font-size: 14px;
  line-height: 1.45;
  margin: 8px 0;
  color: #f7e9c9;
}
.combat-tell b { margin-right: 8px; color: #ebcc88; }
.combat-vitals { margin-bottom: 8px; }
.combat-reference { display: flex; flex-wrap: wrap; gap: 0 18px; }
.combat-help { margin: 6px 0; font-size: 13px; }
.combat-help summary { cursor: pointer; color: #e0d2ab; }
.combat-help p { margin: 6px 0; line-height: 1.5; }
.combat-tabs {display:flex;gap:8px;margin:7px 0;}
.combat-tabs button {border:1px solid #9d9267;background:#172f25;color:#e4d7b5;padding:5px 12px;cursor:pointer;}
.combat-tabs button[aria-pressed="true"] {background:#4c6041;color:#fff3cd;}
.combat-commands {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(120px, 0.65fr);
  gap: 10px;
}
.combat-commands button {
  display: grid;
  gap: 4px;
  align-content: center;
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
  font-size: 12px;
  color: #ddd7c2;
  line-height: 1.4;
}
.combat-commands strong {
  font-size: 15px;
}
.combat-commands .combat-retreat {
  background: #28342c;
  text-align: center;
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
  .combat-vitals {
    font-size: 11px;
  }
  .combat-tell {
    font-size: 12px;
  }
}
</style>
