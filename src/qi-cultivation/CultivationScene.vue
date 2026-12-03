<script setup lang="ts">
import PillFurnace from "./PillFurnace.vue";
import { furnaceSigns } from "./pill-furnace";
import { crossedSeal, sealClue } from "./relic-seal";
import { dutySituations, dutyOptions, isDuty } from "./duties";
import { computed, ref } from "vue";
import type { State, Intent } from "../core";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { heroArt } from "../presentation/art";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { cultivationQuote, type CultivationAction } from "./rules";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const w = computed(() => props.game.qiJourney.cultivation.work!);
const active = ref("work");
const title = computed(
  () =>
    ({
      alchemy: "丹炉 · 筑基丹行炉",
      circulation: "洞府 · 小周天行功",
      relic: "青石遗府 · 封丹石台",
      herb: "青石药脉 · 玉髓芝",
      herbs: "山下药舍 · 辨药施治",
      watch: "听松夜路 · 护灯引路",
      copy: "藏卷阁 · 校勘旧卷",
    })[w.value.kind],
);
const image = computed(() =>
  ["herb", "relic"].includes(w.value.kind)
    ? "/art/qi-progression/qingshi-inner-platform.webp"
    : w.value.kind === "watch"
      ? "/scenes/mist-path.jpg"
      : w.value.kind === "circulation"
        ? "/scenes/moon-terrace.png"
        : w.value.kind === "copy"
          ? "/art/foundation-journey/inheritance-room.webp"
          : "/scenes/apothecary.jpg",
);
const furnace = computed(() => w.value.kind === "alchemy" ? furnaceSigns(w.value) : null);
const state = computed(() =>
  w.value.kind === "alchemy"
    ? `${furnace.value!.name} · ${furnace.value!.fire} · 炉中余力 ${w.value.vigor}`
    : ["circulation", "relic"].includes(w.value.kind)
      ? `${w.value.kind === "relic" ? "封纹" : "周天"} ${w.value.progress}/6 · ${w.value.kind === "relic" ? "阵压" : "脉压"} ${w.value.pressure}/5 · 灵息 ${w.value.vigor}`
      : w.value.kind === "herb"
        ? `完整根段 ${w.value.progress}/3 · 地下灵流 ${w.value.pressure} · 护持余力 ${w.value.vigor}`
        : `已办妥 ${w.value.progress}/3 · 余力 ${w.value.vigor} · 请据现场决定处置`,
);
const situation = computed(() =>
  isDuty(w.value.kind)
    ? dutySituations[w.value.kind][w.value.pressure]!.clue
    : w.value.kind === "relic" ? sealClue(w.value, props.game.memories.crossing) : furnace.value?.liquid ?? "",
);
const options = computed(() =>
  isDuty(w.value.kind)
    ? dutyOptions[w.value.kind].map((o) => [
        ...o,
        "每次处置余力−1；判断不当额外损失3",
      ])
    : {
        alchemy: [
          ["heat", "添火", "拨炭开风口"],
          ["coolFire", "收小炉口", "掩住风口，让炭火回落"],
          ["extract", "析出主药精华", "沿芝片边缘引出白髓"],
          ["blend", "调和辅药", "用药匙将两股药液合拢"],
          ["condense", "收拢成丹", "倾匙，将丹珠收入瓶中"],
        ],
        relic: [
          ["circulate", "整股破禁", "灵息贯入相连的封纹，可以一气揭下两重"],
          ["spread", "沿纹慢解", "从纹路边缘缓缓引开灵光"],
          ["ease", "疏导阵压", "阵压−3、灵息−1"],
          ...(crossedSeal(w.value) ? [["wash", "草汁润纹", "捻碎两株灵草，将药汁滴入细缝"]] : []),
        ],
        circulation: [
          ["circulate", "整股行气", "周天+2、脉压+2、灵息−2"],
          ["spread", "分股行气", "周天+1、脉压+1、灵息−1"],
          ["ease", "舒缓经脉", "脉压−3、灵息−1"],
        ],
        herb: [
          ["brace", "布绳护根", "灵流−1、余力−1"],
          ["discern", "辨流引隙", "神识8；灵流归零、余力−2"],
          ["wash", "药液缓流", "灵草2；灵流归零、余力−2"],
          [
            "harvest",
            "循根采取",
            "灵流不高于1时保住一段；余力−1、灵流+1，强采额外损失3余力",
          ],
        ],
        herbs: [
          ["discern", "辨明寒热", "核验病情，余力−1"],
          ["wash", "澄清药液", "核验药性，余力−1"],
          ["treat", "按症施药", "核验后治好一人，余力−1；未核验额外损失3"],
          ["rush", "整包分药", "未辨药性，可能误治"],
        ],
        watch: [
          ["discern", "辨认路标", "核验下一段路，余力−1"],
          ["brace", "护灯照路", "稳住灯火，余力−1"],
          ["escort", "领队越坡", "核验后通过一段，余力−1；盲走额外损失3"],
          ["rush", "催队赶路", "山风未稳，容易失散"],
        ],
        copy: [
          ["discern", "核对原签", "查清出处，余力−1"],
          ["compare", "校正异文", "查证后完成一处，余力−1；误抄额外损失3"],
          ["rush", "凭记忆誊写", "错字会混入后文"],
        ],
      }[w.value.kind],
);
function act(id: string) {
  const action = `cultivation:${id}` as CultivationAction;
  if (!props.busy && !cultivationQuote(props.game, action).error)
    emit("act", { type: "qiJourney", action });
}
const reason = (id: string) =>
  cultivationQuote(props.game, `cultivation:${id}` as CultivationAction).error;
</script>
<template>
  <NarrativeStage
    :title="title"
    :image="image"
    :stage-key="'practice-' + w.kind"
    :goal="
      w.kind === 'alchemy'
        ? '药笺上写着：“芝吐白髓，二液牵丝，金珠断尾。”'
        : w.kind === 'relic'
          ? '保住丹匣，剥离六重封纹；阵压达到5便会失手。'
          : w.kind === 'circulation'
            ? '贯通小周天，脉压达到5便会散功。'
            : w.kind === 'herb'
              ? '护住三段主根，再将玉髓芝收入药匣。'
              : '完成眼前事务，验收后才有报酬。'
    "
    :hotspots="[
      {
        id: 'work',
        label:
          w.kind === 'circulation'
            ? '经脉与灵息'
            : w.kind === 'relic'
              ? '察看匣纹'
              : w.kind === 'herb'
              ? '玉髓芝与地脉'
              : w.kind === 'alchemy' ? '查看丹炉'
                : w.kind === 'herbs' ? '看药碗与药签' : w.kind === 'watch' ? '看引路灯与山路' : '查看案上的校本',
        x: w.kind === 'relic' ? 48 : 57,
        y: w.kind === 'alchemy' ? 73 : w.kind === 'relic' ? 68 : 55,
      },
    ]"
    :active="active"
    @select="active = $event"
    @close="active = ''"
  >
    <template #world>
      <CharacterSprite
        class="actor"
        :character="heroArt(game.social.gender, game.realm)"
        :pose="w.kind === 'circulation' ? 'meditate' : 'idle'"
        :facing="1"
        :label="game.name"
      />
      <PillFurnace v-if="furnace" :work="w" />
      <div v-else
        class="practice-object"
        :class="[w.kind, { crossed: crossedSeal(w) }]"
        :style="{ '--pressure': w.pressure }"
        aria-hidden="true"
      >
        <i v-for="n in 6" :key="n" :class="{ lit: n <= w.progress }"></i
        ><img
          v-if="w.kind === 'herb'"
          class="object-art"
          src="/art/qi-progression/dew-herb.webp"
          alt=""
        /><img
          v-if="w.kind === 'watch'"
          class="object-art"
          src="/art/items/spirit-lantern.webp"
          alt=""
        /><img
          v-if="w.kind === 'copy'"
          class="object-art"
          src="/art/items/manual-herb.webp"
          alt=""
        /><span>{{
          w.kind === "relic"
              ? "封丹石匣"
              : w.kind === "herb"
                ? "玉髓芝"
                : w.kind === "circulation"
                  ? "小周天"
                  : w.kind === "watch"
                    ? "引路灯"
                    : w.kind === "copy"
                      ? "原签与校本"
                      : "药碗与药签"
        }}</span>
      </div>
    </template>
    <p class="state" role="status">{{ state }}</p>
    <p v-if="furnace" class="situation" aria-live="polite">{{ situation }}</p>
    <p>{{ game.qiJourney.cultivation.last }}</p>
    <p v-if="!furnace" class="situation">{{ situation }}</p>
    <div class="actions">
      <button
        v-for="o in options"
        :key="o[0]"
        :disabled="busy || !!reason(o[0]!)"
        @click="act(o[0]!)"
      >
        {{ o[1] }}<small>{{ reason(o[0]!) || o[2] }}</small>
      </button>
    </div>
    <button :disabled="busy" @click="act('withdraw')">
      收手退回 · 已用物资与年月不退
    </button>
  </NarrativeStage>
</template>
<style scoped>
.actor.character-sprite {
  position: absolute;
  left: 21%;
  bottom: 10%;
  height: 43%;
  aspect-ratio: 427 / 640;
}
.practice-object {
  position: absolute;
  left: 46%;
  bottom: 27%;
  width: 210px;
  height: 170px;
  border: 1px solid #b8c7a8;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #16342b99;
  box-shadow: 0 0 calc(12px + var(--pressure) * 8px) #d6a25366;
}
.practice-object i {
  height: 14px;
  width: 14px;
  border: 1px solid #a7c9b1;
  border-radius: 50%;
}
.practice-object.crossed i:nth-child(3), .practice-object.crossed i:nth-child(4) {
  border-radius: 2px; transform: rotate(45deg); border-color: #f1c787;
}
.practice-object.crossed i:nth-child(4) { margin-left: -12px; }
.practice-object i.lit {
  background: #eed189;
  box-shadow: 0 0 12px #eed189;
}
.practice-object span {
  position: absolute;
  bottom: 20px;
  color: #fff1c8;
}
.object-art {
  position: absolute;
  width: 100px;
  height: 100px;
  object-fit: contain;
  top: 0;
}
.state {
  font-size: 18px;
  color: #ffe1a3;
}
.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 12px 0;
}
.actions button {
  padding: 12px;
  white-space: normal;
}
.actions small {
  display: block;
  margin-top: 6px;
}
</style>
