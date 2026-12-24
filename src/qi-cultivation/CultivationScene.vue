<script setup lang="ts">
import { formatStones } from "../economy/stones";
import RealmField from "../presentation/RealmField.vue";
import { daoForms } from "../golden-core/lineage";
import { escortSeal } from "./escort-seal";
import { sealKnot } from "./pouch-knot";
import { rootOptions, rootTarget } from "./herb";
import ThreadDiagram from "./ThreadDiagram.vue";
import MeridianCurrent from "./MeridianCurrent.vue";
import PillFurnace from "./PillFurnace.vue";
import SealedPillCase from "./SealedPillCase.vue";
import { shoulderCurrent } from "./road-insight";
import { furnaceSigns } from "./pill-furnace";
import { crossedSeal, sealClue } from "./relic-seal";
import { dutyCase, sectService } from "./sect-service";
import { dutyOptions, isDuty } from "./duties";
import { computed, ref } from "vue";
import type { State, Intent } from "../core";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { heroArt } from "../presentation/art";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { cultivationQuote, type CultivationAction } from "./rules";
const props = defineProps<{ game: State; busy: boolean; headingId?: string }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const w = computed(() => props.game.qiJourney.cultivation.work);
// At the sealed platform the pending event exists before the player enters the formation.
const kind = computed(() => w.value?.kind ?? "relic");
const physicalProp = computed(() => ["alchemy", "herb", "relic"].includes(kind.value));
const active = ref(physicalProp.value ? "" : "work");
const service = computed(() => isDuty(kind.value) ? sectService(props.game.realm, kind.value) : undefined);
const title = computed(
  () => service.value ? service.value.name + (props.game.realm === 2 && props.game.daoLineage ? " · " + daoForms[props.game.daoLineage.form].name : "") :
    ({
      alchemy: "丹炉 · 筑基丹行炉",
      circulation: "洞府 · 小周天行功",
      relic: "青石遗府 · 封丹石台",
      herb: "青石药脉 · 玉髓芝",
      herbs: "山下药舍 · 辨药施治",
      watch: "听松夜路 · 护灯引路",
      copy: "藏卷阁 · 校勘旧卷",
    })[kind.value],
);
const image = computed(() => service.value ? `/art/realm-actions/${service.value.site}.webp` :
  ["herb", "relic"].includes(kind.value)
    ? "/art/qi-progression/qingshi-inner-platform.webp"
    : kind.value === "watch"
      ? "/scenes/mist-path.jpg"
      : kind.value === "circulation"
        ? "/scenes/moon-terrace.png"
        : kind.value === "copy"
          ? "/art/foundation-journey/inheritance-room.webp"
          : "/scenes/apothecary.jpg",
);
const furnace = computed(() => w.value?.kind === "alchemy" ? furnaceSigns(w.value) : null);
const crossed = computed(() => !!w.value && crossedSeal(w.value));
const knot = computed(() => sealKnot(props.game));
const inspected = ref<number>();
const inspecting = computed(() => !!knot.value && inspected.value === w.value?.turn);
function selectWork(id: string) {
  active.value = id;
  if (knot.value) inspected.value = w.value?.turn;
}
const seal = computed(() => escortSeal(props.game));
const current = computed(() => shoulderCurrent(props.game));
const rootClue = computed(() => (w.value?.pressure ?? 0) > 1
  ? "石缝里的水一阵阵上涌，芝草的细根被扯得笔直。"
  : "水贴着石缝慢慢淌过，芝草的细根松了下来。");
const sealHint = computed(() => crossed.value
  ? "丹匣一角有两道封纹交叠，下面透出一线光。"
  : w.value?.progress ? "丹匣上几道刻痕已暗，余下的纹光仍沿匣盖游走。" : "六重封纹扣住丹匣，一线微光沿着匣盖游走。");
const state = computed(() =>
  !w.value ? "" : w.value.kind === "alchemy"
    ? `${furnace.value!.name} · ${furnace.value!.fire} · 炉中余力 ${w.value.vigor}`
    : ["circulation", "relic"].includes(w.value.kind)
      ? `${w.value.kind === "relic" ? "封纹" : "周天"} ${w.value.progress}/6 · ${w.value.kind === "relic" ? "阵压" : "脉压"} ${w.value.pressure}/5 · 灵息 ${w.value.vigor}`
      : w.value.kind === "herb"
        ? `完整根段 ${w.value.progress}/${rootTarget} · 地下灵流 ${w.value.pressure} · 护持余力 ${w.value.vigor}`
        : `已办妥 ${w.value.progress}/3 · 余力 ${w.value.vigor} · ${service.value ? "处置 −1，误判另扣 3" : "请据现场决定处置"}`,
);
const situation = computed(() =>
  !w.value ? "石台上的六重封纹依次亮起，纹光沿着匣沿绕回原处。" : isDuty(w.value.kind)
    ? dutyCase(props.game.realm, w.value.kind, w.value.pressure).clue
    : w.value.kind === "relic" ? sealClue(w.value, props.game.memories.crossing)
      : w.value.kind === "herb" ? rootClue.value : furnace.value?.liquid ?? "",
);
const options = computed(() =>
  !w.value ? [["relic", "屏息入阵 · 亲手解开封丹阵", "共六重。阵压到 5 或灵息耗尽会受伤"]] : isDuty(w.value.kind)
    ? (service.value?.options ?? dutyOptions[w.value.kind]).map((o) => [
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
          ...(seal.value ? [["escortSeal", seal.value.name, seal.value.hint]] : []),
          ["circulate", "整股破禁", crossed.value ? "两股灵息会相撞" : "解两重，阵压 +2，灵息 −2"],
          ["spread", "沿纹慢解", crossed.value ? "从底下引开暗纹" : "解一重，阵压 +1，灵息 −1"],
          ["ease", "疏导阵压", "阵压−3、灵息−1"],
          ...(crossed.value ? [["wash", "草汁润纹", "用灵草 2 株润开细缝"]] : []),
        ],
        circulation: [
          ["circulate", "整股行气", "周天+2、脉压+2、灵息−2"],
          ["spread", "分股行气", "周天+1、脉压+1、灵息−1"],
          ["ease", "舒缓经脉", "脉压−3、灵息−1"],
          ...(current.value ? [["channelCurrent", current.value.name,
            `周天+${current.value.progress}、脉压−${current.value.relief}、灵息−${current.value.cost}`]] : []),
        ],
        herb: w.value.kind === "herb" ? rootOptions(w.value) : [],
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
    :class="{ 'service-stage': !!service, 'cultivation-prop-field': physicalProp || kind === 'circulation' }"
    :title="title"
    :heading-id="headingId"
    :image="image"
    :stage-key="'practice-' + kind"
    :goal="
      furnace
        ? furnace.liquid
        : kind === 'relic'
          ? sealHint
          : kind === 'circulation'
            ? (current ? current.hint + '脉压到5会散功。' : '贯通小周天，脉压达到5便会散功。')
            : kind === 'herb'
              ? rootClue
              : service ? '细察三处异状，再决定如何运转灵力。' : '完成眼前事务，验收后才有报酬。'
    "
    :hotspots="[
      {
        id: 'work',
        label:
          kind === 'circulation'
            ? '经脉与灵息'
            : kind === 'relic'
              ? (knot ? '察看匣角的活结' : '查看丹匣封纹')
              : kind === 'herb'
              ? '查看玉髓芝根脉'
              : kind === 'alchemy' ? '查看丹炉'
                : service ? '查看' + service.object : kind === 'herbs' ? '看药碗与药签' : kind === 'watch' ? '看引路灯与山路' : '查看案上的校本',
        x: kind === 'relic' ? 43 : kind === 'circulation' ? 47 : physicalProp ? 48 : service ? 62 : 57,
        y: kind === 'circulation' ? 60 : kind === 'herb' ? 75 : physicalProp ? 68 : service ? 72 : 55,
      },
    ]"
    :active="active"
    @select="selectWork"
    @close="active = ''"
  >
    <template v-if="physicalProp || kind === 'circulation'" #prop-work>
      <MeridianCurrent v-if="kind === 'circulation' && w" class="prop-art" :work="w" :current="!!current" />
      <PillFurnace v-else-if="kind === 'alchemy' && w" class="prop-art" :work="w" />
      <SealedPillCase v-else-if="kind === 'relic'" class="prop-art" :loosened="w?.progress ?? 0" :crossed="crossed" :left-loose="knot?.leftLoose ?? null" />
      <img v-else class="jade-herb prop-art" src="/art/scene2d/valley-herb-roots.webp" alt="" />
    </template>
    <template v-if="furnace" #notes><p>药笺上写着：“芝吐白髓，二液牵丝，金珠断尾。”</p></template>
    <template #world>
      <CharacterSprite
        class="actor"
        :character="heroArt(game)"
        :pose="kind === 'circulation' ? 'meditate' : service && w?.turn ? 'guard' : 'idle'"
        :facing="1"
        :label="game.name"
      />
      <RealmField v-if="service && w" :site="service.site" :phase="w.pressure"
        :serial="w.turn" :progress="w.progress" :playing="!busy"/>
      <div v-else-if="w && isDuty(w.kind)"
        class="practice-object"
        :class="w.kind"
        :style="{ '--pressure': w.pressure }"
        aria-hidden="true"
      >
        <i v-for="n in 6" :key="n" :class="{ lit: n <= w.progress }"></i
        ><img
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
          w.kind === "watch"
              ? "引路灯"
              : w.kind === "copy" ? "原签与校本" : "药碗与药签"
        }}</span>
      </div>
    </template>
    <p v-if="service && w && !w.turn" class="last-step">{{ game.qiJourney.cultivation.last }} 已用一月，办妥后山门拨给灵石 {{ formatStones(service.income) }}。</p>
    <p v-if="state" class="state" role="status">{{ state }}</p>
    <template v-if="knot && inspecting">
      <ThreadDiagram :left-loose="knot.leftLoose" />
      <p>{{ knot.sign }}这双环和青线药囊里的一模一样。</p>
      <p class="risk">抽线耗灵息 2。{{ knot.danger }}</p>
      <div class="actions" :class="{ service }">
        <button :disabled="busy || !!reason('pullLeft')" @click="act('pullLeft')">抽左线</button>
        <button :disabled="busy || !!reason('pullRight')" @click="act('pullRight')">抽右线</button>
      </div>
      <button @click="inspected = undefined">放下线头，照旧解封</button>
    </template>
    <template v-else>
      <p v-if="physicalProp" class="situation" aria-live="polite">{{ situation }}</p>
      <p v-if="kind === 'circulation'" class="risk">脉压满 5 或灵息耗尽，都会散功受伤。</p>
      <p v-if="w && (!service || w.turn > 0)" class="last-step" aria-live="polite">{{ current?.hint || game.qiJourney.cultivation.last }}</p>
      <p v-if="!physicalProp && situation" class="situation">{{ situation }}</p>
      <div class="actions" :class="{ service }">
        <button
          v-for="o in options"
          :key="o[0]"
          :class="{ recalled: o[0] === 'channelCurrent' || o[0] === 'escortSeal' }"
          :disabled="busy || !!reason(o[0]!)"
          @click="act(o[0]!)"
        >
          {{ o[1] }}<small v-if="!service || reason(o[0]!)">{{ reason(o[0]!) || o[2] }}</small>
        </button>
      </div>
      <button v-if="knot" class="inspect-knot" :disabled="busy" @click="selectWork('work')">
        察看匣角垂下的两根细线
      </button>
    </template>
    <button :disabled="busy" @click="act('withdraw')">
      <template v-if="kind === 'relic'">
        {{ w ? '收手退回' : '退出遗府 · 丹药未取' }}
        <small>{{ game.story.choice === 'missed' ? '下次可独自再来，须从头解封。' : '陆迟将独行，失去护法机会。下次可独自再来。' }}</small>
      </template>
      <template v-else>收手退回 · 已用物资与年月不退</template>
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
[data-stage="practice-circulation"] .last-step { min-height: 3.3em; }
[data-stage="practice-circulation"] .actions { margin: 0; }
.service-stage { --story-inspector-max-height: max(280px,calc(100dvh - 292px)); }
.service-stage :deep(.narrative-inspector .inspector-actions > p) {line-height:1.42}
.service-stage :deep(.narrative-inspector .inspector-actions > button) {padding-block:6px; min-height:36px}
.actions.service { margin: 0; gap: 5px; }
.actions.service button { min-height: 36px; padding: 6px; margin: 0; }
.risk { color: #e7c3a0; }
button.inspect-knot { color:#c6ebdb; border-style:dashed; }
.actions button.recalled { background: #20534a; border-color: #96daca; }
.practice-object i {
  height: 14px;
  width: 14px;
  border: 1px solid #a7c9b1;
  border-radius: 50%;
}
.jade-herb {
  display: block;
  width: clamp(86px, 10vw, 140px);
  height: auto;
  filter: drop-shadow(1px 3px 2px #192117a8);
}
.cultivation-prop-field :deep(button.narrative-hotspot.prop-point) {
  padding: 0;
  border: 0;
  background: transparent;
}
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
/* The stone case is a modal with no HUD above its inspector. */
@media (min-width: 901px) {
  [data-stage="practice-relic"] :deep(.narrative-inspector:not(.narrative-notes)) {
    top: 16px;
    bottom: 16px;
    right: 16px;
    width: min(560px, 45%);
    padding: 16px 20px;
  }
  [data-stage="practice-relic"] :deep(.inspector-actions) { gap: 6px; }
  [data-stage="practice-relic"] .actions { margin: 2px 0; }
  [data-stage="practice-relic"] .actions button { margin: 0; padding: 8px 10px; }
}
@media (max-width: 600px) {
  :is([data-stage="practice-herb"], [data-stage="practice-relic"]) .actor.character-sprite {
    left: 7%;
  }
  .story-location > .narrative-stage.cultivation-prop-field {
    min-height: max(440px, calc(100dvh - 210px));
  }
  .cultivation-prop-field :deep([data-hotspot="work"]) {
    margin-left: 19%;
    margin-top: 5%;
  }
}
</style>
