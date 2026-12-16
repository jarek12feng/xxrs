<script setup lang="ts">
import { computed, ref } from "vue";
import type { State } from "../world";
import type { EstateAction } from "../estate-life/rules";
import { estateQuote } from "../estate-life/rules";
import { formatLifeMonths } from "../progression";
import { estateGeneration } from "../world-revisits/seasons";
import { lastEstateSpring } from "./estate-shift";

const props = defineProps<{game: State; busy: boolean}>();
const emit = defineEmits<{ take: [action: EstateAction]; bench: [] }>();
const life = computed(() => props.game.estateLife);
const hands = computed(() => estateGeneration(props.game));
const spring = computed(() => lastEstateSpring(props.game));
const pick = ref<"medicine"|"escort">();
const work = computed(() => life.value.work);
const canStudy = computed(() => !work.value && !life.value.packing && (life.value.completed.medicine || life.value.completed.escort));
const study = computed(() => estateQuote(props.game, "learn"));
const offer = computed(() => pick.value && estateQuote(props.game, pick.value));
const lay = computed(() => estateQuote(props.game, "separate"));
const payments = computed(() => (["herbs", "stones"] as const).map(action => ({
  action, quote: estateQuote(props.game, action),
})).filter(payment => !payment.quote.error));
const worker = computed(() => hands.value?.stage === "successors" ? "许家药工" : "许芦");
const mark = computed(() => {
  if (spring.value) return "分药簿 · 距你上回赴约 " + formatLifeMonths(spring.value.elapsed);
  return hands.value ? "分水签 · 筑基已过 " + formatLifeMonths(hands.value.months) : "分水签 · 轮值";
});
</script>

<template>
  <section class="estate-shift" aria-label="分圃轮值">
    <strong>{{ mark }}</strong>
    <template v-if="work">
      <p v-if="work.kind === 'medicine'">湿气 {{ work.progress }} / 4 · 余热 {{ work.strain }} / 4</p>
      <p v-else>已送 {{ work.progress }} 篓 · 篓架损耗 {{ work.strain }} / 4</p>
      <template v-if="work.kind === 'medicine' && work.progress">
        <button :disabled="busy || !!lay.error" @click="emit('take','separate')">
          {{ life.packing ? '给徒弟示范分层 · 不耗草' : '垫干草隔湿 · 灵草 1 株' }}
        </button>
        <small v-if="lay.error">{{ lay.error }}</small>
      </template>
      <template v-if="payments.length">
        <button v-for="{action,quote} in payments" :key="action" :disabled="busy" @click="emit('take', action)">
          交清 · 领{{ action === 'herbs' ? '灵草 ' + quote.reward.herbs : '灵石 ' + quote.reward.stones }}
          {{ quote.months ? ' · ' + quote.months + ' 月' : '' }}
        </button>
      </template>
      <template v-else>
        <button :disabled="busy" @click="emit('bench')">{{ work.kind === 'medicine' ? '去药案看火候与交药' : '接过护运签，去选路' }}</button>
        <p role="status">{{ life.last }}</p>
      </template>
    </template>
    <template v-else>
      <p v-if="life.packing">你将油纸折成两层。{{ worker }}把垫底的干草抽走，徒弟照着折了一张。</p>
      <template v-else-if="canStudy">
        <button :disabled="busy || !!study.error" @click="emit('take','learn')">拿交接签向岑霁学分层封药 · 1 月</button>
        <small>{{ study.error || '隔湿不耗草，走短坡篓架损耗减半。' }}</small>
      </template>
      <div class="baskets">
        <button :disabled="busy" :aria-pressed="pick==='medicine'" @click="pick='medicine'">
          <img src="/art/items/herbs.webp" alt="">捻一捻软叶
        </button>
        <button :disabled="busy" :aria-pressed="pick==='escort'" @click="pick='escort'">
          <img src="/art/items/medicine-tag.webp" alt="">翻看封签
        </button>
      </div>
      <template v-if="pick && offer">
        <p role="status">{{ pick==='medicine' ? '油纸内侧凝了一层水珠。徒弟把篓子搬回阴凉处，掀开纸等你。' : '三道签都干透了。' + worker + '把篓绳递给你，绳上还留着手温。' }}</p>
        <small v-if="offer.error">{{ offer.error }}</small>
        <button v-else :disabled="busy" @click="emit('take', pick)">{{ pick==='medicine' ? '接下潮药 · 灵草 2 株、1 月' : '接下三批护运 · 逐批计时' }}</button>
      </template>
    </template>
  </section>
</template>
<style scoped>
.estate-shift { display:grid; gap:8px; }
.estate-shift strong { color:#f2ce89; }
.estate-shift p { margin:0; line-height:1.55; }
.baskets { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.baskets img { width:34px; height:34px; object-fit:contain; vertical-align:middle; margin-right:4px; }
.baskets button { padding:5px 2px; }
.baskets button[aria-pressed=true] { background:#ffe1a1; }
</style>
