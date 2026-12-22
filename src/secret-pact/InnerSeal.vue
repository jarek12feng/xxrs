<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import { chronicleActionError } from "../proof-chronicle/rules";
import { sealHistory, sealMemory, type SealChoice } from "./inner-seal";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { heroArt } from "../presentation/art";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { useSceneScore } from "../presentation/scene-score";
import { combatUnit } from "../combat";
import type { SoundCue } from "../sound-cues";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{
  act: [
    { type: "proofChronicle"; action: { kind: "seal"; choice: SealChoice } },
  ];
  sound: [SoundCue];
}>();
const history = computed(() => sealHistory(props.game));
const memory = computed(() => sealMemory(props.game));
const unit = computed(() => combatUnit(props.game.realm));
const panel = ref<HTMLDialogElement>();
const open = ref(false);
const inner = ref(false);
const read = ref(false);
const failed = ref(false);
const complete = computed(() =>
  inner.value ? history.value.deep : !!history.value.first,
);
const next = computed(() => (history.value.first ? "sealHeart" : "sealEdge"));
const allowed = computed(
  () => !chronicleActionError(props.game, { kind: "seal", choice: next.value }),
);
const playback = useActorPlayback<"repel" | "rise" | "strike">();
const beat = playback.frame;
useSceneScore(
  () =>
    open.value
      ? {
          chapter: "practice",
          music: complete.value
            ? "vista"
            : inner.value
              ? "grand-thunder"
              : "trial",
          dialogue: !complete.value && !beat.value,
        }
      : undefined,
  "panel",
);
function show() {
  if (!allowed.value || props.busy) return;
  inner.value = !!history.value.first;
  read.value = failed.value = false;
  open.value = true;
  if (!panel.value?.open) panel.value?.showModal();
}
function close() {
  playback.stop();
  open.value = false;
  panel.value?.close();
}
function probe(right: boolean) {
  failed.value = !right;
  read.value = right;
  emit("sound", right ? "discern" : "sword-parry");
  playback.play([{ value: right ? "rise" : "repel", durationMs: 750 }]);
}
function take(choice: SealChoice) {
  if (!read.value || props.busy || beat.value || complete.value) return;
  emit("act", { type: "proofChronicle", action: { kind: "seal", choice } });
}
watch(complete, (won) => {
  if (open.value && won) playback.play([{ value: "strike", durationMs: 1450 }]);
});
</script>
<template>
  <button
    v-if="allowed || open"
    class="opening-outing"
    :disabled="busy"
    @click="show"
  >
    {{
      history.first && game.realm === 3
        ? "元婴分念 · 夺照玄阵心"
        : "照玄旧约 · 破守简石偶"
    }}
  </button>
  <Teleport to="body">
    <dialog
      ref="panel"
      class="inner-seal"
      aria-label="神游照玄"
      @keydown.stop
      @cancel.prevent="close"
    >
      <section
        v-if="open"
        :class="['seal-field', beat, { inner, won: complete }]"
      >
        <header>
          <span>静室入定 · 神游照玄</span>
          <h2>{{ inner ? "第二重 · 阵心" : "分取簿背面" }}</h2>
        </header>
        <button class="seal-close" @click="close">收念 ×</button>
        <CharacterSprite
          class="seal-hero"
          :character="heroArt(game)"
          :pose="
            beat === 'strike'
              ? 'attack'
              : beat === 'repel'
                ? 'hurt'
                : read
                  ? 'guard'
                  : 'idle'
          "
          :label="game.name"
        />
        <CharacterSprite
          v-if="!inner"
          class="seal-foe"
          character="golem"
          :pose="complete ? 'hurt' : failed ? 'attack' : 'idle'"
          :facing="-1"
          label="守简石偶"
        />
        <div v-else class="seal-rings"><i /><i /><b>玄</b></div>
        <img
          class="slip"
          alt="照玄分取簿"
          src="/art/secret-pact/zhaoxuan-jade-slip.webp"
        />
        <svg
          v-if="beat === 'strike'"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M28 48 Q45 32 82 50" />
          <path v-if="inner" d="M28 44 Q52 68 81 41" />
        </svg>
        <aside aria-live="polite">
          <template v-if="complete">
            <b>{{ game.name }}</b>
            <p v-if="inner">
              “当年我只见得半招。余下这半招，在阵外。”
              两道剑气穿过石壁，阵心落进你掌中。
            </p>
            <p v-else>
              {{
                history.first === "sealTrace" ? memory.reply : memory.cut
              }}
              石偶双膝陷进砖下，胸口迸开，露出第二重剑阵。
            </p>
            <p class="seal-art">
              {{
                inner
                  ? "夺心 · 第二合破招，伤害 +" + 10 * unit
                  : history.first === "sealEdge"
                    ? "断刃 · 首合破招，伤害 +" + 7 * unit
                    : "留痕 · 首合破招，伤害 +" +
                      3 * unit +
                      "、承伤 −" +
                      5 * unit
              }}
              · 境界战中随境界提升，招式与威压另计
            </p>
            <button
              v-if="!inner && game.realm === 3"
              :disabled="!!beat || busy"
              @click="show"
            >
              分念再入第二重
            </button>
            <button @click="close">
              {{
                !inner && game.realm === 2 ? "记住阵眼，元婴再来" : "收功回静室"
              }}
            </button>
          </template>
          <template v-else-if="!read">
            <b>{{ inner ? "阵心 · 一明一暗" : "照玄旧影 · 筑基时" }}</b>
            <p>
              {{
                inner
                  ? history.first === "sealTrace"
                    ? "当年留下的腕影过了石壁，墙外也传来一声剑鸣。"
                    : "断刃在掌中颤了两次。第二声从身后传来，隔着整面石壁。"
                  : memory.voice
              }}
            </p>
            <p v-if="failed">
              剑影倒卷，掌心一麻。{{
                inner ? "墙外那声剑鸣还在。" : "石偶胸前的簿页翻了半寸。"
              }}
            </p>
            <button @click="probe(false)">
              {{ inner ? "追逐明处剑光" : "循旧剑路硬接" }}
            </button>
            <button @click="probe(true)">
              {{ inner ? "分念穿墙，听第二声" : "看石偶胸前的分取簿" }}
            </button>
          </template>
          <template v-else>
            <b>{{ inner ? "元婴 · 分念" : "丹火 · 凌空镇压" }}</b>
            <p>
              {{
                inner
                  ? "两缕神念隔墙相照，两道剑影合在同一点。阵心现形了。"
                  : memory.clue
              }}
            </p>
            <div :inert="busy || !!beat">
              <button v-if="inner" @click="take('sealHeart')">
                同时截住双剑，夺阵心 · 第二合破招增伤
              </button>
              <template v-else>
                <button @click="take('sealEdge')">
                  压碎石偶，抽尽剑气 · 首合破招伤害 +{{ 7 * unit }}
                </button>
                <button @click="take('sealTrace')">
                  镇伏石偶，留下原影 · 首合破招伤害 +{{ 3 * unit }}、承伤 −{{
                    5 * unit
                  }}
                </button>
              </template>
            </div>
          </template>
        </aside>
      </section>
    </dialog>
  </Teleport>
</template>
<style scoped>
.inner-seal {
  margin: auto;
  width: min(96vw, 158vh);
  max-width: none;
  max-height: 96vh;
  aspect-ratio: 16/9;
  padding: 0;
  border: 1px solid #b59859;
  background: #071917;
  color: #ffedc7;
}
.inner-seal::backdrop {
  background: #020907e6;
}
.seal-field {
  position: relative;
  height: 100%;
  overflow: hidden;
  isolation: isolate;
  background:
    linear-gradient(#08171380, transparent 34%, #06141aff),
    url(/art/secret-pact/zhaoxuan-chamber.webp) center/cover;
}
.seal-field header,
.seal-close {
  position: absolute;
  top: 5%;
  text-shadow: 0 2px 5px #000;
}
.seal-field header {
  left: 5%;
  font: 18px serif;
  display: block;
}
.seal-field h2 {
  margin: 0.4em 0;
}
.seal-close {
  right: 4%;
}
.seal-hero,
.seal-foe,
.slip,
.seal-rings {
  position: absolute;
  bottom: 29%;
  width: 25%;
  height: 52%;
  left: 12%;
  filter: drop-shadow(0 8px 8px #0009);
}
.seal-foe,
.seal-rings {
  left: 60%;
}
.seal-rings {
  display: grid;
  place-items: center;
  height: auto;
  aspect-ratio: 1;
  bottom: 33%;
  color: #fff5ba;
  font: 52px serif;
}
.seal-rings i {
  position: absolute;
  inset: 7%;
  border: 4px double #ffe1a5;
  box-shadow:
    0 0 26px #8dddf7,
    inset 0 0 30px #eed18c;
  transform: rotate(45deg);
}
.seal-rings i + i {
  border-radius: 50%;
  inset: 0;
}
.slip {
  left: 42%;
  bottom: 36%;
  width: 13%;
  height: 22%;
  object-fit: contain;
}
.seal-field aside {
  position: absolute;
  bottom: 3%;
  left: 5%;
  width: 90%;
  max-height: 37%;
  overflow: auto;
  padding: 12px 22px;
  box-sizing: border-box;
  background: #0a241eee;
  border-block: 1px solid #dda;
}
.seal-field button {
  padding: 8px 14px;
  border: 1px solid #c6b180;
  background: #173f36;
  color: #fff1d4;
  margin: 3px;
  cursor: pointer;
  font: inherit;
}
.seal-field button:hover,
.seal-field button:focus-visible {
  background: #396b59;
}
.seal-field p {
  margin: 0.4em 0;
  line-height: 1.5;
}
.seal-art {
  color: #9defdf;
}
.seal-field svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.seal-field path {
  stroke: #fff9c7;
  stroke-width: 0.9;
  fill: none;
  filter: drop-shadow(0 0 4px #46fffd);
  stroke-dasharray: 65;
  animation: arc 0.95s both;
}
.won .seal-foe,
.won .seal-rings {
  opacity: 0.18;
  transform: translateY(16%) scale(0.8);
  transition: 0.9s 0.25s;
}
.won .slip {
  transform: translate(-100%, 5%);
  transition: transform 0.75s 0.6s;
}
.rise .slip {
  animation: rise 0.7s;
}
.repel .seal-hero {
  animation: repel 0.7s;
}
@keyframes arc {
  from {
    stroke-dashoffset: 65;
  }
  to {
    stroke-dashoffset: -65;
  }
}
@keyframes rise {
  50% {
    transform: translateY(-32%);
    filter: drop-shadow(0 0 16px #55ffea);
  }
}
@keyframes repel {
  30% {
    transform: translateX(-12%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .seal-field * {
    transition: none !important;
    animation: none !important;
  }
}
</style>
