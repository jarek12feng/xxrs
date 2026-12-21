<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import type { Option } from "../chapter";
import WoodenArrow from "../presentation/WoodenArrow.vue";
const props = defineProps<{ options: readonly Option[]; busy: boolean }>();
const emit = defineEmits<{ choose: [id: string] }>();
const asking = ref("");
const cancel = ref<HTMLButtonElement>();
const buttons = ref<HTMLButtonElement[]>([]);
const decision = computed(() =>
  props.options.find((o) => o.confirm && o.id === asking.value),
);
function reconsider() {
  const id = asking.value;
  asking.value = "";
  nextTick(() => buttons.value.find(button => button.dataset.option === id)?.focus());
}
function choose(option: Option) {
  if (props.busy || option.disabled) return;
  if (option.confirm && option.id !== asking.value) {
    asking.value = option.id;
    nextTick(() => cancel.value?.focus());
    return;
  }
  asking.value = "";
  emit("choose", option.id);
}
</script>
<template>
  <template v-if="decision">
    <button ref="cancel" class="choice" :disabled="busy" @click="reconsider" @keydown.esc.stop.prevent="reconsider">
      回去再想想
    </button>
    <button
      class="choice"
      :disabled="busy || !!decision.disabled"
      @click="$event.detail < 2 && choose(decision)"
      @keydown.esc.stop.prevent="reconsider"
    >
      <span class="choice-copy"
        ><strong>{{ decision.confirm }}</strong
        ><small>{{ decision.hint }}</small></span
      >
    </button>
  </template>
  <button
    v-for="option in options"
    v-else
    ref="buttons"
    :data-option="option.id"
    :key="option.id"
    class="choice"
    :disabled="busy || !!option.disabled"
    @click="choose(option)"
  >
    <span class="choice-copy">
      <strong>{{ option.label }}</strong>
      <small v-if="option.hint">{{ option.hint }}</small>
      <small
        v-if="option.disabled && option.disabled !== option.hint"
        class="choice-reason"
        >暂不能选：{{ option.disabled }}</small
      >
    </span>
    <WoodenArrow v-if="!option.disabled" />
  </button>
</template>
<style scoped>
.choice-copy {
  min-width: 0;
  flex: 1;
  line-height: 1.6;
  word-break: normal;
}
.choice-copy strong {
  font-weight: 600;
}
.choice-reason {
  color: #efc69a !important;
}
.choice :deep(svg) {
  flex-shrink: 0;
}
.choice {
  white-space: normal;
}
</style>
