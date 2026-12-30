<script setup lang="ts">
import { usePeerArt } from "../../presentation/use-peer-art";
const outfit = usePeerArt();
import { useSceneBackdrop } from "../../presentation/scene-backdrop";
import SpecialConversation from "../../presentation/dialogue/SpecialConversation.vue";
import { computed, ref } from "vue";
import type { Intent, State } from "../../world";
import { visitPoseAtlas, visitPoseFrames } from "../../friend-journey/visit-poses";
import { reunionAvailable } from "../../golden-reunion";
import { ferryLandscape } from "../../world-revisits/landscapes";
import { discoveries, lampError, lampPartner, mooring, type LampAction } from "./case";
import { powerText, scenes, type Beat } from "./story";
import { fleetHerbs, mirrorSense } from "./record";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: []; reunion: [] }>();
const r = computed(() => props.game.outerSea.lamp);
const gate = ref(false),
  practice = ref(false),
  page = ref(0);
const flash = ref<Beat>();
const lines = computed(() => scenes(props.game, gate.value, practice.value));
const current = computed(() => flash.value ?? lines.value[page.value] ?? lines.value[0]!);
const speaking = computed(() => ["闻苇", "苏婉宁", "顾沧遥", "叶问苓"].includes(current.value[0]));
const more = computed(() => !!flash.value || page.value < lines.value.length - 1);
const below = computed(() => !!r.value?.heard && !r.value.hearing && (!r.value.evidence || page.value < 2));
const backdrop = computed(() => below.value ? "/art/return-lamp/station.webp" : ferryLandscape(props.game));
useSceneBackdrop(() => backdrop.value);
const su = computed(
  () =>
    below.value &&
    !r.value?.evidence &&
    lampPartner(props.game) === "su" &&
    (!r.value?.rescue || r.value.partner === "su"),
);
const danger = computed(() => gate.value && !r.value?.rescue);
const partner = computed(() => (su.value ? "苏婉宁" : "闻苇"));
const ready = computed(() => !props.busy && !more.value);
function next() {
  if (flash.value) flash.value = undefined;
  else page.value++;
}
function choose(action: LampAction) {
  if (!ready.value) return;
  const error = lampError(props.game, action);
  if (error) {
    flash.value = ["水边", error];
    return;
  }
  gate.value = practice.value = false;
  page.value = 0;
  if (action === "learn") flash.value = ["悟得回澜劲", discoveries.learn + powerText];
  emit("act", { type: "lamp", action });
}
function inspect(action: "seal" | "rope" | "develop") {
  if (action === "develop" && !r.value?.rescue)
    flash.value = ["蚌镜", "两枚铜钉间还绞着一点红丝。镜子里，闸口的水一涨一落。"];
  else if (action !== "develop" && r.value?.[action])
    flash.value = [action === "seal" ? "印匣" : "绳桩", discoveries[action]];
  else choose(action);
}
function begin(where: "gate" | "practice") {
  gate.value = where === "gate";
  practice.value = where === "practice";
  page.value = 0;
}
</script>
<template>
  <section
    class="narrative-stage inspecting lamp-scene"
    :class="{ below, danger }"
    :style="{ '--place': 'url(' + backdrop + ')' }"
    aria-label="洄灯驿旧案"
  >
    <header>
      <b>{{ below ? "洄 灯 驿" : "外 海 古 渡" }}</b
      >　·　第七道结
    </header>
    <button class="back" :disabled="busy" @click="emit('close')">{{ danger ? "暂退至探闸前" : "回到渡口" }}</button>
    <img
      v-if="r && !practice"
      class="wen"
      :class="{ caught: danger && !su }"
      src="/art/return-lamp/wen-wei.webp"
      alt="闻苇"
    />
    <img
      v-if="r?.evidence && !below && !practice"
      class="gu"
      :src="outfit(r.verdict ? '叶问苓' : '顾沧遥') ?? (r.verdict ? '/art/outer-sea/ye-wenling.webp' : '/art/outer-sea/gu-cangyao.webp')"
      :style="{ transform: outfit(r.verdict ? '叶问苓' : '顾沧遥') ? 'translateX(-50%) scaleX(-1)' : undefined }"
      :alt="r.verdict ? '叶问苓' : '顾沧遥'"
    />
    <svg v-if="su" class="su" :class="{ caught: danger }" viewBox="0 0 440 724" aria-label="苏婉宁" role="img">
      <image v-if="outfit('苏婉宁')" :href="outfit('苏婉宁', danger ? 'ready' : 'brush')"
        width="440" height="724" transform="translate(440 0) scale(-1 1)" preserveAspectRatio="xMidYMax meet" />
      <image v-else
        :href="visitPoseAtlas"
        :x="-visitPoseFrames[danger || r?.rescue === 'haul' ? 'injured' : 'trace'].x"
        width="2172"
        height="724"
      />
    </svg>
    <div v-if="danger" class="flood"><i v-if="page" aria-hidden="true">笃　笃　　笃</i></div>
    <template v-if="!r">
      <button
        v-for="side of ['west', 'east'] as const"
        :key="side"
        class="glint object"
        :class="[side, { loose: mooring(game) !== side }]"
        :disabled="!ready"
        @click="choose(side)"
      >
        <span>{{ side === "west" ? "西" : "东" }}桩 · {{ mooring(game) === side ? "红影不动" : "红影随波" }}</span>
      </button>
    </template>
    <template v-if="below && !danger && !r?.evidence && ready">
      <button class="object seal" @click="inspect('seal')"><span>柜上朱印</span></button>
      <button class="object rope" @click="inspect('rope')"><span>绳桩</span></button>
      <button class="object mirror" @click="inspect('develop')"><span>蚌镜</span></button>
      <button v-if="r?.seal && r.rope && !r.rescue" class="object hatch" @click="begin('gate')">
        <span>与{{ partner }}探闸</span>
      </button>
    </template>
    <SpecialConversation :speaker-x="current[0] === '闻苇' ? 79 : current[0] === '苏婉宁' ? 37 : 26" :speaker="speaking ? current[0] : undefined" :title="speaking ? undefined : current[0]" :speech="current[1]">
      <div class="answers conversation-actions" v-if="!busy">
        <button v-if="more" @click="next">{{ flash ? "收回手" : "继续　›" }}</button>
        <template v-else-if="r">
          <button v-if="!r.heard" @click="choose('hear')">随闻苇下石阶</button>
          <button
            v-else-if="
              !danger &&
              !r.rescue &&
              reunionAvailable(game) &&
              ['none', 'invited'].includes(game.goldenStory.reunion.stage)
            "
            @click="emit('reunion')"
          >
            先去侧堤会苏婉宁
          </button>
          <template v-else-if="danger">
            <button @click="choose('haul')">抓紧主索，往回拉</button>
            <button @click="choose('slack')">顺着第三响送出半尺</button>
          </template>
          <template v-else-if="r.evidence && !r.hearing">
            <button @click="choose('question')">请船工先出去，听他亲口说</button>
            <button @click="choose('charge')">把底联摊在众人面前</button>
          </template>
          <template v-else-if="r.hearing && !r.verdict">
            <button @click="choose('public')">携底联去渡堂改册</button>
            <button @click="choose('family')">把原件交给闻母，逐户送手书</button>
          </template>
          <template v-else-if="practice">
            <button @click="flash = ['潮桩', '你迎着潮头用力，绳结勒进掌心。水退了，桩上没留半点痕迹。']">
              迎头硬挡
            </button>
            <button @click="choose('learn')">先松腕，借回水翻掌</button>
          </template>
          <template v-else-if="r.verdict">
            <template v-if="!r.mirror">
              <small class="mirror-detail">下月生效。选船灯，古渡购草原价每份多得 {{ fleetHerbs }} 株。选掌镜，在潮隙深廊顺退潮辨潮时神识 +{{ mirrorSense }}。</small>
              <button @click="choose('fleet')">留给夜航药船</button>
              <button @click="choose('glass')">请叶问苓磨成掌镜</button>
            </template>
            <button v-if="!r.learned" @click="begin('practice')">在潮桩上试劲</button>
            <button v-if="r.learned && r.mirror" @click="emit('close')">收功离岸</button>
          </template>
        </template>
      </div>
    </SpecialConversation>
  </section>
</template>
<style scoped src="./lamp.css"></style>
