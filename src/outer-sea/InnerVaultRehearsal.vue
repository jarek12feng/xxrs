<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import type { State } from "../core";
import { innerVaultRehearsal } from "./retreat-rehearsal";
import { seaQuote } from "./rules";

const props = defineProps<{ game: State }>();
const open = ref(false);
const choice = ref<"guard" | "strike" | "withdraw">();
const feedback = ref<HTMLElement>();
const returnMonths = computed(() => seaQuote(props.game, { kind: "return" }).months);
const rehearsal = computed(() => open.value ? innerVaultRehearsal(props.game) : null);
const chosenMove = computed(() => rehearsal.value?.choices.find(row => row.move === choice.value));

function toggle(event: Event) {
  open.value = (event.currentTarget as HTMLDetailsElement).open;
  choice.value = undefined;
}
async function tryChoice(next: "guard" | "strike" | "withdraw") {
  choice.value = next;
  await nextTick();
  feedback.value?.scrollIntoView?.({ block: "nearest" });
}
</script>

<template>
  <p class="inner-vault-warning">
    气势归零即陨落，同合破阵也一样。现在离开需 {{ returnMonths }} 月，战中出招前可撤，行装仍在。
  </p>
  <details class="inner-vault-rehearsal" @toggle="toggle">
    <summary>在断桥外演练一合</summary>
    <template v-if="rehearsal">
      <p>{{ rehearsal.tell }} 演练设定：你只剩 {{ rehearsal.vigor }} 气势。哪一步还能保住退路？</p>
      <div class="rehearsal-choices">
        <button v-for="row in rehearsal.choices" :key="row.move" type="button" :aria-pressed="choice === row.move" @click="tryChoice(row.move)">
          演练{{ row.label }} <small>承伤 {{ row.incoming }}</small>
        </button>
        <button type="button" :aria-pressed="choice === 'withdraw'" @click="tryChoice('withdraw')">演练撤回古渡</button>
      </div>
      <div ref="feedback" aria-live="polite">
        <p v-if="choice === 'withdraw'">
          你趁蛟尾还未落下沿石道撤回。战中撤回{{ rehearsal.retreatMonths ? `耗时 ${rehearsal.retreatMonths} 月` : "不耗年月" }}、不加伤，外府通路和剩余物资保留。已用路程和物资照算。{{ rehearsal.reentry }}
        </p>
        <p v-else-if="chosenMove?.risk">{{ chosenMove.risk }}。这一招一旦出手，便来不及撤。可重选，试着在蛟尾落下来前退回。</p>
        <p v-else-if="chosenMove">
          这招过后还剩 {{ chosenMove.remaining }} 气势。留得住气势，下一合还能依来势决定出招或撤回。
        </p>
      </div>
      <small>只演练一合，年月、物资和气势照旧。</small>
    </template>
  </details>
</template>

<style scoped>
.inner-vault-warning { color: #ffceac; }
.inner-vault-rehearsal summary { cursor: pointer; }
.rehearsal-choices { display: flex; flex-wrap: wrap; gap: 6px; }
.rehearsal-choices button { flex: 1 1 120px; }
.rehearsal-choices button[aria-pressed="true"] { border-color: #f2cb8e; background: #3a5545; }
.rehearsal-choices small { display: block; }
</style>
