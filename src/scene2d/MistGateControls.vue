<script setup lang="ts">
import { computed } from "vue";
import { mistDetails, mistError, type MistAction, type State } from "../core";
import WoodenArrow from "../presentation/WoodenArrow.vue";

const props = defineProps<{ game: State; locked: boolean }>();
const emit = defineEmits<{ choose: [action: MistAction] }>();
const modes = {
  steady: { name: "护归路", cost: 6, risk: "失败不新增伤势", benefit: "把握 +10" },
  pursue: { name: "追信", cost: 3, risk: "失败伤势 +1", benefit: "失败时仍可带回阵眼情报" },
} as const;
const mist = computed(() => props.game.adventure.mist);
const quote = computed(() => mistDetails(props.game));
const selected = computed(() => mist.value.vow === "none" ? null : modes[mist.value.vow]);
const error = computed(() => mistError(props.game, "challenge"));
const choices = computed(() =>
  (Object.keys(modes) as (keyof typeof modes)[]).map(action => ({
    action,
    ...modes[action],
    error: mistError(props.game, action),
  })),
);
</script>

<template>
  <section v-if="selected" class="mist-gate-entry" aria-label="当前入阵方案">
    <p>{{ selected.name }} · 把握 <strong>{{ quote.chance }}%</strong></p>
    <button class="primary" :disabled="locked || !!error" @click="emit('choose', 'challenge')">
      <span>按约定入阵<small>灵石 −{{ quote.cost }} · 不耗月份</small></span><WoodenArrow />
    </button>
    <p>{{ selected.risk }}</p>
    <p v-if="error" class="gate-error">{{ error }}</p>
  </section>
  <details class="mist-gate-options" :open="!selected">
    <summary>{{ selected ? "改选入阵方式" : "先选入阵方式" }}</summary>
    <div class="mist-gate-choices">
      <button v-for="mode in choices" :key="mode.action"
        :disabled="locked || !!mode.error" :aria-pressed="mist.vow === mode.action"
        @click="emit('choose', mode.action)">
        {{ mode.name }}
        <small>灵石 {{ mode.cost }} · {{ mode.risk }}</small>
        <small>{{ mode.benefit }}</small>
        <small v-if="mode.error && mist.vow !== mode.action">{{ mode.error }}</small>
      </button>
    </div>
  </details>
  <details class="mist-gate-details">
    <summary>查看阵势与把握明细</summary>
    <p>{{ mist.hazard === "echo" ? "回声扰识 · 神识达到 8 更从容" : "风脉断续 · 根基达到 12 更稳妥" }}</p>
    <dl>
      <div v-for="term in quote.terms.filter(term => term.value)" :key="term.name">
        <dt>{{ term.name }}</dt><dd>{{ term.value > 0 ? "+" : "" }}{{ term.value }}</dd>
      </div>
    </dl>
    <p>重进阵门不会另起阵势。准备周全，把握可达 100%。</p>
  </details>
</template>

<style scoped>
.mist-gate-entry, .mist-gate-choices { display: grid; gap: 8px; }
.mist-gate-entry { padding: 10px 0 12px; border-block: 1px solid #ad976842; }
.mist-gate-entry .primary { display: flex; justify-content: space-between; align-items: center; }
.mist-gate-entry .gate-error { color: #f4be9c; }
.mist-gate-choices { margin-top: 8px; }
.mist-gate-details dl div { display: flex; justify-content: space-between; gap: 10px; }
</style>
