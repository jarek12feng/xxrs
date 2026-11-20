<script setup lang="ts">
import type { foundationSetback } from './setback-feedback';
defineProps<{feedback:NonNullable<ReturnType<typeof foundationSetback>>}>();
</script>
<template><aside class="setback-feedback" aria-label="退回后的接应"><strong>{{feedback.title}}</strong><p v-if="feedback.rescueLine">{{feedback.scene}}</p><p v-else>{{feedback.speaker}}：“{{feedback.speech}}”</p><p>{{feedback.recovery}}</p><small>{{feedback.kept}}</small></aside></template>
<style scoped>.setback-feedback{padding:12px 14px;margin:12px 0;background:#233b35;border-left:3px solid #c1aa78;color:#f2e5cd}.setback-feedback p{line-height:1.7;margin:8px 0}.setback-feedback small{line-height:1.6}</style>
