<script setup lang="ts">
import type { explorationClosure } from './closure';
defineProps<{closure:NonNullable<ReturnType<typeof explorationClosure>>}>();
</script>
<template>
 <section class="exploration-closure" aria-label="寻访留下的结果">
  <strong>{{closure.title}}</strong>
  <p>{{closure.kept}}</p><p>{{closure.next}}</p>
 </section>
</template>
<style scoped>
.exploration-closure{border-left:3px solid #9b8356;padding:10px 14px;background:#a59c7416;margin:12px 0}.exploration-closure strong{color:var(--ink,#293d32)}.exploration-closure p{line-height:1.7;margin:6px 0}
</style>
