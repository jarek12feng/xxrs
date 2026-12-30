<script setup lang="ts">
import { usePeerArt } from "../../presentation/use-peer-art";
const outfit = usePeerArt();
import { useSceneBackdrop } from "../../presentation/scene-backdrop";
import SpecialConversation from "../../presentation/dialogue/SpecialConversation.vue";
import PlayerLine from "../../presentation/dialogue/PlayerLine.vue";
import { answerRuan } from "./player";
import { computed, ref } from "vue";
import type { State } from "../../world";
import { nascentJourneyQuote } from "../rules";
import { actions, choices, inherited, duelDeath, type RuanMove } from "./record";
import { terms, suReply, traceLine, response } from "./story";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{
  close: [];
  act: [{ type: "nascentJourney"; action: { kind: RuanMove } }];
}>();
const r = computed(() => props.game.nascentJourney.ruan);
const selected = ref<RuanMove>();
const error = computed(() =>
  selected.value ? nascentJourneyQuote(props.game, selected.value).error : "",
);
function take() {
  const kind = selected.value;
  if (!kind || error.value || props.busy) return;
  emit("act", { type: "nascentJourney", action: { kind } });
  selected.value = undefined;
}
useSceneBackdrop(() => "/art/nascent-journey/returned-ship.webp");
</script>
<template>
  <section class="narrative-stage inspecting ruan" aria-label="古渡灯下问剑">
    <h3>天外归舟　·　灯下问剑</h3>
    <button class="leave" :disabled="busy" @click="emit('close')">
      回到归舟
    </button>
    <img class="disciple" :src="outfit('阮芷') ?? '/art/shadow-trail/ruan-zhi.webp'" alt="阮芷" />
    <SpecialConversation :speaker-x="46" speaker="澄渊宗 · 阮芷" :speech="response(game)">
      <p class="paper">
        {{
          traceLine(game) ||
          (duelDeath(game) ? "阮芷解下剑穗，将两枚灯印贴在缺了一角的剑尖旁。" : inherited(game)
            ? "她解开灯罩上的红线，露出两页叠得很齐的回灯谱。纸背还留着当年你调的药汁。"
            : "阮芷把两枚灯印摆在船边，铜面上各留着半道焦痕。")
        }}
      </p>
      <p v-if="suReply(game)" class="su">{{ suReply(game) }}</p>
      <template v-if="!r?.end">
        <template v-if="selected">
          <PlayerLine :name="game.name" :line="answerRuan(game, selected)" />
          <p class="hint">{{ terms(game, selected) }}</p>
          <p v-if="error">{{ error }}</p>
          <div class="row conversation-actions">
            <button @click="selected = undefined">再想一想</button
            ><button :disabled="busy || !!error" @click="take">
              确认 · {{ selected === "ruanAdmit" && duelDeath(game) ? "在剑谱上认下借阵" : actions[selected] }}
            </button>
          </div>
        </template>
        <template v-else>
          <div class="row conversation-actions">
            <button
              v-for="a in choices(game)"
              :key="a"
              :disabled="busy"
              @click="selected = a"
            >
              {{ a === "ruanAdmit" && duelDeath(game) ? "在剑谱上认下借阵" : actions[a] }}
            </button>
          </div>
          <small>可先查看代价。离开归舟仍可回来。</small>
        </template>
      </template>
      <template v-else
        ><p class="hint">
          {{
            terms(
              game,
              r.end === "ally"
                ? "ruanAlly"
                : r.end === "solo"
                  ? "ruanSolo"
                  : r.end === "admit"
                    ? "ruanAdmit"
                    : "ruanPart",
            )
          }}
        </p>
        <small v-if="!duelDeath(game)">归舟上送来一卷青封。两宗在古渡开堂，等你举证。</small>
        <button @click="emit('close')">收起灯印</button></template
      >
    </SpecialConversation>
  </section>
</template>
<style scoped>
.ruan {
  isolation: isolate;
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 450px;
  overflow: hidden;
  font-size: clamp(15px, 1.18vw, 21px);
  color: #fff1d5;
}
.ruan::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(#091c2a91, transparent 40%, #03122086),
    url(/art/nascent-journey/returned-ship.webp) center/cover;
}
h3,
.leave,
.disciple {
  position: absolute;
}
h3,
.leave {
  top: 5%;
}
h3 {
  left: 4%;
  font: 600 1.24em serif;
  margin: 0;
  border-left: 3px solid #e1c381;
  padding: 0.6em 1em;
  background: #102322db;
  letter-spacing: 0.15em;
}
.leave {
  right: 4%;
}
.disciple {
  left: 30%;
  bottom: 29%;
  height: 55%;
  width: 33%;
  object-fit: contain;
  object-position: bottom;
  transform: scaleX(-1);
  filter: drop-shadow(0 6px 8px #07161b95);
}
p {
  margin: 0.2em 0;
}
.su {
  color: #c3e2df;
  border-left: 2px solid #77b2b0;
  padding-left: 0.8em;
  margin: 0.8em 0;
}
.hint,
b,
small {
  color: #f4cf88;
}
.hint,
small,
.row {
  margin-top: 0.4em;
}
small {
  display: block;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7em;
}
button {
  background: #1d3a37;
  border: 1px solid #c7a46f;
  color: #ffeed2;
  font: inherit;
  border-radius: 4px;
  cursor: pointer;
  padding: 0.55em 0.8em;
}
button:enabled:is(:hover, :focus-visible) {
  outline: 2px solid #ffdc9e;
  background: #655032;
}
button:disabled {
  opacity: 0.55;
}
</style>
