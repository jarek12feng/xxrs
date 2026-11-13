<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { snowPreparationPlan } from "./snow-planning";
const props = defineProps<{ game: State }>();
const plan = computed(() => snowPreparationPlan(props.game));
</script>
<template>
  <section class="snow-plan" aria-label="雪线行前比较">
    <h4>先定准备办法，再筹物资</h4>
    <p>
      以下报价按当前行装估算，到雪线后在“随身行囊”选一种实施；未计往返路程，此处不扣物资。
    </p>
    <p v-for="line in plan.learned" :key="line">{{ line }}</p>
    <details>
      <summary>比较四种护寒办法 · 任选一种</summary>
      <article v-for="item in plan.methods" :key="item.method">
        <strong>{{ item.name }} · {{ item.quote.months }}月</strong>
        <p>
          灵石{{ item.quote.stones }}、灵草{{ item.quote.herbs }}、护脉丹{{
            item.quote.ward
          }}。{{ item.use }}
        </p>
        <small>{{ item.quote.error || "当前行装可用，抵达后可选。" }}</small>
      </article>
    </details>
    <p>
      准备完成不等于取材成功。还须选择进山路线、亲自应对霜角鹿；败退保留整备与路线，可养伤补给后再来。
    </p>
  </section>
</template>
<style scoped>
.snow-plan {
  margin: 12px 0;
  padding: 12px;
  border-left: 2px solid #bca86e;
  color: #eee4c9;
  background: #38534544;
}
h4 {
  margin: 0;
}
p {
  line-height: 1.65;
  margin: 8px 0;
}
summary {
  cursor: pointer;
  padding: 10px 0;
}
article {
  padding: 10px 0;
  border-top: 1px solid #d6ca9d44;
}
small {
  color: #e0c696;
}
summary:focus-visible {
  outline: 2px solid #ffe5a2;
}
</style>
