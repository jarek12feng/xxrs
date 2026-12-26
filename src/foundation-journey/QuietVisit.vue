<script setup lang="ts">
import { computed, nextTick, ref, watch, onMounted } from "vue";
import type { State } from "../world";
import { quietVisit } from "./quiet-visit";
import SpokenDialogue from '../presentation/dialogue/SpokenDialogue.vue';
import DialoguePanel from '../presentation/dialogue/DialoguePanel.vue';
import { useSceneBackdrop } from "../presentation/scene-backdrop";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ speech: [text: string]; close: [] }>();
const visit = computed(() => quietVisit(props.game));
const scene = ref<HTMLElement>();
onMounted(() => scene.value?.focus());
const chosen = ref("");
const speechPanel = ref<InstanceType<typeof DialoguePanel>>();
const closed = ref(false);
const backdrop = "/art/foundation-journey/quiet-window-v1.webp";
useSceneBackdrop(() => visit.value && !closed.value ? backdrop : "");
const reply = computed(() =>
  visit.value?.choices.find((c) => c.id === chosen.value),
);
const lines = computed(() => reply.value?.speechTurns ?? [visit.value?.greeting ?? ""]);
watch(
  [
    () => props.game.foundationJourney.whereabouts,
    () => props.game.foundationJourney.location,
  ],
  () => {
    chosen.value = "";
    closed.value = false;
    emit("speech", "");
  },
);
watch(
  () => !!visit.value,
  (present) => {
    if (!present) {
      chosen.value = "";
      emit("speech", "");
    }
  },
);
async function listen() {
  speechPanel.value?.reopen();
  await nextTick();
  scene.value?.querySelector<HTMLElement>(".speech-content")?.focus({ preventScroll: true });
}
function choose(id: string) {
  if (props.busy || !visit.value) return;
  if (chosen.value === id) return listen();
  chosen.value = id;
  void listen();
  emit("speech", reply.value?.speech ?? "");
}
function leave() {
  if (props.busy) return;
  closed.value = true;
  emit("speech", "");
  emit("close");
}
</script>
<template>
  <section
    v-if="visit && !closed"
    ref="scene"
    class="quiet-visit-scene"
    aria-label="归来歇脚"
    tabindex="-1"
    @keydown.esc.stop.prevent="leave"
  >
    <img
      class="quiet-backdrop"
      :src="backdrop"
      alt="苏婉宁坐在木窗边，手中拢着尺绳；桌上铺着路图，放着茶杯与茶壶，窗外是松山。"
    />
    <button class="window-companion" type="button" aria-label="苏婉宁" :disabled="busy" @click="listen"></button>
    <header>
      <span>听松行前居</span>
      <h2>归来，先歇歇脚</h2>
    </header>
    <div class="conversation-dock" style="--speaker-x: 32%">
      <DialoguePanel ref="speechPanel" as="aside" :content="lines" class="quiet-speech" aria-label="苏婉宁的对白">
        <strong class="conversation-name">苏婉宁</strong>
        <SpokenDialogue tone="dark" :lines="lines" />
      </DialoguePanel>
      <button v-if="speechPanel && !speechPanel.open" :disabled="busy" @click="listen">重听 · 苏婉宁</button>
      <div class="quiet-topics">
        <p :key="chosen" class="quiet-observation" role="status">
          {{ reply?.body || visit.intro }}
        </p>
        <nav class="conversation-actions" aria-label="窗边闲谈">
          <button
            v-for="choice in visit.choices"
            :key="choice.id"
            :disabled="busy"
            :aria-pressed="chosen === choice.id"
            @click="choose(choice.id)"
          >
            {{ choice.label }}
          </button>
          <button :disabled="busy" @click="leave">起身告辞</button>
        </nav>
        <small>闲谈不耗月份 · Esc 返回行前居</small>
      </div>
    </div>
  </section>
</template>
<style scoped>
.quiet-visit-scene {
  position: relative;
  isolation: isolate;
  width: min(100%, calc((100dvh - 270px) * 16 / 9));
  margin: 190px auto 0;
  aspect-ratio: 16/9;
  overflow: hidden;
  background: #252e28;
  color: #f6ebcf;
  outline: none;
}
.quiet-backdrop {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: -1;
}
.window-companion { position:absolute; left:24%; top:10%; width:16%; height:45%; padding:0; border:0; background:transparent; }
header {
  display: block;
  position: absolute;
  top: 4%;
  left: 3%;
  padding: 10px 16px;
  background: #10221cb8;
  border-left: 2px solid #cab784;
}
header span {
  font-size: 12px;
  letter-spacing: 0.15em;
}
h2 {
  margin: 4px 0 0;
  font-size: clamp(16px, 2vw, 25px);
}
.quiet-visit-scene .conversation-dock {
  --conversation-bottom: 2%;
  max-height: 61%;
  padding: 6px 12px;
}
.quiet-topics {
  margin-top: 6px;
  padding: 7px 12px;
  background: #102722ed;
  border-radius: 6px;
}
@media (prefers-reduced-motion: no-preference) {
  .quiet-observation { animation: show-note 180ms ease-out backwards; }
  @keyframes show-note { from { opacity: 0; } }
}
.quiet-observation {
  margin: 0 0 8px;
  font-size: 14px;
  line-height: 1.5;
}
nav {
  display: flex;
  gap: 10px;
}
button {
  font-size: 14px;
  flex: 1;
  min-height: 40px;
  padding: 8px 12px;
  color: #f3e7c9;
  background: #334b3c;
  border: 1px solid #a89a73;
  cursor: pointer;
}
button:disabled {
  opacity: 0.5;
}
button[aria-pressed="true"] {
  border-color: #ffe5a2;
  background: #596248;
}
button:focus-visible {
  outline: 2px solid #ffe5a2;
  outline-offset: 2px;
}
small {
  display: block;
  margin-top: 5px;
  color: #ccc3ab;
  font-size: 11px;
}
@media (min-width: 1100px) {
  .later-story .quiet-visit-scene {
    margin: 0;
    width: 100%;
    height: var(--story-field-min-height, 70dvh);
    aspect-ratio: auto;
  }
}
@media (max-width: 700px) {
  .quiet-visit-scene {
    width: 100%;
    margin-top: 170px;
    aspect-ratio: auto;
    min-height: 560px;
  }
  .quiet-backdrop {
    height: 65%;
    object-position: 42% center;
  }
  .window-companion { left:12%; top:8%; width:28%; height:28%; }
  header {
    top: 2%;
  }
  nav {
    flex-wrap: wrap;
  }
  button {
    flex-basis: 40%;
  }
}
</style>
