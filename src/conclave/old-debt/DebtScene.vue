<script setup lang="ts">
import { usePeerArt } from "../../presentation/use-peer-art";
const outfit = usePeerArt();
import SpecialConversation from "../../presentation/dialogue/SpecialConversation.vue";
import { computed, ref } from "vue";
import type { State, Intent } from "../../core";
import { married } from "../../ties/record";
import LettersScene from "../../ties/LettersScene.vue";
import WickScene from "./WickScene.vue";
import { wickRule } from "./wick-story";
import { contestWarning } from "./mirror";
import { debtScene } from "./story";
import { doubled, release, result, trueBank } from "./record";
import TidePartners from "./TidePartners.vue";
import ReturnCord from "./ReturnCord.vue";
const props = defineProps<{ game: State; busy: boolean }>();
defineEmits<{ act: [intent: Intent]; close: [] }>();
const actors = ref<InstanceType<typeof TidePartners>>();
const account = ref(false);
const challenge = ref(false);
const lamp = ref(false);
const scene = computed(() => debtScene(props.game));
const cord = computed(() => scene.value.cord);
const voice = computed(() => {
  if (actors.value?.asking) return { speaker: "裴逐风", speech: actors.value.pei, speakerX: 16 };
  const warning = married(props.game)
    ? "各执一符，各占一台。谁先破开三重雷，谁便以此符取对方性命。签了，便没有回头路了。"
    : undefined;
  return {
    speaker: "贺崇",
    speakerX: actors.value ? 82 : scene.value.shore ? 73 : 80,
    speech: challenge.value && !scene.value.close ? warning : scene.value.say,
  };
});
const partner = computed(() => scene.value.partner);
const phase = computed(() => result(props.game) ?? (props.game.conclave.rival?.bank ? "slot" : "cords"));
const reach = computed(
  () =>
    !scene.value.shore &&
    !scene.value.close &&
    !props.game.conclave.rival?.bank,
);
</script>
<template>
  <WickScene
    v-if="lamp && scene.shore"
    :game="game"
    :busy="busy"
    @act="$emit('act', $event)"
    @close="lamp = false"
  />
  <LettersScene
    v-else-if="account"
    :game="game"
    :busy="busy"
    @act="$emit('act', $event)"
    @close="account = false"
  />
  <section
    v-else
    class="narrative-stage inspecting debt"
    :class="{ platform: scene.shore, paired: !!partner }"
    aria-label="贺崇与分潮符"
  >
    <h3>{{ scene.shore ? "古渡" : "归潮外殿" }}　·　{{ scene.place }}</h3>
    <button class="leave" :disabled="busy" @click="$emit('close')">
      {{ scene.shore ? "回到静室" : "回到外殿" }}
    </button>
    <button
      v-if="scene.shore && !scene.close && !challenge"
      class="wick"
      :disabled="busy"
      @click="lamp = true"
    >
      {{ game.conclave.rival?.wick?.choice ? "回看灯谱" : "第四盏灯 · 宗令" }}
    </button>
    <TidePartners ref="actors" v-if="partner" :key="phase" :phase="phase" :bridge="partner" :busy="busy"
      :casting="!!cord?.art" />
    <img
      v-else-if="game.conclave.rival?.answer !== 'petition'"
      class="rival"
      :src="outfit('贺崇', cord?.art ? 'ready' : 'talk') ?? (cord?.art ? '/art/secret-pact/he-chong-combat.webp' : '/art/secret-pact/he-chong-field-v1.webp')"
      alt="贺崇"
    />
    <ReturnCord v-if="cord" :taut="game.secretPact.preparation === 'anchor'" />
    <template v-if="reach">
      <div class="lantern" :class="{ double: doubled(game) }"></div>
      <button
        v-for="choice in scene.choices"
        :key="choice.action"
        class="cord"
        :disabled="busy"
        :class="[choice.action, { caught: trueBank(game) === choice.action }]"
        @click="$emit('act', { type: 'rivalDebt', action: choice.action })"
      >
        <i v-if="trueBank(game) === choice.action" />
        <span>{{ choice.label }}</span>
      </button>
    </template>
    <div v-else-if="!scene.close" class="seal" :class="{ 'upper-edge': partner && release(game)==='sink' }" aria-hidden="true">潮</div>
    <SpecialConversation class="observation" v-bind="voice">
      <button v-if="actors" :disabled="busy" @click="actors.switchSpeaker()">{{ actors.asking ? '看贺崇手中的缆' : '问裴逐风为何相助' }}</button>
      <template v-if="challenge && !scene.close">
        <p v-if="married(game)">
          贺崇把笔递给你。
        </p>
        <p v-else>
          贺崇已经撤印。你若将阳符引过界钉，最后一道雷就会追着他走。阮芷站在石阶尽头，正朝这边望。
        </p>
        <small
          >{{ contestWarning(game)
          }}{{
            wickRule(game, game.conclave.rival?.wick?.choice, true)
          }}渡劫成功将亲手击杀贺崇。{{
            married(game)
              ? "苏婉宁已与他结契。此事将永久改变你们的来往。"
              : "阮芷会将越界的雷痕送交两宗公议。"
          }}此举不可更改。</small
        >
        <div class="options conversation-actions">
          <button
            :disabled="busy"
            @click="$emit('act', { type: 'rivalDebt', action: 'contest' })"
          >
            {{ married(game) ? "签下生死约" : "越界截雷，取他性命" }}
          </button>
          <button @click="challenge = false">
            {{ married(game) ? "合上帖子" : "收起阳符" }}
          </button>
        </div>
      </template>
      <template v-else>
        <p>{{ scene.trace }}</p>
        <div v-if="!reach" class="options conversation-actions">
          <button
            v-for="choice in scene.choices"
            :key="choice.action"
            :disabled="busy"
            :class="choice.action"
            @click="
              choice.action === 'contest'
                ? (challenge = true)
                : $emit('act', { type: 'rivalDebt', action: choice.action })
            "
          >
            {{ choice.label }}
          </button>
          <button
            v-if="
              scene.shore &&
              married(game) &&
              game.conclave.rival?.answer === 'refuse'
            "
            :disabled="busy"
            @click="account = true"
          >
            查验越界雷痕
          </button>
          <button v-if="scene.close" :disabled="busy" @click="$emit('close')">
            {{ scene.shore ? "告辞" : "走回石阶" }}
          </button>
        </div>
        <small>{{ scene.cost }}</small>
      </template>
    </SpecialConversation>
  </section>
</template>
<style scoped>
.debt {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: 100%;
  height: 100%;
  min-height: 480px;
  --place: url(/art/secret-realms/pearl.webp);
  color: #fff3d5;
  font-size: clamp(16px, 1.28vw, 22px);
}
.debt.platform {
  --place: url(/art/nascent-tribulation/tribulation-platform-v1.webp);
}
.debt:has(.cord) .observation { max-height: 32%; }
.debt.paired::before { background-size:100% 100%; }
.paired .cord { left: 19%; width: 52%; transform: rotate(1deg); }
.paired .cord.lamp { top: 51%; }
.paired .cord.wake { top: 61%; transform: rotate(-1deg); }
.paired .lantern { left: 3%; top: 55%; }
.paired .seal { left:50%; top:52%; translate:-50% -50%; }
.paired .seal::before, .paired .seal::after {
  content:""; position:absolute; left:-65%; right:-65%; height:6px;
  background:linear-gradient(#b3ac89,#595342); border:1px solid #372e25; border-radius:3px;
}
.paired .seal::before { bottom:calc(100% + .6em); }
.paired .seal::after { top:calc(100% + 4px); }
.paired .seal.upper-edge::before { bottom:calc(100% + 4px); }
.paired .seal.upper-edge::after { top:calc(100% + .6em); }
.paired .options { margin: 5px 0; }
.paired .cord span { padding: 5px 12px; }
.paired .observation p { margin: 0; }
.paired .observation small { font-size: .87em; }
.debt::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(#09192242, transparent 40%, #07172488),
    var(--place) center/cover;
}
h3,
.leave {
  position: absolute;
  background: #10242ceb;
  border: 1px solid #ceaf72aa;
  padding: 10px 18px;
}
h3 {
  left: 3%;
  top: 4%;
  margin: 0;
}
button {
  background: #18323b;
  border: 1px solid #ddbe80;
  color: inherit;
  font: inherit;
  padding: 9px 16px;
  cursor: pointer;
}
button:hover,
button:focus-visible {
  background: #684c29;
  outline: 2px solid #ffdf9a;
}
.wick {
  position: absolute;
  left: 4%;
  top: 29%;
  z-index: 2;
  box-shadow: 0 0 22px #e6b14a72;
}
.wick::before {
  content: "";
  display: inline-block;
  width: 0.65em;
  height: 1em;
  border-radius: 55% 45% 50% 50%;
  background: #ffdc80;
  box-shadow: 0 0 14px #f4b954;
  margin-right: 0.55em;
}
.leave {
  right: 3%;
  top: 4%;
  z-index: 2;
}
.rival {
  position: absolute;
  left: 73%;
  bottom: 28%;
  transform: translateX(-50%);
  height: 62%;
  filter: drop-shadow(0 5px 6px #071724ba);
}
.debt:not(.platform) .rival {
  left: 80%;
  bottom: 32%;
  height: 59%;
}
b {
  color: #f5cd82;
}
p {
  margin: 3px 0;
}
.options {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  margin: 9px 0;
}
small {
  color: #ead5ab;
  font-size: 0.93em;
}
.lantern {
  position: absolute;
  top: 37%;
  left: 13%;
  width: 3%;
  height: 9%;
  border-block: 4px solid #3c211b;
  border-radius: 37%;
  background: radial-gradient(#fff6c2, #e76929 70%);
  box-shadow: 0 0 30px #ffcc6f;
}
.double:after {
  content: "";
  position: absolute;
  top: -50%;
  left: 135%;
  width: 100%;
  height: 100%;
  background: inherit;
  box-shadow: inherit;
  border-radius: inherit;
  border-block: inherit;
}
.cord {
  position: absolute;
  left: 9%;
  width: 50%;
  height: 6px;
  transform: rotate(3deg);
  background: linear-gradient(#ef9677, #bd3821, #580d0d);
  box-shadow: 0 2px 2px #041420;
}
.cord {
  border: none;
  padding: 0;
}
.cord::after {
  content: "";
  position: absolute;
  inset: -18px 0;
}
.cord span {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translate(30%, -50%);
  border: 1px solid #d8b875;
  background: #10242c;
  padding: 8px 12px;
  white-space: nowrap;
}
.cord:hover span,
.cord:focus-visible span {
  background: #674928;
}
.cord.lamp {
  top: 49%;
}
.cord.wake {
  top: 60%;
  transform: rotate(-3deg);
  background: linear-gradient(#d4ffff, #42778a, #0d354b);
}
.cord:not(.caught) {
  box-shadow: 0 1px 2px #041420;
}
.cord i {
  position: absolute;
  top: -3px;
  left: 25%;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  color: #ffce65;
  background: currentColor;
  box-shadow:
    60px 6px,
    110px -5px,
    142px 7px,
    230px 0,
    245px 5px,
    263px -5px,
    15px 5px;
  filter: drop-shadow(0 0 6px #ffdb75);
}
.seal {
  position: absolute;
  left: 39%;
  top: 48%;
  width: 1.8em;
  height: 1.8em;
  line-height: 1.8em;
  text-align: center;
  font: bold 4.5vh/1.8 serif;
  border: 4px double #ffd886;
  color: #fdd482;
  border-radius: 50%;
  background: radial-gradient(#75462d, #153332);
  box-shadow: 0 0 25px #ffdb7588;
}
</style>
