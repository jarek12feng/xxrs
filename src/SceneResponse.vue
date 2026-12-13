<script setup lang="ts">
import { formatStones } from "./economy";
import ItemArt from "./presentation/ItemArt.vue";
import { rewardArt } from "./presentation/art";
import { computed, ref, watch, nextTick } from "vue";
import type { ActionReceipt } from "./action-feedback";
import { readingLead } from "./reading";
import CombatGrowth from "./feedback/CombatGrowth.vue";
const props = withDefaults(
  defineProps<{
    text: string;
    receipt?: ActionReceipt | null;
    label?: string;
    revealReceipt?: boolean;
  }>(),
  { receipt: null, label: "方才发生的事" },
);
const body = computed(() => props.receipt?.scene?.body || props.text);
/** One or two sentences stay in sight; the rest waits behind a deliberate click. */
const reading = computed(() => readingLead(body.value));
const response = ref<HTMLElement>();
watch(
  () => props.receipt,
  async (value, old) => {
    if (!value || value === old) return;
    const sameScene = value.scene && value.scene.from === value.scene.to;
    if (!props.revealReceipt && !sameScene && !value.combatGrowth) return;
    await nextTick();
    response.value?.scrollIntoView({
      block: props.revealReceipt ? "center" : "nearest",
      behavior: props.revealReceipt || window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  },
  { immediate: props.revealReceipt },
);
</script>
<template>
  <section
    v-if="
      text ||
      receipt?.combatGrowth ||
      receipt?.scene?.body ||
      receipt?.scene?.unlocks.length ||
      receipt?.changes.length
    "
    ref="response"
    :key="receipt?.scene?.body || text"
    class="scene-response"
    :data-tone="receipt?.tone"
    role="status"
    aria-live="polite"
  >
    <span class="eyebrow">{{ receipt?.title || label }}</span>
    <CombatGrowth v-if="receipt?.combatGrowth" :sample="receipt.combatGrowth" />
    <p class="response-lead">{{ reading.lead }}</p>
    <details v-if="reading.rest" class="response-rest">
      <summary>细看经过</summary>
      <p>{{ reading.rest }}</p>
    </details>
    <p v-if="receipt?.person" class="reply-person">
      {{ receipt.person.name }}：“{{ receipt.person.response }}”
    </p>
    <ul
      v-if="(receipt?.scene?.unlocks || receipt?.unlocks)?.length"
      class="discovery-chips"
    >
      <li
        v-for="item in receipt?.scene?.unlocks || receipt?.unlocks"
        :key="item"
      >
        {{ item }}
      </li>
    </ul>
    <p v-for="line in receipt?.payoff || []" :key="line" class="route-payoff">
      {{ line }}
    </p>
    <div v-if="receipt?.changes.length" class="scene-deltas">
      <span v-for="c in receipt.changes" :key="c.label"
        ><ItemArt
          v-if="rewardArt[c.label]"
          :id="rewardArt[c.label]!"
          :size="32"
        />{{ c.label }} {{ c.after > c.before ? "+" : "−"
        }}{{ c.label === "灵石" ? formatStones(Math.abs(c.after - c.before)) : Math.abs(c.after - c.before) }}</span
      >
    </div>
  </section>
</template>
<style>
.scene-response {
  margin-top: 20px;
  padding: 16px;
  border-left: 2px solid #d5bd7e;
  background: #0c1d18b8;
  scroll-margin: 70px 0 20px;
  animation: response-reveal 0.35s ease-out;
  color: #f0ebd5;
}
.scene-response .eyebrow {
  color: #d7c48d;
}
.scene-response p {
  font-size: 15px;
  line-height: 1.85;
  margin: 10px 0 0;
}
.scene-response[data-tone="warning"] {
  border-color: #e9a18a;
}
/* The outcome reads as a beat, not a paragraph: each line arrives in turn. */
.scene-response > * {
  animation: response-line 0.3s ease-out both;
}
.scene-response > *:nth-child(2) {
  animation-delay: 0.05s;
}
.scene-response > *:nth-child(3) {
  animation-delay: 0.1s;
}
.scene-response > *:nth-child(4) {
  animation-delay: 0.15s;
}
.scene-response > *:nth-child(n + 5) {
  animation-delay: 0.2s;
}
.response-rest summary {
  padding: 4px 0;
  color: #cdbd8d;
  font-size: 13px;
  letter-spacing: 1px;
  cursor: pointer;
}
.response-rest p {
  margin-top: 6px;
  color: #e2dac3;
}
.discovery-chips {
  list-style: none;
  padding: 0;
  margin: 14px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.discovery-chips li {
  padding: 7px 10px;
  border: 1px solid #d4c58e66;
  background: #bfa35814;
  border-radius: 6px;
  font-size: 13px;
  line-height: 1.6;
}
.scene-deltas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
  color: #bfe0c6;
  font-size: 13px;
}
@keyframes response-reveal {
  from {
    opacity: 0.3;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes response-line {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .scene-response,
  .scene-response * {
    animation: none;
  }
}
</style>
