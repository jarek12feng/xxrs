<script setup lang="ts">
import { computed } from "vue";
import type { Intent, State } from "../world";
import { formatLifeMonths } from "../progression";
import { retreatShortcut } from "./retreat-shortcut";

const props = defineProps<{ game: State; regular: number; busy: boolean; longLimit?: number }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const extra = computed(() => retreatShortcut(props.game, props.regular, props.longLimit));
</script>

<template>
  <button
    v-if="extra"
    :disabled="busy"
    @click="emit('act', { type: 'advance', activity: 'cultivate', months: extra.batchMonths })"
  >
    {{ extra.label }} {{ formatLifeMonths(extra.batchMonths) }} · {{ game.realm === 3 ? "婴元" : "修为" }}
    {{ extra.current }} → {{ extra.current + extra.batchGain }}
  </button>
</template>
