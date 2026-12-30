<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import SpokenDialogue from "../presentation/dialogue/SpokenDialogue.vue";
import { useReplyGate } from "../presentation/dialogue/use-spoken-dialogue";
import DialoguePanel from "../presentation/dialogue/DialoguePanel.vue";
import {sceneSpeakerArt} from "../presentation/art";
import { readingLead } from "../reading";
import { computed, nextTick, ref, useId, useTemplateRef, watch } from "vue";
import { useActionPages } from "./conversation-framing";
const props = defineProps<{
  image: string;
  title: string;
  body: string;
  speaker?: string;
  portrait?: string | null;
  readablePortrait?: boolean;
  letterVisit?: boolean;
  quote?: string;
  speechTurns?: readonly string[];
}>();
const standing=computed(()=>props.speaker ? outfit(props.speaker) ?? sceneSpeakerArt[props.speaker] : undefined);
const spoken = computed(() => props.speechTurns ?? (props.quote ? props.quote.split("\n") : []));
const { waiting, revealReplies } = useReplyGate(() => props.speaker ? spoken.value : undefined);
const expanded = ref(false);
const scene = ref<HTMLElement>();
const dialogue = ref<InstanceType<typeof DialoguePanel>>();
const portraitButton = ref<HTMLButtonElement>();
const heading = ref<HTMLElement>();
const prose = ref<HTMLElement>();
const replay = ref(0);
function replaySpeech() {
  dialogue.value?.reopen();
  replay.value++;
  nextTick(() => scene.value?.querySelector<HTMLElement>(".speech-content")?.focus({ preventScroll: true }));
}
const proseId = useId();
const choiceId = useId();
const actions = useTemplateRef<HTMLElement>("actions");
const { overflow, atEnd, scroll, readScroll } = useActionPages(actions);
watch(actions, (list, _, cleanup) => {
  readScroll();
  if (!list || typeof ResizeObserver === "undefined") return;
  const observer = new ResizeObserver(readScroll);
  observer.observe(list);
  // The option groups use display: contents, so observe the actual grid cells.
  for (const button of list.querySelectorAll("button")) observer.observe(button);
  cleanup(() => observer.disconnect());
}, { flush: "post" });
const revision = ref(0);
const brief = computed(() => readingLead(props.body, Infinity, 2).lead);
watch(
  [() => props.title, () => props.body, () => props.speaker, () => props.image, () => spoken.value.join("\n")],
  async () => {
    const restoreFocus = scene.value?.contains(document.activeElement);
    expanded.value = false;
    revision.value++;
    await nextTick();
    // A resolved choice must not leave keyboard focus on the next event's action.
    if (restoreFocus) heading.value?.focus({ preventScroll: true });
  },
);
function toggleProse() {
  expanded.value = !expanded.value;
  if (prose.value) prose.value.scrollTop = 0;
}
function closePortrait(event: KeyboardEvent) {
  if (!props.readablePortrait || !dialogue.value?.open || !portraitButton.value) return;
  if (!(event.target instanceof Element) || !event.target.closest(".event-speech,.recall-portrait,.event-recall")) return;
  event.preventDefault();
  event.stopPropagation();
  dialogue.value.close();
  portraitButton.value.focus({ preventScroll:true });
}
</script>
<template>
  <section
    ref="scene"
    class="event-scene"
    :class="{ 'letter-visit': letterVisit, 'with-dialogue': speaker && spoken.length, 'portrait-reading': readablePortrait && standing && spoken.length }"
    :style="{ backgroundImage: `url(${image})` }"
    :aria-label="title + '场景'"
    @keydown.esc="closePortrait"
  >
    <div class="event-scene-shade" aria-hidden="true"></div>
    <div class="event-scene-title">
      <h2 ref="heading" id="modal-title" tabindex="-1">{{ title }}</h2>
    </div>
    <button v-if="standing && dialogue && (readablePortrait || !dialogue.open)" ref="portraitButton" type="button" class="event-standing recall-portrait"
      :aria-pressed="readablePortrait ? dialogue.open : undefined"
      :aria-label="'重听' + speaker + '的话'" @click="replaySpeech">
      <img :src="standing" alt="" />
      <span v-if="readablePortrait" class="portrait-name" aria-hidden="true">{{ speaker }}</span>
    </button>
    <img v-else-if="standing" class="event-standing" :src="standing" :alt="speaker" />
    <div class="event-voice" :key="'account-' + revision">
      <button
        v-if="spoken.length || brief.length < body.length"
        type="button"
        class="event-read"
        :aria-controls="proseId"
        :aria-expanded="expanded"
        @click="toggleProse"
      >
        {{ expanded ? "收起经过" : spoken.length ? "查看经过" : "读完整段" }}
      </button>
      <div
        ref="prose"
        :id="proseId"
        class="event-prose"
        :tabindex="expanded || !spoken.length ? 0 : -1"
        aria-label="眼前经过"
      >
        <p v-if="expanded || !spoken.length">{{ expanded ? body : brief }}</p>
      </div>
    </div>
    <div :key="revision" class="conversation-dock event-dialogue">
      <DialoguePanel
        v-if="speaker && spoken.length"
        ref="dialogue"
        as="aside"
        :content="spoken"
        class="event-speech"
        aria-label="人物对白"
      >
        <strong class="conversation-name">{{ speaker }}</strong>
        <SpokenDialogue :key="replay" :lines="spoken" tone="dark" :before-choice="waiting" @revealed="revealReplies" />
      </DialoguePanel>
      <button v-if="dialogue && !dialogue.open" type="button" class="event-recall" @click="replaySpeech">
        重听{{ speaker }}的话
      </button>
      <div v-if="!waiting" ref="actions" :id="choiceId" class="conversation-actions event-actions" @scroll.passive="readScroll">
        <section class="event-options" aria-label="剧情选择操作区">
          <slot />
        </section>
        <div v-if="$slots.exit" class="event-exit">
          <slot name="exit" />
        </div>
      </div>
      <button v-if="overflow" type="button" class="event-page" :aria-controls="choiceId" @click="scroll">
        {{ atEnd ? "回到开头 ↑" : "下方还有选择 ↓" }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.event-scene {
  position: relative;
  isolation: isolate;
  height: calc(100dvh - 90px);
  background-size: cover;
  background-position: center;
  overflow: hidden;
  color: #f5ead4;
}
.event-scene-shade {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(180deg, #071b1780, transparent 40%, #071b17b3);
}
.event-scene-title {
  position: absolute;
  top: 4%;
  left: 3%;
  text-shadow: 0 2px 8px #000;
}
.event-scene-title h2 {
  font-size: clamp(20px, 2vw, 30px);
  margin: 0;
}
.event-standing {
  position: absolute;
  top: 3%;
  left: 25%;
  width: 24%;
  height: 45%;
  object-fit: contain;
  filter: drop-shadow(0 8px 8px #0007);
}
.event-scene button.recall-portrait {
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  cursor: pointer;
}
.recall-portrait img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.portrait-name {
  display: none;
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  padding: 2px 7px;
  background: #112921ed;
  color: #fff0c7;
  white-space: nowrap;
}
.recall-portrait:focus-visible .portrait-name { display: block; }
.event-voice {
  position: absolute;
  top: 4%;
  right: 3%;
  width: min(48%, 500px);
  max-height: 43%;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.event-prose {
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}
.event-prose p {
  margin: 0;
  padding: 12px 16px;
  background: #102720ed;
  color: #f5ead4;
  line-height: 1.85;
  text-wrap: pretty;
  white-space: pre-wrap;
}
.event-read,
.event-recall {
  flex: none;
  background: #102720ed;
  color: #f0d7a4;
  border: 1px solid #bba06b88;
  padding: 6px 12px;
  cursor: pointer;
}
.event-recall { align-self: center; }
.event-scene :is(h2, button, .event-prose):focus-visible,
.event-actions :deep(.choice:focus-visible) {
  outline: 2px solid #f3d494;
  outline-offset: -2px;
}
.event-dialogue.conversation-dock {
  display: flex;
  flex-direction: column;
  --bubble-content-height: clamp(116px, 16dvh, 200px);
  max-height: 56%;
  overflow: visible;
  --speaker-x: 30%;
}
.event-dialogue > .event-speech { flex: 0 1 auto; min-height:0; display:flex; flex-direction:column; }
.event-speech :deep(.spoken-dialogue) { min-height:0; display:flex; flex-direction:column; }
.event-speech :deep(.spoken-controls) { flex:none; }
.event-speech :deep(.speech-content) { min-height: 2em; overscroll-behavior:contain; scrollbar-width:thin; }
.event-dialogue.conversation-dock > .event-actions { flex:0 0 auto; max-height: min(23dvh, 220px); }
@media (min-width: 960px) and (max-height: 780px) {
  .event-dialogue.conversation-dock { width:min(1180px,96%); max-height:61%; }
  .event-dialogue.conversation-dock > .event-actions { max-height:34dvh; gap:6px; }
  .event-dialogue .event-actions :deep(.choice) { padding:5px 10px; }
  .event-dialogue .event-actions :deep(.choice-copy),
  .event-dialogue .event-actions :deep(.choice small) {line-height:1.55}
  .event-dialogue .event-speech :deep(.spoken-line) {line-height:1.65}
  .event-dialogue.conversation-dock > .event-speech {padding-block:6px;}
}
.event-dialogue.conversation-dock > .event-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  min-height: min(82px, 11dvh);
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}
.event-dialogue .event-page {
  flex: none;
  align-self: flex-end;
  background: #112d27;
  color: #f3d494;
  padding: 4px 12px;
  margin-top: 4px;
  border: 1px solid #b99357;
}
.event-options { display: contents; }
.event-exit { display: flex; gap: 6px; }
/* While confirming a departure, only cancel and confirm should accept input. */
.event-actions:has(.event-exit > :nth-child(2)) .event-options { display: none; }
.event-exit:has(> :nth-child(2)) { grid-column: 1 / -1; }
.event-actions .event-exit :deep(.choice:last-child) {
  background: #382d26;
  border-color: #ba8c69;
}
.event-actions .event-exit :deep(.choice:last-child:hover:not(:disabled)) { background: #54382c; }
.event-actions:not(:has(.event-exit)) .event-options :deep(.choice:only-child) { grid-column: 1 / -1; }
.event-actions :deep(.choice) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 0;
  padding: 8px 12px;
  background: #28483a;
  color: #f5ead4;
  border: 1px solid #a38c5c;
  text-align: left;
  min-width: 0;
  cursor: pointer;
}
.event-actions :deep(.choice:hover:not(:disabled)) {
  background: #365d49;
  border-color: #e0c48c;
}
.event-actions :deep(.choice:disabled) {
  opacity: 1;
  color: #c4cbbb;
  background: #24382f;
  border-style: dashed;
  cursor: not-allowed;
}
.event-actions :deep(.choice small) {
  display: block;
  font-size: var(--scene-panel-detail, 14px);
  line-height: 1.65;
  margin-top: .3em;
  color: #e0d5bd;
}
/* The retreat and five ways through the stone gate share two rows. */
@media (min-width: 960px) {
  .event-scene.with-dialogue:not(.letter-visit) .event-standing {
    top: auto;
    bottom: 33%;
    height: 53%;
    object-position: center bottom;
  }
  .letter-visit .event-dialogue { --speaker-x: 40%; }
  .event-dialogue:has(.event-exit) { --speaker-x: 35%; }
  .letter-visit .event-standing {
    top: 8%;
    left: 31%;
    height: 54%;
  }
  .event-dialogue.conversation-dock:has(.event-exit),
  .event-dialogue.conversation-dock:has(.event-options > :nth-child(3)) {
    width: min(1180px, 96%);
  }
  .event-dialogue.conversation-dock > .event-actions:has(.event-options > :nth-child(3)) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .event-actions:has(.event-exit) :deep(.choice) { padding: 6px 10px; }
}
@media (max-width: 959px) {
  .event-standing { top: 13%; height: 34%; width: 46%; left: 3%; }
  .event-scene-title { max-width: 45%; }
}
@media (max-width: 700px) {
  .event-dialogue.conversation-dock > .event-actions { grid-template-columns: minmax(0, 1fr); }
  .event-prose p { padding: 8px; font-size: 14px; }
}
</style>
