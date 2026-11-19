<script setup lang="ts">
import type { practiceComparison } from "./practice-comparison";
defineProps<{ comparison: ReturnType<typeof practiceComparison> }>();
</script>
<template>
  <div v-if="comparison.basic && comparison.actual" role="status">
    <p>
      当前行装：伤敌 {{ comparison.basic.damage }} →
      {{ comparison.actual.damage }} · 承伤 {{ comparison.basic.incoming }} →
      {{ comparison.actual.incoming }}。{{
        comparison.actual.healing
          ? `恢复 ${comparison.actual.healing} 气势。`
          : ""
      }}{{ comparison.actual.note }}
    </p>
    <p v-if="comparison.withoutSword">同一招反击，卸剑伤敌 {{ comparison.withoutSword.damage }}，佩剑伤敌 {{ comparison.actual.damage }}。</p>
    <p v-if="comparison.needsHerb">当前没有灵草，长春诀的守势回气无法触发。</p>
    <details v-if="comparison.supplied">
      <summary>模拟携带 1 份灵草（不实际获得或消耗）</summary>
      <p>
        同一招式：伤敌 {{ comparison.supplied.damage }} · 承伤
        {{ comparison.supplied.incoming }} · 恢复
        {{ comparison.supplied.healing }} 气势。{{
          comparison.supplied.note
        }}正式交锋按实际持草数结算。
      </p>
    </details>
  </div>
</template>
