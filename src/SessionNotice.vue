<script setup lang="ts">
defineProps<{ message: string }>();
defineEmits<{ dismiss: [] }>();
</script>

<template>
  <div class="notice">
    <span role="alert"><span :key="message" class="notice-message">{{ message }}</span></span>
    <button type="button" aria-label="收起提示" @click="$emit('dismiss')">收起</button>
  </div>
</template>
