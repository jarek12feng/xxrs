<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import type { Move } from "../combat";
import type { practicePair } from "./practice-pair";

const props = defineProps<{ game: State; pair: NonNullable<ReturnType<typeof practicePair>>; busy: boolean }>();
const emit = defineEmits<{ pose: [move: Move]; disperse: [gone: boolean]; close: [] }>();
const step = ref<"ready" | "held" | "follow" | "ordinary">("ready");
const result = computed(() => step.value === "follow" || step.value === "ordinary" ? props.pair[step.value] : undefined);
watch(result, value => emit("disperse", value?.battle.enemy === 0));
function perform(next: "held" | "follow" | "ordinary", move: Move) {
  if (props.busy) return;
  step.value = next;
  emit("pose", move);
}
</script>
<template>
  <section class="pair" aria-label="药坪连招">
    <p v-if="step === 'ready'">季衡将篓绳系在木轮上。阵影忽地贴近车尾，伸手扯绳。</p>
    <template v-else>
      <p>首合挡住来势，药篓稳住了。伤敌 {{ pair.first.damage }} · 承伤 {{ pair.first.incoming }}<template v-if="pair.first.healing"> · 回气 {{ pair.first.healing }}</template></p>
      <p v-if="!result">{{ pair.counter.tell }}</p>
      <div v-else aria-live="polite">
        <strong>{{ step === 'follow' ? pair.art.name : '破绽反击' }} · 伤敌 {{ result.damage }} · 承伤 {{ result.incoming }}</strong>
        <p>{{ step === 'follow' ? pair.counter.note : '你趁他露空，反手还了一招。' }}{{ result.battle.enemy ? '阵影还余 ' + result.battle.enemy + ' 气势。' : '阵影散了。' }}</p>
      </div>
    </template>
    <small v-if="game.journey.main === 'spring'">药坪借草演练。实战守势回气、催动灵藤各耗一株。</small>
    <button v-if="step === 'ready'" :disabled="busy" @click="perform('held', 'guard')">守住车尾</button>
    <template v-else>
      <button v-if="step !== 'follow'" :disabled="busy" @click="perform('follow', pair.art.move)">{{ result ? '换招再试' : '借势' }} · {{ pair.art.name }}</button>
      <button v-if="step !== 'ordinary'" :disabled="busy" @click="perform('ordinary', 'strike')">{{ result ? '换招再试' : '接招' }} · 破绽反击</button>
      <button v-if="result" @click="step = 'ready'">重练两合</button>
    </template>
    <button @click="emit('close')">回到单招</button>
  </section>
</template>
<style scoped>
.pair { display:grid; gap:8px; }
.pair strong { color:#f9d893; }
.pair p { margin:0; line-height:1.55; }
</style>
