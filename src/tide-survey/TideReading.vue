<script setup lang="ts">
import { computed, ref, nextTick } from "vue";
import { tideBanks, readingPower, type TideBank } from "./reading";
import { tideQuote } from "./index";
import type { State } from "../world";
const props = defineProps<{ game: State; gift?: "lamp" | "seal"; mirror?: number; month: number; sense: number; threshold: number; months: number; busy: boolean; together: boolean }>();
const emit = defineEmits<{ travel: [side: TideBank] }>();
const banks = computed(() => tideBanks(props.month));
const choice = ref<TideBank>();
const quote = computed(() => tideQuote(props.game, "deep", choice.value ?? "left"));
const panel = ref<HTMLDetailsElement>();
async function reveal() {
  await nextTick();
  if (panel.value?.open) panel.value.scrollIntoView?.({ block:"nearest" });
}
</script>
<template>
  <details ref="panel" class="reading" @toggle="reveal">
    <summary>以金丹照水 · 试辨两岸回流</summary>
    <p>{{ together ? "苏婉宁松开一小段绳，掷下两片叶子。" : "你将丹光压低，照见两片落叶。" }}石梁上刻着「叶出，人入」。</p>
    <div class="banks">
      <button v-for="b in banks" :key="b.bank" :aria-pressed="choice === b.bank" :disabled="busy" @click="choice = b.bank; reveal()">
        <i aria-hidden="true" :class="{ calm:b.calm }"></i>
        {{ b.name }}<small>{{ b.trace }}</small>
      </button>
    </div>
    <small>神识 {{ sense }}，顺流须 {{ threshold - 2 }}，逆流须 {{ threshold }}。顺流 +{{ readingPower }}<template v-if="mirror">，掌镜另加 {{ mirror }}</template><template v-if="gift === 'lamp'">，照虚灯另加 {{ readingPower }}</template>，<template v-if="gift === 'seal'">镇渊印抵消逆流减益</template><template v-else>撞上回流 −{{ readingPower }}</template>。不足会折返，伤势 +1。</small>
    <small>顺流可取养神丹 1 瓶，逆流可多采凝露灵草 24 株。折返无额外收获。</small>
    <small>{{ game.friendJourney?.carried && game.friendJourney.visitedAt != null ? "婉宁测图抵半。" : "" }}<template v-if="choice">照水阵资合计 {{ quote.cost.stones / 100 }} 中品、灵草 {{ quote.cost.herbs }} 株。{{ quote.gain ? "走通丹元 +"+quote.gain+"。" : "" }}{{ quote.error }}</template><template v-else>选岸后查看照水阵资。</template></small>
    <button :disabled="!choice || busy || !!quote.error" @click="choice && emit('travel',choice)">
      <template v-if="choice">{{ together ? "与苏婉宁" : "" }}沿{{ choice === "left" ? "左岸" : "右岸" }}入深廊</template>
      <template v-else>择岸入深廊</template> · {{ months }}月
    </button>
  </details>
</template>
<style scoped>
.reading { scroll-margin-block:5px; }
.reading summary { cursor:pointer; color:#f2d090 }
.reading p { margin:4px 0; line-height:1.3 }
.banks { display:grid; grid-template-columns:1fr 1fr; gap:6px }
.banks button { overflow:hidden; background:linear-gradient(#183830,#245256); color:#f2e2c3; border:1px solid #839787; padding:6px 3px }
.banks button[aria-pressed=true] { outline:2px solid #e5c07a; outline-offset:-3px }
.reading small { display:block; margin:4px 0; line-height:1.45; color:#d8e5cf }
.banks i { display:block; margin:3px auto 9px; width:16px; height:8px; border-radius:90% 0; background:#c3be79; box-shadow:0 3px 0 #98d9dd77; animation:eddy 3.4s ease-in-out infinite }
.banks .calm { animation-name:drift }
@keyframes drift { from {transform:translateX(-32px)} to {transform:translateX(32px)} }
@keyframes eddy { 40% {transform:translateX(18px) rotate(60deg)} 78% {transform:translateX(-18px) rotate(310deg)} to {transform:rotate(360deg)} }
@media(prefers-reduced-motion:reduce){.banks i {animation:none}}
</style>
