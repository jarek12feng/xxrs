<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { letterConsequence } from "./letter-practice";
import { growthQuote, routeOrderStones } from "./growth";
import { challenges } from "./content";
import { journeyActionError } from "./progression";
import type { JourneyAction } from "./state";
import type { originEncounter } from "./origin-encounter";

const props = defineProps<{
  game: State;
  encounter: NonNullable<ReturnType<typeof originEncounter>>;
  busy: boolean;
}>();
const emit = defineEmits<{ act: [action: JourneyAction] }>();
const options = computed(() => {
  const { route, offers } = props.encounter;
  return offers.map(offer => {
    const action = { kind: "routePrepare", route, method: offer.method } as const;
    const quote = growthQuote(props.game, action);
    const careful = offer.choice === "careful";
    const consequence = route === "estate"
      ? (careful ? "保全根床" : "当季减产") + "，回访订单 " + routeOrderStones(route, offer.choice) + " 灵石"
      : careful ? "修复支点，往后外缘入场免补给" : "单向裂隙，每次入场另需灵石 " + challenges.frontier.cost;
    const time = quote.months ? quote.months + " 月" : "当月";
    const fee = quote.stones ? "灵石 " + quote.stones : "不耗丹草灵石";
    return { action, label: offer.label, time, fee, consequence, follow: letterConsequence(props.game, route, offer.choice), error: journeyActionError(props.game, action) };
  });
});
</script>

<template>
  <details class="old-road" :key="encounter.speaker">
    <summary>{{ encounter.mark }} · {{ encounter.speaker }}</summary>
    <p>{{ encounter.observation }}</p>
    <p><strong>{{ encounter.speaker }}</strong>　“{{ encounter.speech }}”</p>
    <small>选定即备好行装、定下走法。也可收起，照常整备。</small>
    <button v-for="option in options" :key="option.action.method" type="button"
      :disabled="busy || !!option.error" @click="emit('act', option.action)">
      {{ option.label }} · {{ option.time }} · {{ option.fee }}
      <small>{{ option.consequence }}</small>
      <small v-if="option.follow">{{ option.follow }}</small>
      <small v-if="option.error" class="action-risk">{{ option.error }}</small>
    </button>
  </details>
</template>

<style scoped>
.old-road { margin-block: 6px; border-left: 2px solid #bd985a; padding-inline: 10px; }
.old-road summary { cursor: pointer; color: #f3daa0; line-height: 1.8; }
.old-road p { margin: 5px 0; line-height: 1.55; }
.old-road button { display: block; width: 100%; margin-top: 6px; text-align: left; white-space: normal; }
.old-road small { display: block; line-height: 1.5; }
</style>
