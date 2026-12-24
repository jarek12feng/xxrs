<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../world";
import OccasionScene from "../presentation/OccasionScene.vue";
import {
  characterArt,
  characterFlip,
  heroArt,
  sceneSpeakerArt,
} from "../presentation/art";
import { transmission, type Reply } from "./resonance";
import { offeredArt, retainedArt } from "./transmission-arts";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [action: Intent] }>();
const call = computed(() => transmission(props.game));
const retained = computed(() => retainedArt(props.game));
const open = ref(false),
  pick = ref<Reply>();
const replies: Reply[] = ["brace", "cut"];
watch(
  () => call.value?.at,
  () => (open.value = false),
);
function confirm() {
  if (!call.value || !pick.value || props.busy) return;
  const { at, person } = call.value;
  open.value = false;
  emit("act", { type: "resonate", at, person, choice: pick.value });
}
</script>
<template>
  <template v-if="call">
    <button
      type="button"
      class="accept"
      :disabled="busy"
      @click="
        pick = undefined;
        open = true;
      "
    >
      {{ call.person }}传影 · 接招论道（余 {{ call.left }} 月）
    </button>
    <OccasionScene
      v-if="open"
      title="隔空论道"
      :speaker="call.person"
      :background="
        '/art/foundation-journey/' +
        (call.person === '纪闻霜'
          ? 'snow-gates'
          : call.person === '温蘅'
            ? 'herb-estate'
            : call.person === '郁青'
              ? 'wuming-ferry'
              : 'ferry-return') +
        '.webp'
      "
      :hero="characterArt(heroArt(game))"
      :hero-facing="characterFlip(heroArt(game), 'idle', 1)"
      :partner="
        sceneSpeakerArt[call.person] ?? '/art/conclave/ji-wenshuang-v1.webp'
      "
      :partner-facing="-1"
      actor-top="23%"
      scene-class="transmission"
      :busy="busy"
      :opening="
        (game.resonance?.person === call.person
          ? '上回那手' + retained?.name + '，可还记得？'
          : '') + call.opening
      "
      :choices="[]"
      @close="open = false"
    >
      <template #objects="{ choose }">
        <div class="terms">
          不耗月 · 异象每重一次（基础值）{{
            game.resonance
              ? "，将替换" + game.resonance.person + "的" + retained?.name
              : ""
          }}
        </div>
        <button
          v-for="(key, i) in replies"
          :key="key"
          type="button"
          class="object"
          :class="{ right: i }"
          :aria-pressed="pick === key"
          :disabled="busy"
          @click="
            pick = key;
            choose({ id: key, label: call[key][1], speech: call[key][2] });
          "
        >
          <img :src="'/art/' + call[key][0] + '.webp'" alt="" /><b>{{
            call[key][1]
          }}</b
          ><small
            >{{ offeredArt(call.at, key).name }} ·
            {{ offeredArt(call.at, key).hint }}</small
          >
        </button>
      </template>
      <template #actions
        ><button
          v-if="pick"
          class="accept"
          type="button"
          :disabled="busy"
          @click="confirm"
        >
          记下{{ offeredArt(call.at, pick).name }}一式
        </button></template
      >
    </OccasionScene>
  </template>
</template>
<style scoped src="../presentation/visit-objects.css"></style>
<style scoped>
:global(.occasion-scene.transmission .occasion-partner) {
  opacity: 0.86;
  filter: drop-shadow(0 0 14px #95e6ff);
}
</style>
