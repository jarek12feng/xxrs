<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../core";
import { expeditionResolution } from "./resolution";
const props = defineProps<{ game: State; compact?: boolean }>();
const ending = computed(() => expeditionResolution(props.game));
</script>
<template>
  <section
    v-if="ending"
    class="expedition-resolution"
    :class="{ 'compact-resolution': compact }"
    aria-label="名单真相与同行回应"
  >
    <template v-if="compact">
      <h3>转运册已取出</h3>
      <p>{{ ending.growth }}</p>
      <slot />
      <details>
        <summary>查阅转运册与名单真相</summary>
        <p>{{ ending.discovery }}</p>
        <p>{{ ending.evidence }}</p>
        <blockquote>{{ ending.response }}</blockquote>
        <p>{{ ending.route }}</p>
      </details>
    </template>
    <template v-else>
      <span class="eyebrow">筑基之后 · 旧路新行</span>
      <h3>{{ ending.title }}</h3>
      <p>{{ ending.growth }}</p>
      <p>{{ ending.discovery }}</p>
      <p>{{ ending.evidence }}</p>
      <blockquote>{{ ending.response }}</blockquote>
      <p>{{ ending.route }}</p>
    </template>
    <details>
      <summary>下一条线索 · 雾海交接簿</summary>
      <p>{{ ending.next }}</p>
    </details>
  </section>
</template>
<style scoped>
.expedition-resolution {
  margin: 18px 0;
  padding: 22px;
  border: 1px solid #a99b6f;
  border-radius: 12px;
  background: #f0ebda;
  color: #293f35;
}
.compact-resolution {
  margin: 0 0 12px;
  padding: 12px;
  background: transparent;
  border: 0;
  color: inherit;
}
.compact-resolution h3 { margin: 0; }
.compact-resolution p { margin: 6px 0; line-height: 1.55; }
.compact-resolution details { margin-top: 8px; }
.compact-resolution blockquote { background: transparent; }
h3,
p,
blockquote,
summary {
  color: inherit;
}
p {
  line-height: 1.9;
}
blockquote {
  margin: 18px 0;
  padding: 12px 18px;
  border-left: 3px solid #9a8150;
  background: #e4ddc6;
}
summary {
  cursor: pointer;
}
</style>
