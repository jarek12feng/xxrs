<script setup lang="ts">
import { usePeerArt } from "../../presentation/use-peer-art";
const outfit = usePeerArt();
import { returningTideHall } from "../../presentation/realm-landscapes";
import SpecialConversation from "../../presentation/dialogue/SpecialConversation.vue";
import { useSceneBackdrop } from "../../presentation/scene-backdrop";
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../../core";
import { keeper, type BellMove } from "./bell";
import { bellLines, bellReceipt } from "./bell-story";
import { bellRule } from "./bell-combat";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const b = computed(() => props.game.conclave.bell!);
const backdrop = computed(() => b.value.trace ? "/art/bell-grotto/landing.webp" : returningTideHall(props.game.conclave.depth));
useSceneBackdrop(() => backdrop.value);
const k = computed(() => keeper(props.game));
const lines = computed(() => bellLines(props.game));
const page = ref(0);
const flash = ref<string>("");
const listening = ref(false);
const current = computed(() =>
  flash.value
    ? ["回声", flash.value]
    : listening.value
      ? [
          "钟影",
          "水漫过第一阶时，裂口没入倒影。水往下退，三道波纹先后撞向船头。何时沉下心神？",
        ]
      : (lines.value[page.value] ?? lines.value[0]!),
);
const speaking = computed(() => current.value[0] === "贺崇" || current.value[0] === "水下 · 槐娘的声音");
const more = computed(
  () => !!flash.value || page.value + 1 < lines.value.length,
);
const exploring = computed(() => b.value.trace && !b.value.listen);
const seen = computed(() => b.value.tide && b.value.skiff);
const low = computed(
  () => exploring.value && seen.value && !flash.value && !more.value,
);
watch(b, (next, prev) => {
  if (!next || !prev) return;
  page.value = 0;
  listening.value = false;
  flash.value = "";
  if (next.tide && !prev.tide && next.skiff) page.value = 1;
});
function act(action: BellMove) {
  if (!props.busy) emit("act", { type: "rivalDebt", action });
}
function next() {
  if (flash.value) flash.value = "";
  else page.value++;
}
</script>
<template>
  <section
    class="narrative-stage inspecting bell-scene"
    :class="{ cave: b.trace }"
    :style="{ '--place': 'url(' + backdrop + ')' }"
    aria-label="归潮传承"
  >
    <h3>{{ b.trace ? "沉钟洞府　·　第四舟" : "归潮深殿　·　传法石龛" }}</h3>
    <button class="leave" :disabled="busy" @click="$emit('close')">
      回到阵枢
    </button>
    <img
      v-if="
        !b.choice &&
        (k === 'both' ||
          (b.listen && page >= 2) ||
          (!b.trace && current[0] === '贺崇'))
      "
      class="he"
      :src="outfit('贺崇') ?? '/art/secret-pact/he-chong-field-v1.webp'"
      alt="贺崇"
    />
    <img
      v-if="!b.trace && k !== 'he'"
      class="pearl"
      src="/art/golden-artifact/spirit-pearl.webp"
      alt="定神珠"
    />
    <template v-if="exploring && !flash && !busy && !listening">
      <button
        class="spot boat"
        @click="b.skiff ? (flash = bellReceipt.skiff) : act('skiff')"
      >
        {{ b.skiff ? "再看船底" : "翻看船舷" }}
      </button>
      <button
        class="spot steps"
        @click="b.tide ? (flash = bellReceipt.tide) : act('tide')"
      >
        {{ b.tide ? "再看白痕" : "察看石阶" }}
      </button>
      <button
        class="spot chime"
        @click="
          flash = seen
            ? '岸上响了一声，惊散了水里的倒影。钟上的裂缝里积着厚厚的灰。'
            : '钟舌已经锈死。沿着红绳看去，船头的灯晃了一下。'
        "
      >
        牵岸上钟绳
      </button>
      <button v-if="low" class="spot pool" @click="listening = true">
        水中钟影
      </button>
    </template>
    <SpecialConversation :speaker-x="b.trace ? 33 : 80" :speaker="speaking ? current[0] : undefined" :title="speaking ? undefined : current[0]" :speech="current[1]">
      <div v-if="!busy" class="choices conversation-actions">
        <button v-if="more" @click="next">
          {{ flash ? "再看一眼" : "继续　›" }}
        </button>
        <button v-else-if="b.choice" @click="$emit('close')">
          回到照神阵枢
        </button>
        <template v-else-if="listening">
          <button
            @click="
              listening = false;
              flash = '潮水没过钟影。耳边尽是潮声，船底的刻痕也淹了。';
            "
          >
            等水漫过第一阶
          </button>
          <button @click="act('listen')">等水退到最下一阶</button>
          <button @click="listening = false">回看两岸</button>
        </template>
        <template v-else-if="k === 'player'">
          <button @click="flash = '水墙越压越厚。你的掌力原封不动地弹了回来。'">
            迎着浪头压下
          </button>
          <button @click="act('cut')">循两水之隙截流</button>
        </template>
        <template v-else-if="k === 'both'">
          <button @click="act('join')">抢前半步，截断水脊</button>
          <button @click="flash = '你们同时踏前。石板往下一沉，水直没到膝头。'">
            并肩齐进
          </button>
        </template>
        <template v-else-if="!b.trace">
          <button
            @click="
              flash =
                '脚印到了山门外就断了。你停下脚步，门下又传来一声，慢了整整一息。'
            "
          >
            追出山门
          </button>
          <button @click="act('trace')">循红绳潜入水下</button>
        </template>
        <template v-else-if="b.listen">
          <button @click="act('carve')">把槐娘刻上渡碑</button>
          <button @click="act('send')">只把旧缆送还阿满</button>
        </template>
      </div>
      <small v-if="!more && !b.choice && b.listen"
        >二者皆可悟听澜回响，化解截潮暗劲。此事只能托付一次。</small
      >
      <small v-if="!more && !b.choice && k !== 'he'">{{ bellRule(k) }}</small>
    </SpecialConversation>
  </section>
</template>
<style scoped>
.bell-scene {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 480px;
  overflow: hidden;
  isolation: isolate;
  color: #fff5d8;
  font-size: clamp(16px, 1.29vw, 21px);
}
.bell-scene::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(#051e2680, transparent 30%, transparent 63%, #061e29ba),
    var(--place) center/100% 100%;
}
button,
h3 {
  color: inherit;
  background: #0b242aed;
  border: 1px solid #cfa969bb;
  padding: 10px 17px;
}
button {
  font: inherit;
  cursor: pointer;
}
button:hover,
button:focus-visible {
  background: #5d421c;
  outline: 2px solid #ffe496;
}
h3,
.leave,
.he,
.pearl,
.spot {
  position: absolute;
}
h3,
.leave {
  top: 4%;
  margin: 0;
  z-index: 2;
}
h3 {
  left: 3%;
  font-size: 1.1em;
}
.leave {
  right: 3%;
}
.he {
  height: 59%;
  left: 80%;
  bottom: 32%;
  transform: translateX(-50%);
  filter: drop-shadow(0 5px 7px #1020208a);
}
.cave .he {
  height: 54%;
  left: 33%;
  bottom: 23%;
}
.pearl {
  left: 43%;
  top: 33%;
  height: 22%;
  filter: drop-shadow(0 2px 12px #b6efff);
}
.spot {
  transform: translate(-50%, -50%);
  padding: 7px 14px;
  white-space: nowrap;
  box-shadow: 0 5px 15px #0005;
}
.boat {
  left: 17%;
  top: 59%;
}
.steps {
  left: 45%;
  top: 50%;
}
.chime {
  left: 82%;
  top: 39%;
}
.pool {
  left: 72%;
  top: 58%;
}
small {
  color: #f1d099;
}
p {
  margin: 4px 0;
}
.choices {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}
.choices button {
  background-color: #1a3c44;
  padding: 7px 14px;
}
.choices button:hover {
  background: #6b4e27;
}
small {
  display: block;
  font-size: 0.92em;
  text-align: center;
  margin-top: 6px;
}
</style>
