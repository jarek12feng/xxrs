<script setup lang="ts">
import { usePeerArt } from "../../presentation/use-peer-art";
const outfit = usePeerArt();
import SpecialConversation from "../../presentation/dialogue/SpecialConversation.vue";
import { computed, ref } from "vue";
import type { State, Intent } from "../../world";
import {
  wickActions,
  wickCost,
  wickError,
  type WickChoice,
  type WickMove,
  lamp,
  paired,
} from "./wick";
import {
  wickVoice,
  wickTrace,
  wickReceipt,
  wickRule,
  price,
} from "./wick-story";
import { married } from "../../ties/record";
import { debtError } from "./rules";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const w = computed(() => props.game.conclave.rival?.wick);
const chosen = ref<WickChoice>();
const choices = computed<WickChoice[]>(() =>
  married(props.game)
    ? ["retain", "teach", "petition"]
    : ["retain", "petition"],
);
const message = computed(() =>
  w.value
    ? wickReceipt(props.game)
    : "铜盘上三盏灯围着北台，第四盏却搁在弟子的蒲团前。阮芷刚伸手，贺崇已将蒲团踢到了台下。",
);
function act(a: WickMove) {
  if (props.busy || debtError(props.game, a)) return;
  emit("act", { type: "rivalDebt", action: a });
  chosen.value = undefined;
}
</script>
<template>
  <section class="narrative-stage inspecting lamps" aria-label="北台第四盏灯">
    <h3>澄渊宗　·　第四盏灯</h3>
    <button class="back" :disabled="busy" @click="emit('close')">
      {{ w?.choice === "petition" ? "回到空桩" : "回到外桩" }}
    </button>
    <template v-if="w?.choice !== 'petition'">
      <img
        class="he"
        :src="outfit('贺崇') ?? '/art/secret-pact/he-chong-field-v1.webp'"
        alt="贺崇"
      />
      <img class="ruan" :src="outfit('阮芷') ?? '/art/shadow-trail/ruan-zhi.webp'" alt="阮芷" />
    </template>
    <SpecialConversation :speaker-x="w ? 62 : 32" class="desk" :speaker="w ? '贺崇' : '阮芷'"
      :speech="!w ? '师父当年救过我。轮到我替他挨这一道，怎么就不成了？' : !w.choice ? wickVoice(game) : undefined">
      <p class="scene-note">{{ message }}</p>
      <button v-if="!w" :disabled="busy" @click="act('edict')">
        {{ wickActions.edict }}
      </button>
      <template v-else-if="!w.solved">
        <p class="hint">{{ wickTrace(game) }} 灯座刻着「收初火，勿逐影」。</p>
        <div class="lights">
          <button
            v-for="a in ['inner', 'outer'] as const"
            :key="a"
            :class="{ first: lamp(game) === a }"
            :disabled="busy || !!wickError(game, a)"
            @click="act(a)"
          >
            <i></i>{{ wickActions[a] }}
          </button>
        </div>
        <small>{{
          w.scorched
            ? game.herbs
              ? "续灯耗灵草 1，余 " + game.herbs + " 株。"
              : "缺灵草 1，可离开备药后再来。"
            : "误收灯影会烧干灯油，再试需灵草 1。"
        }}</small>
        <button
          v-if="paired(game)"
          :disabled="busy || !!wickError(game, 'paired')"
          @click="act('paired')"
        >
          {{ wickActions.paired }}
        </button>
      </template>
      <template v-else-if="w.choice">
        <p class="hint">{{ wickRule(game) }}</p>
        <button :disabled="busy" @click="emit('close')">
          {{ w.choice === "petition" ? "收好空桩" : "再谈照玄旧账" }}
        </button>
      </template>
      <template v-else-if="chosen">
        <p class="hint">{{ price(game, chosen) }} 落定后不能改选。</p>
        <div class="actions conversation-actions">
          <button @click="chosen = undefined">再想一想</button
          ><button
            :disabled="busy || !!wickError(game, chosen)"
            @click="act(chosen)"
          >
            {{ wickError(game, chosen) || "确认 · " + wickActions[chosen] }}
          </button>
        </div>
      </template>
      <template v-else>
        <div class="actions conversation-actions">
          <button
            v-for="a in choices"
            :key="a"
            :disabled="busy"
            @click="chosen = a"
          >
            {{ wickActions[a]
            }}<template v-if="wickCost(game, a)">
              · 灵草 {{ wickCost(game, a) }}</template
            >
          </button>
        </div>
        <small>可先查看代价。答复外桩之约后，灯谱便会收走。</small>
      </template>
    </SpecialConversation>
  </section>
</template>
<style scoped>
.lamps {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 100%;
  min-height: 460px;
  overflow: hidden;

  color: #f9eed5;
  font-size: clamp(15px, 1.17vw, 21px);
}
.lamps::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(#08141f91, transparent 45%, #070f19ab),
    url(/art/nascent-tribulation/tribulation-platform-v1.webp) center/cover;
}
h3,
.back {
  position: absolute;
  z-index: 2;
}
h3 {
  top: 5%;
  left: 4%;
  margin: 0;
  padding: 0.55em 1em;
  background: #10242ceb;
  border-left: 3px solid #d2a762;
  color: #ffe0a2;
  font: 600 1.24em serif;
  letter-spacing: 0.14em;
}
.back {
  right: 4%;
  top: 5%;
}
img {
  position: absolute;
  object-fit: contain;
  object-position: center bottom;
  transform: scaleX(-1);
  filter: drop-shadow(0 9px 10px #06101585);
}
img[src*="/peer-realms/"].he { transform: none; }
.he {
  bottom: 30%;
  left: 46%;
  width: 31%;
  height: 53%;
}
.ruan {
  bottom: 30%;
  left: 20%;
  width: 25%;
  height: 48%;
}
.lamps p {
  margin: 0.15em 0;
  white-space: pre-line;
}
.lamps .hint,
b,
small {
  color: #efd490;
}
.lamps .hint,
small,
.desk :deep(.conversation-context) > button,
.actions,
.lights {
  margin-top: 0.9em;
}
small {
  display: block;
  font-size: 0.9em;
}
.actions,
.lights {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7em;
}
button {
  background: #163637;
  color: #ffedc7;
  border: 1px solid #cdac75;
  border-radius: 4px;
  padding: 0.55em 0.85em;
  font: inherit;
  cursor: pointer;
}
button:hover:enabled,
button:focus-visible {
  background: #694827;
  outline: 2px solid #ffe8a7;
}
button:disabled {
  opacity: 0.52;
  cursor: default;
}
.lights button {
  background: radial-gradient(ellipse at 50% 46%, #b5844742, #121d29);
  flex: 1;
}
.lights i {
  display: block;
  margin: 0.5em auto 0.35em;
  width: 2.5em;
  height: 1.7em;
  border-bottom: 5px double #dfb875;
  border-radius: 42%;
}
.lights i::before {
  content: "";
  display: block;
  margin: auto;
  width: 0.85em;
  height: 1.35em;
  background: linear-gradient(50deg, #f3ac42, #fff9af);
  box-shadow: 0 0 20px #ffa52e;
  border-radius: 96% 4% 60% 40%;
  transform-origin: 50% 100%;
  animation: flick 3.4s infinite 0.6s;
}
.lights .first i::before {
  animation-delay: 0s;
}
@keyframes flick {
  0%,
  35%,
  100% {
    transform: rotate(-22deg);
  }
  12% {
    transform: rotate(22deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .lights i::before {
    animation: none;
  }
}
</style>
