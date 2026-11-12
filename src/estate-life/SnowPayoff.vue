<script setup lang="ts">
import type { Intent } from "../world";
import type { snowPayoffView } from "./snow-payoff";
defineProps<{ payoff: ReturnType<typeof snowPayoffView>; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
</script>
<template>
  <aside class="snow-reward" aria-label="雪线所得与用途">
    <strong>{{ payoff.milestone.title }}</strong>
    <p>{{ payoff.milestone.text }}</p>
    <p v-if="payoff.packing && !payoff.processed">
      已学分层封药：自行处理寒髓晶时辅草少
      {{ payoff.packingSaving }} 份；请人处理与借丹房的费用不变。
    </p>
    <article v-for="item in payoff.processing" :key="item.action.method">
      <button
        :disabled="busy || !!item.error"
        @click="emit('act', { type: 'foundationJourney', action: item.action })"
      >
        {{
          item.action.method === "self"
            ? "自行处理寒髓晶"
            : item.action.method === "service"
              ? "请当地修士处理寒髓晶"
              : "借师门丹房处理寒髓晶"
        }}
        · {{ item.quote.months }}月<template v-if="item.quote.herbs"
          > · 灵草{{ item.quote.herbs }}</template
        ><template v-if="item.quote.stones"
          > · 灵石{{ item.quote.stones }}</template
        ><template v-if="item.quote.contribution"
          > · 贡献{{ item.quote.contribution }}</template
        >
      </button>
      <small v-if="item.error">{{ item.error }}</small>
    </article>
  </aside>
</template>
<style scoped>
.snow-reward {
  margin: 14px 0;
  padding: 12px;
  border-left: 2px solid #c2b579;
  background: #4e684633;
  color: #eee4c9;
}
p {
  line-height: 1.65;
  margin: 8px 0;
}
article {
  margin-top: 10px;
}
button {
  min-height: 42px;
  padding: 9px 12px;
  background: #294a40;
  color: #ffedbb;
  border: 1px solid #ad9e74;
  text-align: left;
  cursor: pointer;
}
button:disabled {
  opacity: 0.5;
  cursor: default;
}
button:focus-visible {
  outline: 2px solid #ffe5a2;
  outline-offset: 3px;
}
small {
  display: block;
  line-height: 1.6;
  color: #edba9c;
}
</style>
