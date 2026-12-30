<script setup lang="ts">
import { usePeerArt } from "./presentation/use-peer-art";
const outfit = usePeerArt();
import SpokenDialogue from "./presentation/dialogue/SpokenDialogue.vue";
import DialoguePanel from "./presentation/dialogue/DialoguePanel.vue";
import CharacterSprite from "./presentation/CharacterSprite.vue";
import { ref } from "vue";
import { speakerArt } from "./presentation/art";
import { presences } from "./landmarks";
import LandmarkPresence from "./LandmarkPresence.vue";
const dialogue = ref<InstanceType<typeof DialoguePanel>>();
defineProps<{
  image: string;
  title: string;
  eyebrow?: string;
  body?: string;
  portrait?: string | null;
  speaker?: string;
  quote?: string;
  liveSpeech?: boolean;
  speechTurns?: readonly string[];
  headingId?: string;
  compact?: boolean;
}>();
</script>
<template>
  <div
    class="scene-backdrop"
    :class="{ 'scene-compact': compact }"
    :data-atmosphere="
      presences[title]?.weather ||
      (image.includes('mist') || image.includes('cloud')
        ? 'mist'
        : image.includes('moon')
          ? 'moon'
          : 'still')
    "
    role="region"
    :aria-label="title + '场景'"
  >
    <img class="scene-art" :src="image" :alt="title + '场景背景'" />
    <div class="scene-air" aria-hidden="true"></div>
    <div class="scene-ink" aria-hidden="true"></div>
    <div class="scene-narrative">
      <span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span>
      <h2 :id="headingId" :tabindex="headingId ? -1 : undefined">
        {{ title }}
      </h2>
      <LandmarkPresence v-if="!compact" :key="title" :title="title" />
      <p v-if="body" class="scene-prose">{{ body }}</p>
      <div v-if="speaker && speakerArt[speaker] && !compact" class="scene-standing"><img v-if="outfit(speaker)" :src="outfit(speaker)" :alt="speaker" /><CharacterSprite v-else :character="speakerArt[speaker]!" :label="speaker" /></div>
      <button v-if="speaker && dialogue && !dialogue.open" type="button" class="recall-speaker"
        @click="dialogue.reopen()">
        <img v-if="portrait" :src="portrait" alt="" />重听{{ speaker }}的话
      </button>
      <DialoguePanel ref="dialogue" :key="speaker" :content="speechTurns ?? quote ?? ''" v-if="speaker" class="scene-speaker"
        :class="{ 'conversation-bubble': liveSpeech }">
        <img v-if="portrait" :src="portrait" :alt="speaker + '肖像'" />
        <span v-else class="scene-seal" aria-hidden="true">{{
          speaker[0]
        }}</span>
        <div>
          <strong class="conversation-name">{{ speaker }}</strong>
          <SpokenDialogue v-if="liveSpeech && (speechTurns?.length || quote)" :key="speaker" :lines="speechTurns ?? [quote!]" tone="dark" />
          <p v-else-if="quote">“{{ quote }}”</p>
        </div>
      </DialoguePanel>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.scene-standing > img { width:100%; height:100%; object-fit:contain; }
.scene-standing { float: right; width: 110px; height: 160px; margin: 0 0 12px 12px; }
.scene-narrative { display: flow-root; }
.scene-speaker > div { min-width:0; flex:1; }
.scene-speaker.conversation-bubble {
  clear: both;
  --speaker-x: 84%;
  --bubble-dialogue-height: min(22vh, 180px);
  --dialogue-close-top: 10px;
}
.scene-speaker.conversation-bubble::after { content: none; }
.scene-speaker.conversation-bubble > img { display: none; }
.recall-speaker { display:inline-flex; align-items:center; gap:8px; min-height:36px; cursor:pointer; }
.recall-speaker img { width:32px; height:36px; object-fit:cover; object-position:top; }
</style>
