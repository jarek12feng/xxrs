<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import DialoguePanel from "./DialoguePanel.vue";
import SpokenDialogue from "./SpokenDialogue.vue";

const props = defineProps<{
  speaker?: string;
  speech?: string | readonly string[];
  speakerX?: number;
  second?: { speaker: string; speech: string; speakerX?: number };
  title?: string;
}>();
const listeningToSecond = ref(false);
const current = computed(() => listeningToSecond.value && props.second ? props.second : props);
const primaryText = computed(() => typeof props.speech === "string" ? props.speech : props.speech?.join("\n"));
watch([() => props.speaker, primaryText, () => props.second?.speaker, () => props.second?.speech, () => props.title], () => {
  listeningToSecond.value = false;
});
const panel = ref<InstanceType<typeof DialoguePanel>>();
const dock = ref<HTMLElement>();
function listen(switchSpeaker = false) {
  if (switchSpeaker) listeningToSecond.value = !listeningToSecond.value;
  else panel.value?.reopen();
  nextTick(() => {
    if (!dock.value) return;
    dock.value.scrollTop = 0;
    dock.value.querySelector<HTMLElement>(".speech-content")?.focus({ preventScroll: true });
  });
}
</script>

<template>
  <aside ref="dock" class="conversation-dock" :style="{ '--speaker-x': current.speakerX == null ? undefined : current.speakerX + '%' }">
    <div v-if="title" :key="title" role="status">
      <strong class="conversation-name">{{ title }}</strong>
      <p v-for="(line, index) in typeof speech === 'string' ? [speech] : speech" :key="index">{{ line }}</p>
    </div>
    <template v-else-if="current.speaker && current.speech">
      <DialoguePanel ref="panel" class="voice" :key="current.speaker" :content="current.speech" :aria-label="current.speaker + '的对白'">
        <strong class="conversation-name">{{ current.speaker }}</strong>
        <SpokenDialogue tone="dark" :lines="typeof current.speech === 'string' ? [current.speech] : current.speech" />
      </DialoguePanel>
      <button v-if="panel && !panel.open" class="replay" type="button" @click="listen()">重听 · {{ current.speaker }}</button>
      <button v-if="second" class="replay" type="button" @click="listen(true)">
        听{{ listeningToSecond ? speaker : second.speaker }}说
      </button>
    </template>
    <div class="conversation-context"><slot /></div>
  </aside>
</template>

<style scoped>
.conversation-dock:has(.dialogue-panel) .conversation-context:has(> :not(:empty)) {
  margin-top: 6px;
  padding: 6px 14px 9px;
  color: #fff4dd;
  background: #102722eb;
  border-radius: 6px;
}
.conversation-dock p, .conversation-context :slotted(p) {
  margin: .45em 0;
  line-height: 1.75;
  text-wrap: pretty;
}
.replay {
  color: #ffe6a6;
  border: 1px solid #a59369;
  padding: 6px 12px;
  background: #223b34;
  cursor: pointer;
}
</style>
