<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import type { Move } from "../combat";
import { practiceLooseCart, type practicePair } from "./practice-pair";
import { teachingPost } from "../recognition/mentors";

const props = defineProps<{ game: State; pair: NonNullable<ReturnType<typeof practicePair>>; busy: boolean; guardStart: boolean }>();
const guide = computed(() => teachingPost(props.game, 'jian').speaker);
const emit = defineEmits<{ pose: [move: Move]; disperse: [gone: boolean]; scatter: [fallen: boolean]; close: [] }>();
const step = ref<"ready" | "held" | "follow" | "ordinary">(props.guardStart ? "held" : "ready");
const scattered = ref(false);
const loose = computed(() => practiceLooseCart(props.game));
const trial = computed(() => scattered.value && loose.value ? loose.value : props.pair);
const result = computed(() => step.value === "follow" || step.value === "ordinary" ? trial.value[step.value] : undefined);
watch(result, value => emit("disperse", value?.battle.enemy === 0));
function start(choice: "guard" | "discern" | "retry") {
  if (props.busy) return;
  scattered.value = choice === "discern";
  emit("scatter", scattered.value);
  step.value = choice === "retry" ? "ready" : "held";
  if (choice !== "retry") emit("pose", choice);
}
function finish(choice: "follow" | "ordinary") {
  if (props.busy) return;
  step.value = choice;
  emit("pose", choice === "follow" ? trial.value.art.move : "strike");
}
</script>
<template>
  <section class="pair" aria-label="药坪连招">
    <template v-if="step === 'ready'">
      <p>{{ guide }}把药篓系在车尾。阵影伸手去夺他的账页，后脚一拧，肩头却已越过车轮。</p>
      <button :disabled="busy" @click="start('guard')">守住车尾</button>
      <button v-if="loose" :disabled="busy" @click="start('discern')">辨影，盯住夺账的手</button>
    </template>
    <template v-else>
      <p>{{ scattered ? "你看清了虚招，篓绳却被他扯脱，半篓药滑落。" : "首合挡住来势，药篓稳住了。" }}
        伤敌 {{ trial.first.damage }} · 承伤 {{ trial.first.incoming }}<template v-if="trial.first.healing"> · 回气 {{ trial.first.healing }}</template></p>
      <p v-if="!result">{{ scattered ? "阵影又向" + guide + "探手，目光落在账页的朱印上。那只手已伸过书脊。" : trial.counter.tell }}</p>
      <div v-else role="status">
        <strong>{{ step === 'follow' ? trial.art.name : '破绽反击' }} · 伤敌 {{ result.damage }} · 承伤 {{ result.incoming }}<template v-if="result.healing"> · 回气 {{ result.healing }}</template></strong>
        <p>{{ step === 'follow' ? trial.counter.note : '你趁他露空，反手还了一招。' }}{{ result.battle.enemy ? '阵影还余 ' + result.battle.enemy + ' 气势。' : '阵影散了。' }}</p>
      </div>
      <small v-if="game.journey.main === 'spring'">
        药坪借草演练 · {{ (result ?? trial.first).remainingHerbs }} / {{ trial.first.remainingHerbs + trial.first.herbs }} 株。<template v-if="result">实战照此出手耗草 {{ trial.first.herbs + result.herbs }} 株，行囊现有 {{ game.herbs }} 株。</template>
        <template v-else>{{ scattered ? "护页反推可借草回气。" : "守势已借草回气。再花一株能缚住他的脚踝，伤敌但不回气。" }}</template>
      </small>
      <button v-if="step !== 'follow'" :disabled="busy" @click="finish('follow')">{{ result ? '换招再试' : '借势' }} · {{ trial.art.name }}</button>
      <button v-if="step !== 'ordinary'" :disabled="busy" @click="finish('ordinary')">{{ result ? '换招再试' : '接招' }} · 破绽反击</button>
      <button :disabled="busy" @click="start('retry')">重练两合</button>
    </template>
    <button @click="emit('close')">回到单招</button>
  </section>
</template>
<style scoped>
.pair { display:grid; gap:8px; grid-template-columns: repeat(2, minmax(0,1fr)); }
.pair > :not(button), .pair > button:only-of-type, .pair > button:nth-of-type(3):last-child { grid-column: 1 / -1; }
.pair strong { color:#f9d893; }
.pair p { margin:0; line-height:1.55; }
.pair small { line-height:1.6; }
</style>
