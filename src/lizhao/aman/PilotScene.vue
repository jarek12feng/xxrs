<script setup lang="ts">
import { lizhaoLandscapes } from "../../presentation/realm-landscapes";
import SpecialConversation from "../../presentation/dialogue/SpecialConversation.vue";
import PlayerLine from "../../presentation/dialogue/PlayerLine.vue";
import { computed, ref } from "vue";
import type { State } from "../../core";
import { pilotArt, availableLines, lines } from "./pilot";
import { greeting, lineRule, tied, pilotReply } from "./story";
import { lizhaoQuote, type LizhaoAction } from "../rules";

const props = defineProps<{ game: State; busy: boolean }>();
defineEmits<{ send: [action: LizhaoAction]; close: [] }>();
const pilot = computed(() => props.game.lizhao.pilot);
const looked = ref(false);
const story = ref(false);
const choices = computed(() =>
  availableLines(props.game).map((line) => {
    const action = { kind: "pilot", line } as const;
    return {
      action,
      title: lines[line].title,
      rule: lineRule(line),
      quote: lizhaoQuote(props.game, action),
    };
  }),
);
const speech = computed(() => {
  if (pilot.value) return;
  if (story.value) return "那年我在头一条船上，浪一打，人就出了船舷。贺叔一把捞住我，右手叫这缆勒得见了骨。我娘在第四条船上。……她没上来。";
  if (looked.value) return "托邵掌柜订的，给贺叔稳丹元。他救我那只手，如今一运气就抖。您跟他的账……我能把缆递给您么？";
  return greeting(props.game) + " 您要下药池？我能替您牵一回缆。只求您给我留一味药。";
});
</script>
<template>
  <section
    class="narrative-stage inspecting pilot-scene"
    :style="{ '--place': 'url(' + (game.lizhao.location === 'inner' ? lizhaoLandscapes.inner : lizhaoLandscapes.outer) + ')' }"
    aria-label="阿满的药签"
  >
    <h3>{{ game.lizhao.location === "inner" ? "定性药池" : "分潮石道" }}　·　渡灯社的红缆</h3>
    <button class="leave" :disabled="busy" @click="$emit('close')">
      回到{{ game.lizhao.location === "inner" ? "药池" : "石道" }}
    </button>
    <img class="pilot" :src="pilotArt" alt="阿满" />
    <button
      v-if="!pilot"
      class="tag"
      :aria-pressed="looked && !story"
      @click="
        looked = true;
        story = false;
      "
    >
      <img src="/art/items/medicine-tag.webp" alt="" />{{
        looked ? "邵家的订签" : "翻看湿药签"
      }}
    </button>
    <button
      v-if="!pilot"
      class="knot"
      :aria-pressed="story"
      @click="story = !story"
    >
      {{ story ? "再看船头" : "问起红缆" }}
    </button>
    <SpecialConversation :speaker-x="69" speaker="渡灯社　阿满" :speech="speech">
      <template v-if="pilot">
        <b>药池牵缆</b>
        <PlayerLine :name="game.name" :line="pilotReply(game)" />
        <p>{{ tied(pilot) }}</p>
      </template>
      <template v-else-if="looked && !story">
        <b>药签背面 · 贺崇一份</b>
        <div class="choices conversation-actions">
          <button
            v-for="choice in choices"
            :key="choice.action.line"
            :disabled="busy || !!choice.quote.error"
            @click="$emit('send', choice.action)"
          >
            {{ choice.title
            }}{{ choice.quote.herbs ? " · 灵草 " + choice.quote.herbs : "" }}
            <small>{{ choice.quote.error || choice.rule }}</small>
          </button>
        </div>
        <small>只能选一种系缆法，撤回后仍然有效。分药时再定要不要给邵家留药。</small>
      </template>
    </SpecialConversation>
  </section>
</template>
<style scoped>
.pilot-scene {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 480px;
  isolation: isolate;
  overflow: hidden;
  color: #fff4d7;
  font-size: clamp(16px, 1.29vw, 21px);
}
.pilot-scene::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(#081c24ad, transparent 31%, #00161f85),
    var(--place) center/cover;
}
h3,
.leave,
.tag,
.pilot,
.knot {
  position: absolute;
}
h3 {
  top: 5%;
  left: 4%;
  margin: 0;
  font-size: 1.1em;
  text-shadow: 0 1px 4px black;
}
button {
  background: #082831ed;
  color: #fff4d7;
  border: 1px solid #c9ae74;
  border-radius: 6px;
  box-shadow: 0 6px 16px #0005;
  padding: 0.5em 0.9em;
}
button {
  font: inherit;
  cursor: pointer;
}
button:is(:hover, :focus-visible, [aria-pressed="true"]):enabled {
  background: #674525;
  outline: 1px solid #ffe9aa;
}
button:disabled {
  opacity: 0.65;
}
.leave {
  top: 4%;
  right: 3%;
}
.pilot {
  height: 68%;
  bottom: 19%;
  left: 69%;
  transform: translateX(-50%);
  filter: drop-shadow(0 5px 6px #0c2324aa);
}
.tag {
  top: 40%;
  left: 24%;
}
.tag img {
  position: absolute;
  bottom: 104%;
  left: 50%;
  transform: translateX(-50%) rotate(-12deg);
  height: clamp(78px, 14vh, 158px);
  filter: drop-shadow(0 4px 5px #0008);
}
.knot {
  top: 40%;
  right: 18%;
}
b,
small {
  color: #f9d99b;
}
small {
  display: block;
  text-align: center;
  font-size: 0.9em;
}
p {
  margin: 0.28em 0;
}
.choices {
  display: flex;
  gap: 1em;
  justify-content: center;
  margin: 0.4em 0;
}
.choices button {
  background: #15474c;
}
</style>
