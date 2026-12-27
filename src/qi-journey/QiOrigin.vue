<script setup lang="ts">
import { computed } from "vue";
import type { State, Intent } from "../core";
import { motiveText } from "./narrative";
import { qiError } from "./rules";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const motive = computed(
  () => props.game.qiJourney.narrative?.motive ?? "unspoken",
);
</script>
<template>
  <section aria-label="药乡来物与入道心意">
    <p>
      旧药囊的缝边还夹着晒药的草屑。阿禾把「禾」字的一撇绣得太斜，指腹一碰就能认出来。引荐纸压在囊底，折缝里还看得清温蘅的朱印。
    </p>
    <template v-if="motive === 'unspoken'"
      ><p>这一趟，你想求什么？</p>
      <div class="origin-choices">
        <button
          v-for="(label, key) in motiveText"
          v-show="key !== 'peak' || game.social.gender === 'male'"
          :key="key"
          :disabled="busy || !!qiError(game, `origin:${key}`)"
          @click="emit('act', { type: 'qiJourney', action: `origin:${key}` })"
        >
          {{ label }}
        </button>
      </div>
      <small
        >只记下此刻的心意，不影响功法或突破把握；也可以先去救人。</small
      ></template
    >
    <p v-else-if="motive !== 'quiet'">启程时记下的一句「{{ motiveText[motive] }}」。</p>
  </section>
</template>
<style scoped>
p {
  line-height: 1.7;
}
.origin-choices {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.origin-choices button {
  padding: 10px 14px;
  border: 1px solid #b8a373;
  background: #264338;
  color: #f4ead4;
  cursor: pointer;
}
.origin-choices button:focus-visible {
  outline: 2px solid #f4d395;
}
</style>
