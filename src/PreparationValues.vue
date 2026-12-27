<script setup lang="ts">
import { computed } from "vue";
import type { State } from "./core";
import { preparationValues } from "./cultivation-feedback";
const props = defineProps<{ game: State; maximum: number }>();
const choices = computed(() => preparationValues(props.game, true));
</script>
<template>
  <details class="preparation-values">
    <summary>再作准备，可增几分把握？</summary>
    <ul>
      <li v-for="choice in choices" :key="choice.key">
        <template v-if="choice.key === 'pill'">
          <strong>筑基丹 · {{ game.pills ? "已计入当前把握" : "已计入服丹后的预估" }}</strong>
          <small>{{ choice.cost }}<template v-if="!game.pills && choice.unavailable">。{{ choice.unavailable }}</template></small>
        </template>
        <template v-else>
          <strong>{{ choice.title }} · {{ choice.gain > 0 ? "+" + choice.gain + " 个百分点" : "把握不变" }}</strong>
          <small>{{ choice.cost }}。{{ choice.unavailable }}</small>
        </template>
      </li>
    </ul>
    <p>
      各项单独对照，均按服用一枚筑基丹估算，增幅不能直接相加。本次上限 {{ maximum }}%。
      养伤与固本也影响交锋。期间若遇要事或约期，会先停下等你回应。
    </p>
  </details>
</template>
<style scoped>
.preparation-values {
  margin: 12px 0;
}
li {
  margin: 10px 0;
}
small {
  display: block;
}
p,
small {
  line-height: 1.7;
}
</style>
