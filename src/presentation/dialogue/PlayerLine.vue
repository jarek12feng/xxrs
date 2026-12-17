<script setup lang="ts">
defineProps<{ name: string; line?: string }>();
</script>

<template>
  <div v-if="line" class="player-line">
    <strong>{{ name }}</strong
    >{{ line }}
  </div>
</template>

<style scoped>
.player-line {
  margin-block: 0.4em;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.player-line strong {
  margin-inline-end: 0.7em;
  color: #a7e4d3;
}
</style>
