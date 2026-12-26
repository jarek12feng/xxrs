<script setup lang="ts">
import { computed, ref } from "vue";
import type { Intent, State } from "../world";
import { formatLifeMonths } from "../progression/cultivation";
import { qiQuote } from "../qi-journey/rules";
import { originWindow } from "./window";
import { hirePrice, roadClue, roadPrice, type RoadAction } from "./rules";
import { hasSeal } from "../turning-point/borrow";
import BorrowSeal from "./BorrowSeal.vue";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const clue = computed(() => roadClue(props.game));
const chance = computed(() => originWindow(props.game));
const remaining = computed(() => (chance.value?.deadline ?? props.game.month) - props.game.month);
const decision = computed(() => props.game.qiJourney.originRoad?.outcome);
const panel = ref<HTMLDialogElement>();
const choice = ref<"token" | "merchant" | null>(null);
const action = computed(() => choice.value === "merchant" ? "road:cash" : clue.value.action);
const quote = computed(() => qiQuote(props.game, action.value));
function inspect() {
  choice.value = null;
  panel.value?.showModal();
}
function commit(move: RoadAction) {
  if (props.busy || quote.value.error) return;
  panel.value?.close();
  emit("act", { type: "qiJourney", action: move });
}
</script>

<template>
  <div v-if="game.qiJourney.originRoad" class="desk-letter">
    <BorrowSeal v-if="hasSeal(game)" :game="game" :busy="busy" @act="emit('act', $event)" />
    <button type="button" class="road-token" :class="{ fading: !chance }" :disabled="busy" @click="inspect">
      <img src="/art/items/route-map.webp" alt="">
      <span>案上路引 · {{ clue.subject }}
        <small v-if="chance">{{ game.qi >= chance.target ? '可启程' : '修为需达 ' + chance.target }} · {{ remaining ? '还剩 ' + formatLifeMonths(remaining) : '本月须动身' }}</small>
        <small v-else>{{ decision === 'cash' ? '行商留下的收条' : decision ? '故人信物' : '行期已过' }}</small>
      </span>
    </button>
    <dialog ref="panel" aria-labelledby="road-title" @keydown.stop>
      <header>
        <h2 id="road-title">{{ chance?.title ?? clue.subject }}</h2>
        <button type="button" @click="panel?.close()">收起</button>
      </header>
      <template v-if="chance">
        <p class="letter-voice">{{ clue.voice }} {{ clue.line }}</p>
        <p class="deadline">{{ remaining ? '最迟再过 ' + formatLifeMonths(remaining) + ' 出发' : '本月须动身' }} · 赴约往返一月。闭关、劳作照常计时，先筑基也会错过。</p>
        <div class="objects">
          <button type="button" :aria-pressed="choice === 'token'" @click="choice = 'token'">
            察看{{ clue.token }}<small>亲赴 · 修为 {{ game.qi }} / {{ chance.target }}</small>
          </button>
          <button type="button" :aria-pressed="choice === 'merchant'" @click="choice = 'merchant'">
            翻开行商报价<small>转让 · 灵石 +{{ roadPrice }}</small>
          </button>
        </div>
        <template v-if="choice === 'token'">
          <p>{{ clue.examine }}</p>
          <p v-if="chance.target === 300">灵台清明，两度识路。有效神识已达 10，修为 300 即可赴约。</p>
          <p v-else-if="game.aptitude === 'perceptive'">两度走通{{ game.path === 'wood' ? '药谷' : '古阵' }}且有效神识达 10，可提前至修为 300 赴约。</p>
          <p>独行需{{ clue.skill }}。{{ clue.skilled ? '已能独行。' : '也可花 ' + hirePrice + ' 灵石请人相助。' }}此行之后，可到{{ clue.returnTo }}寻访。</p>
          <button class="seal" type="button" :disabled="busy || !!quote.error" @click="commit(action)">
            {{ quote.error || (clue.skilled ? clue.method + ' · 无需灵石' : clue.hire + ' · 灵石 −' + hirePrice) }}
          </button>
        </template>
        <template v-else-if="choice === 'merchant'">
          <p>「路引连信物一道交割。银货两讫，船上便没道友的位子了。」</p>
          <p>现有 {{ game.stones }} 灵石。转让不耗年月，此后无法亲赴。到了{{ clue.returnTo }}，凭收条可另找商队。</p>
          <button class="seal" type="button" :disabled="busy || !!quote.error" @click="commit(action)">
            {{ quote.error || '放弃赴约，收下 ' + roadPrice + ' 灵石' }}
          </button>
        </template>
        <p v-else>先看信物或报价。收起路引可继续修行，误期不影响筑基。</p>
      </template>
      <p v-else-if="decision === 'cash'">收条背面有一行小字。「到{{ clue.returnTo }}，可凭此据找商队搭话。」</p>
      <p v-else-if="decision">{{ decision === 'root' ? clue.rescued + '在青布上描了半个月牙，边上绣着「晴川药庄」。' : clue.rescued + '在缆股上刻了两短一长。往后若走前线古道，留心听哨。' }}</p>
      <p v-else>{{ clue.loss }} 行期已过，仍可照常筑基。</p>
    </dialog>
  </div>
</template>

<style scoped>
.desk-letter { position: absolute; z-index: 6; left: 16%; bottom: 26%; pointer-events: auto; }
.desk-letter button { color: #f9eccc; border: 1px solid #b69965; border-radius: 5px; background: #163934f5; padding: 9px 12px; cursor: pointer; }
.desk-letter button:is(:hover,:focus-visible,[aria-pressed=true]) { background: #335646; border-color: #ffdc83; }
.desk-letter button:disabled { opacity: .74; cursor: default; }
.road-token { display: flex; gap: 7px; align-items: center; text-align: left; box-shadow: 0 4px 13px #12110a77; }
.road-token img { width: 44px; height: 44px; object-fit: contain; }
.road-token.fading { opacity: .87; }
.desk-letter small { display: block; color: #e4ca8e; margin-top: 4px; }
.desk-letter dialog { padding: 20px 24px; margin: auto; width: min(520px, 90vw); max-height: 78vh; overflow: auto; background: #102e2afc; color: #f3e6c9; border: 1px solid #ceb477; box-shadow: inset 0 0 0 4px #293c30; border-radius: 6px; line-height: 1.65; }
dialog::backdrop { background: #08191a66; }
header { display: flex; justify-content: space-between; align-items: center; }
h2 { font: 600 23px serif; margin: 0; color: #f0cf90; }
p { margin: 12px 0; }
.deadline { font-size: 14px; color: #efce8d; }
.objects { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.desk-letter button.seal { width: 100%; color: #202a22; background: #ebce91; font-weight: bold; }
@media (max-width: 760px) { .desk-letter { left: 4%; bottom: 30%; } }
</style>
