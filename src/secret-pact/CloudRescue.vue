<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import { goldenQuote, type GoldenAction } from "../golden-core/rules";
import { cloudAid, type CloudHelp } from "./cloud-rescue";

const props = defineProps<{ game: State; busy: boolean; sign: string }>();
const emit = defineEmits<{ cross: [action: GoldenAction]; leave: [] }>();
const move = ref<CloudHelp>();
watch(
  () => props.game,
  () => {
    move.value = undefined;
  },
);
const plan = computed(() => {
  const rescue = move.value;
  if (!rescue) return;
  const aid = cloudAid(props.game, rescue);
  if (!aid) return;
  const action: GoldenAction = {
    kind: aid.steps ? "farShoreBySteps" : "farShore",
    rescue,
  };
  return { ...aid, action, quote: goldenQuote(props.game, action) };
});
</script>

<template>
  <div class="cloud-aid">
    <template v-if="!plan">
      <p>一箱伤药被风卷离了石阶。{{ sign }}</p>
      <button :disabled="busy" @click="move = 'case'">丹元托住箱底</button>
      <button :disabled="busy" @click="move = 'wind'">压住崖缝横风</button>
      <button :disabled="busy" @click="emit('leave')">
        让他先走，另寻山路
      </button>
    </template>
    <template v-else>
      <p role="status">{{ plan.response }}</p>
      <button
        :disabled="busy || !!plan.quote.error"
        @click="emit('cross', plan.action)"
      >
        {{ plan.steps ? "沿阶送药，记下归山近道" : "护住药箱，飞越云壁" }} ·
        {{ plan.quote.months }} 月
        <small v-if="plan.quote.error">{{ plan.quote.error }}</small>
        <small v-else-if="plan.supplies"
          >贺崇指了指腰包。「还有两包回春散，过了山口给你。」</small
        >
      </button>
    </template>
  </div>
</template>

<style scoped>
.cloud-aid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.cloud-aid p {
  flex-basis: 100%;
  margin: 0;
}
.cloud-aid button {
  flex: 1 1 130px;
  margin: 0;
}
.cloud-aid small {
  display: block;
  font-weight: normal;
}
</style>
