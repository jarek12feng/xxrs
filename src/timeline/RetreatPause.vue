<script setup lang="ts">
import { computed } from "vue";
import type { State, Intent } from "../world";
import { formatLifeMonths } from "../progression";
import TidePause from "../tide-survey/TidePause.vue";
import { tidePause } from "../tide-survey/retreat";
import { retreatPause } from "./retreat-pauses";

const props = defineProps<{
  game: State;
  months: number;
  busy?: boolean;
  shore?: boolean;
  blocked?: boolean;
}>();
defineEmits<{ act: [intent: Intent]; shore: [] }>();
const pause = computed(() =>
  props.blocked ? undefined : retreatPause(props.game, props.months),
);
const sameMonth = computed(() => {
  if (!props.shore || !pause.value) return;
  const tide = tidePause(props.game, props.months);
  if (tide?.kind === "wait" && tide.months === pause.value.months)
    return pause.value.source;
});
</script>

<template>
  <TidePause
    v-if="shore"
    :game="game"
    :planned="months"
    :busy="!!busy"
    :also="sameMonth"
    @act="$emit('act', $event)"
    @shore="$emit('shore')"
  />
  <button
    v-if="pause && !sameMonth"
    type="button"
    class="pause"
    :disabled="busy"
    @click="
      $emit('act', {
        type: 'advance',
        activity: 'cultivate',
        months: pause.months,
      })
    "
  >
    等{{ pause.source }}的近讯 · 清修 {{ formatLifeMonths(pause.months) }}
    <small
      >{{
        pause.gain
          ? (game.realm === 3 ? "婴元 +" : "修为 +") + pause.gain
          : "积累未满一点"
      }}
      · 提前 {{ formatLifeMonths(months - pause.months) }} 收功</small
    >
  </button>
</template>

<style scoped>
.pause {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-block: 6px;
  text-align: left;
}
small {
  font-size: 13px;
}
</style>
