<script setup lang="ts">
import { usePeerArt } from "../../presentation/use-peer-art";
const outfit = usePeerArt();
import SpecialConversation from "../../presentation/dialogue/SpecialConversation.vue";
import { computed, ref } from "vue";
import type { State, Intent } from "../../core";
import { snowLines, type Line } from "./story";
import { snowError, type SnowAction } from "./rules";
import type { Imprint } from "./record";
import { technique } from "./combat";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const r = computed(() => props.game.conclave.snowCase);
const harbor = computed(() => props.game.lizhao.location === "harbor");
const snow = computed(() => !!r.value && !harbor.value);
const page = ref(0);
const flash = ref<Line>();
const study = ref<Imprint>();
const lines = computed(() => snowLines(props.game, harbor.value));
const current = computed<Line>(() => {
  if (flash.value) return flash.value;
  if (study.value === "trail")
    return ["月门残影", "方砚侧身一晃，两道影子分向左右。左边白衣翻飞，右边一蓬雪从补过的鞋尖上抖落。"];
  if (study.value === "pulse")
    return ["药房残影", "玉中那只手轻轻一颤。贺崇一指按住腕间，等那口微弱的气自己回转，才落下第二指。"];
  return lines.value[page.value] ?? lines.value[0]!;
});
const speaking = computed(() => ["阮芷", "贺崇 · 旧声", "方砚 · 旧声"].includes(current.value[0]));
const more = computed(() => !!flash.value || (!study.value && page.value < lines.value.length - 1));
function next() {
  if (flash.value) flash.value = undefined;
  else page.value++;
}
function act(action: SnowAction) {
  if (props.busy || more.value) return;
  const error = snowError(props.game, action);
  if (error) {
    flash.value = ["雪痕", error];
    return;
  }
  page.value = 0;
  study.value = undefined;
  emit("act", { type: "snowCase", action });
}
const footprint = (i: number, deep: boolean) => ({
  left: (deep ? 82 - 6.4 * i : 16 + 6.4 * i) + "%",
  top: 67 + Math.sin((i * Math.PI) / 10) * 7 + (i % 2 ? 1 : -1) + (deep ? 0 : 4) + "%",
  transform: `translate(-50%,-50%) rotate(${deep ? -94 : 86}deg) skew(-12deg)`,
});
</script>
<template>
  <section class="narrative-stage inspecting snow-yard" :class="{ snow, harbor }" aria-label="雪院旧影">
    <div class="place">
      {{ harbor ? "离照港　·　旧鞋归舟" : snow ? "照玄留影　·　贺家雪院" : "诸宗会谷　·　空药箱" }}
    </div>
    <button class="leave" :disabled="busy" @click="emit('close')">{{ harbor ? "回到港口" : "回到会谷" }}</button>
    <template v-if="snow">
      <div
        v-for="deep of [true, false]"
        :key="String(deep)"
        class="tracks"
        :class="{ deep, following: study === 'trail' && !deep }"
        aria-hidden="true"
      >
        <i v-for="n in 11" :key="n" :style="footprint(n - 1, deep)" />
      </div>
      <img
        v-if="study === 'pulse' || (r?.witnessed && !r?.art && page === 1 && !study)"
        class="old"
        src="/art/secret-pact/he-chong-field-v1.webp"
        alt="贺崇的留影"
      />
    </template>
    <img
      v-if="!snow || (!study && (!r?.witnessed || page >= 3 || r.art))"
      class="ruan"
      :src="outfit('阮芷') ?? '/art/shadow-trail/ruan-zhi.webp'"
      alt="阮芷提着师父的药箱"
    />
    <template v-if="snow && r && !r.witnessed && !more && !busy">
      <button v-if="!r.cloth" class="object cloth" @click="act('cloth')"><span>药架白布</span></button>
      <button v-if="!r.prints" class="object steps" @click="act('prints')"><span>蹲下看脚印</span></button>
      <template v-if="r.cloth && r.prints">
        <button class="object room" @click="act('room')"><span>追进药房</span></button>
        <button class="object gate" @click="act('gate')"><span>追出月门</span></button>
      </template>
    </template>
    <SpecialConversation :speaker-x="current[0] === '贺崇 · 旧声' ? 26 : snow ? 67 : 72" :speaker="speaking ? current[0] : undefined" :title="speaking ? undefined : current[0]" :speech="current[1]">
      <div class="answers conversation-actions" v-if="!busy">
        <button v-if="more" @click="next">{{ flash ? "再看一眼" : "继续　›" }}</button>
        <template v-else-if="harbor">
          <button v-if="r?.answer" @click="emit('close')">辞别阮芷</button>
          <template v-else>
            <button @click="act('sign')">
              {{ game.secretPact.aggressor === "player" ? "连同自己毁约那一页，落名作证" : "在赔罪书上作证" }}
            </button>
            <button @click="act('silent')">把笔递还给她</button>
          </template>
        </template>
        <button v-else-if="!r" @click="act('open')">照亮箱底的裂玉</button>
        <button v-else-if="r.art" @click="emit('close')">合上药箱</button>
        <template v-else-if="study === 'trail'">
          <button @click="flash = ['空影', '衣摆飘过积雪，没有压下半个脚印。']">追左边衣影</button>
          <button @click="act('trail')">循右边落雪追身</button>
        </template>
        <template v-else-if="study === 'pulse'">
          <button @click="act('pulse')">守住这口气，等它回转</button>
          <button @click="flash = ['散气', '第二指落得太早，那口气还没接上。']">两指齐下</button>
        </template>
        <template v-else-if="r.witnessed">
          <button v-for="art of ['trail', 'pulse'] as const" :key="art" class="art" @click="study = art">
            {{ art === "trail" ? "追出月门" : "留在药房" }} · {{ technique[art].name }}
            <small>{{ technique[art].rule }}</small>
          </button>
        </template>
      </div>
      <small v-if="r?.witnessed && !r.art && !study && !more"
        >在会谷与人切磋，或在伏潮湾迎战韩砺舟时都能用。悟成一式，另一段影像便会消散。</small
      >
    </SpecialConversation>
  </section>
</template>
<style src="./snow.css" scoped></style>
