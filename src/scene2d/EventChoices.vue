<script setup lang="ts">
import type { Option } from '../chapter';
import WoodenArrow from '../presentation/WoodenArrow.vue';
const props = defineProps<{ options: readonly Option[]; busy: boolean }>();
const emit = defineEmits<{ choose: [id: string] }>();
function choose(option: Option) {
  if (!props.busy && !option.disabled) emit('choose', option.id);
}
</script>
<template>
  <button v-for="option in options" :key="option.id" class="choice" :disabled="busy || !!option.disabled" @click="choose(option)">
    <span class="choice-copy">
      <strong>{{ option.label }}</strong>
      <small v-if="option.hint">{{ option.hint }}</small>
      <small v-if="option.disabled && option.disabled !== option.hint" class="choice-reason">暂不能选：{{ option.disabled }}</small>
    </span>
    <WoodenArrow />
  </button>
</template>
<style scoped>
.choice-copy{min-width:0;flex:1;line-height:1.6;word-break:normal}.choice-copy strong{font-weight:600}.choice-reason{color:#efc69a!important}.choice :deep(svg){flex-shrink:0}.choice{white-space:normal}
</style>
