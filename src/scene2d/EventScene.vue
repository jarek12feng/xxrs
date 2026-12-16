<script setup lang="ts">
import SpokenDialogue from "../presentation/dialogue/SpokenDialogue.vue";
import DialoguePanel from "../presentation/dialogue/DialoguePanel.vue";
import {sceneSpeakerArt} from "../presentation/art";
import { readingLead } from "../reading";
import { computed, nextTick, ref, useId, watch } from "vue";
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
const standing=computed(()=>props.speaker ? sceneSpeakerArt[props.speaker] : undefined);
const spoken = computed(() => props.speechTurns ?? (props.quote ? props.quote.split("\n") : []));
const expanded = ref(false);
const scene = ref<HTMLElement>();
const dialogue = ref<InstanceType<typeof DialoguePanel>>();
const portraitButton = ref<HTMLButtonElement>();
const heading = ref<HTMLElement>();
const prose = ref<HTMLElement>();
const options = ref<HTMLElement>();
const proseId = useId();
const revision = ref(0);
const brief = computed(() => readingLead(props.body, Infinity, 2).lead);
watch(
  () => [props.title, props.body, props.speaker, props.image, props.speechTurns, props.quote],
  async () => {
    const restoreFocus = scene.value?.contains(document.activeElement);
    expanded.value = false;
    revision.value++;
    await nextTick();
    if (prose.value) prose.value.scrollTop = 0;
    if (options.value) options.value.scrollTop = 0;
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
      :aria-label="'重听' + speaker + '的话'" @click="dialogue.reopen()">
      <img :src="standing" alt="" />
      <span v-if="readablePortrait" class="portrait-name" aria-hidden="true">{{ speaker }}</span>
    </button>
    <img v-else-if="standing" class="event-standing" :src="standing" :alt="speaker" />
    <DialoguePanel ref="dialogue" as="aside" :key="revision" :content="spoken" v-if="speaker && spoken.length" class="event-speech" :class="{ 'beside-portrait': standing }" aria-label="人物对白">
      <strong>{{ speaker }}</strong><SpokenDialogue :key="revision" :lines="spoken" tone="dark" />
    </DialoguePanel>
    <div :key="revision" class="event-dialogue" :class="{ 'prose-folded': spoken.length && !expanded }">
      <div v-if="$slots.exit" class="event-exit">
        <slot name="exit" />
      </div>
      <div class="event-voice">
        <div class="event-speaker">
          <span>眼前所见</span>
        </div>
        <div class="event-copy">
          <div
            ref="prose"
            :id="proseId"
            class="event-prose"
            :tabindex="expanded || !spoken.length ? 0 : -1"
            aria-label="眼前经过"
          >

            <p v-if="expanded || !spoken.length">{{ expanded ? body : brief }}</p>
          </div>
          <button
            v-if="spoken.length || brief.length < body.length"
            class="event-read"
            :aria-controls="proseId"
            :aria-expanded="expanded"
            @click="toggleProse"
          >
            {{ expanded ? "收起经过" : spoken.length ? "查看经过" : "读完整段" }}
          </button>
          <button v-if="dialogue && !dialogue.open" type="button" class="event-read event-recall" @click="dialogue.reopen()">
            重听{{ speaker }}的话
          </button>
        </div>
      </div>
      <section ref="options" class="event-options" aria-label="剧情选择操作区">
        <slot />
      </section>
    </div>
  </section>
</template>
<style scoped>
.event-scene {
  position: relative;
  isolation: isolate;
  height: calc(100dvh - 90px);
  min-height: 400px;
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
  top: 28px;
  left: 36px;
  text-shadow: 0 2px 8px #000;
}
.event-scene-title small {
  color: #d2be90;
  letter-spacing: 3px;
}
.event-scene-title h2 {
  font-size: 30px;
  margin: 8px 0;
}
.event-scene-title h2:focus-visible {
  outline: 2px solid #e9ce92;
  outline-offset: 6px;
}
.event-dialogue {
  position: absolute;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  width: min(1180px, 92%);
  box-sizing: border-box;
  padding: 22px 26px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 1.2fr);
  gap: 26px;
  background: #102720f5;
  border: 1px solid #bba06b88;
  max-height: 56%;
  overflow: hidden;
  animation: dialogue-arrive 180ms ease-out;
}
.event-dialogue:has(> .event-exit) {
  grid-template-rows: auto minmax(0, 1fr);
  row-gap: 14px;
}
.event-exit {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  min-width: 0;
}
.event-voice {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  min-height: 0;
  min-width: 0;
}
.event-speaker {
  flex: 0 0 5em;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.event-speaker img {
  width: 96px;
  height: 126px;
  object-fit: cover;
  object-position: top;
  border: 1px solid #a79269;
  box-sizing: border-box;
}
.event-speaker strong,
.event-speaker span {
  color: #e9ce92;
  font-size: 16px;
  line-height: 1.5;
}
.event-copy {
  display: flex;
  flex-direction: column;
  align-self: stretch;
  min-height: 0;
  min-width: 0;
}
.event-prose {
  overflow: auto;
  min-height: 0;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  padding-right: 8px;
}
.event-prose p {
  font-size: 16px;
  line-height: 1.85;
  margin: 0 0 10px;
  white-space: pre-wrap;
}
.event-quote {
  color: #e6d8b9;
}
.event-read {
  flex: none;
  align-self: flex-start;
  border: 0;
  background: transparent;
  color: #ddc797;
  cursor: pointer;
  padding: 8px 2px;
  min-height: 36px;
  text-decoration: underline;
}
.event-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  border-left: 1px solid #bba06b44;
  padding-left: 24px;
}
:is(.event-options, .event-exit) :deep(.choice) {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin: 0;
  padding: 12px 16px;
  text-align: left;
  background: #28483ae8;
  border: 1px solid #a38c5c;
  min-height: 52px;
  color: #f5ead4;
  cursor: pointer;
}
.event-exit :deep(.choice) {
  max-width: 100%;
}
:is(.event-options, .event-exit) :deep(.choice:hover:not(:disabled)) {
  background: #365d49;
  border-color: #e0c48c;
}
:is(.event-options, .event-exit) :deep(.choice:disabled) {
  opacity: 1;
  color: #c4cbbb;
  cursor: not-allowed;
}
:is(.event-options, .event-exit) :deep(.choice small) {
  color: #e0d5bd;
  font-size: 13px;
  line-height: 1.6;
  display: block;
  margin-top: 4px;
}
.event-read:focus-visible,
.event-prose:focus-visible,
:is(.event-options, .event-exit) :deep(.choice:focus-visible) {
  outline: 2px solid #f3d494;
  outline-offset: -2px;
}
@keyframes dialogue-arrive {
  from {
    opacity: 0;
    translate: 0 8px;
  }
  to {
    opacity: 1;
    translate: 0 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .event-dialogue {
    animation: none;
  }
}
@media (max-width: 700px) {
  .event-dialogue {
    padding: 14px;
    max-height: 72%;
    bottom: 12px;
    grid-template-columns: 1fr;
    grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
    gap: 14px;
  }
  .event-dialogue:has(> .event-exit) {
    grid-template-rows: auto minmax(0, 1fr) minmax(0, 1fr);
  }
  .event-speaker {
    flex-basis: 64px;
  }
  .event-speaker img {
    width: 64px;
    height: 86px;
  }
  .event-scene-title {
    left: 20px;
  }
  .event-options {
    padding-left: 0;
    border-left: 0;
    border-top: 1px solid #bba06b44;
    padding-top: 12px;
  }
  .event-prose p {
    font-size: 15px;
  }
}
</style>

<style scoped>
.event-standing{position:absolute;left:20%;bottom:7%;height:55%;max-width:30%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 8px 8px #0007)}
.event-dialogue.event-speech{left:56%;bottom:18%;width:min(620px,48%);max-height:70%;display:flex;flex-direction:column;gap:14px;border-radius:18px;overflow:visible}
.event-speech::before{content:'';position:absolute;left:-10px;bottom:70px;width:18px;height:18px;background:#102720;border-left:1px solid #bba06b;border-bottom:1px solid #bba06b;transform:rotate(45deg)}
.event-speech .event-speaker{flex:0 0 auto}.event-speech .event-speaker img{display:none}.event-speech .event-voice{display:block}.event-speech .event-prose{max-height:24vh}.event-speech .event-options{max-height:27vh;overflow:auto}
@media(max-width:900px){.event-standing{left:4%;height:38%}.event-dialogue.event-speech{left:62%;width:65%;bottom:10%;padding:14px}}
</style>

<style scoped>
.event-speech {position:absolute;left:12%;top:max(112px,20%);width:min(420px,42%);max-height:22%;overflow:auto;z-index:4;padding:14px 18px;border:1px solid #bba06b;border-radius:16px;background:#102720f5;color:#f2ead7;box-sizing:border-box}
.event-speech.beside-portrait { left: auto; right: 6%; }
.event-speech { max-height:none; overflow:visible; --bubble-content-height:max(84px, calc(24dvh - 82px)); }
.event-speech::before{display:none}
@media(max-width:900px){.event-speech{left:16px;top:max(104px,18%);width:calc(100% - 32px);max-height:none}.event-speech.beside-portrait{right:16px;width:min(60%,420px)}}
</style>

<style scoped>
.event-dialogue.prose-folded{grid-template-columns:1fr;gap:10px}.prose-folded .event-voice{align-items:center;gap:12px}.prose-folded .event-read{padding:4px 2px}.prose-folded .event-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-left:0;padding-left:0;align-items:stretch}.prose-folded .event-options :deep(.choice){height:100%;box-sizing:border-box}.event-options :deep(.choice>span){min-width:0}.event-options :deep(.choice svg){flex-shrink:0}@media(max-width:700px){.event-dialogue.prose-folded{grid-template-rows:auto minmax(0,1fr)}.prose-folded .event-options{grid-template-columns:1fr}}
</style>

<style scoped>
/* Revealing every line or expanding the account can grow either block. */
.event-scene.with-dialogue {
  display: grid;
  grid-template-rows: auto 1fr auto;
  align-items: start;
  gap: 14px;
  box-sizing: border-box;
  min-height: 0;
  overflow: auto;
  padding: 18px 4% 22px;
}
.event-scene.with-dialogue > .event-scene-title,
.event-scene > .event-speech,
.event-scene.with-dialogue > .event-dialogue {
  position: relative;
  inset: auto;
  transform: none;
}
.event-scene > .event-speech {
  justify-self: end;
  width: min(460px, 62%);
}
.event-scene.with-dialogue > .event-dialogue {
  grid-row: 3;
  width: 100%;
  max-height: none;
  grid-auto-rows: auto;
  grid-template-rows: auto;
}
@media (max-width: 700px) {
  .event-scene > .event-speech { width: 100%; }
  .event-scene.with-dialogue > .event-dialogue { grid-template-rows: auto auto; }
}
.event-recall { margin-inline-start: 12px; }
.recall-portrait { padding:0; border:0; background:none; cursor:pointer; }
.recall-portrait img { display:block; max-width:100%; height:100%; object-fit:contain; object-position:bottom; }
.recall-portrait:focus-visible { outline:2px solid #e9ce92; }
.event-scene.portrait-reading { grid-template-columns:minmax(0, 2fr) minmax(0, 3fr); }
.portrait-reading > .event-scene-title, .portrait-reading > .event-dialogue { grid-column:1 / -1; }
.portrait-reading > .event-standing {
  position:relative; inset:auto; grid-area:2 / 1; place-self:center; width:min(100%, 220px);
  max-width:100%; height:clamp(135px, 32dvh, 300px);
}
.portrait-reading > .recall-portrait img { width:100%; }
.event-scene.portrait-reading > button.event-standing.recall-portrait { background:transparent; border:0; box-shadow:none; }
.portrait-reading > .recall-portrait:focus-visible { outline:none; box-shadow:none; }
.portrait-name { display:none; position:absolute; left:50%; bottom:0; transform:translateX(-50%); padding:2px 7px;
  background:#112921ed; color:#fff0c7; white-space:nowrap; text-decoration:underline; text-underline-offset:3px; pointer-events:none; }
.portrait-reading > .recall-portrait:focus-visible .portrait-name { display:block; }
.event-scene.portrait-reading > .event-speech { grid-area:2 / 2; align-self:center; width:min(100%,460px); }

/* Keep the retreat and the five passage choices together, even with the account open. */
@media (min-width: 1100px) {
  .event-scene:has(.event-exit) .event-dialogue {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    grid-template-rows: auto auto;
    gap: 12px 22px;
    padding: 18px 24px;
    max-height: none;
    overflow: visible;
  }
  .event-dialogue:has(.event-exit) .event-exit { grid-column: 1; }
  .event-dialogue:has(.event-exit) .event-options {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    padding: 0;
    border: 0;
    gap: 8px;
  }
  .event-dialogue:has(.event-exit) :deep(.choice) { padding: 8px 12px; gap: 6px; }
  .event-dialogue:has(.event-exit) .event-copy {
    flex-direction: row;
    gap: 10px;
    align-items: center;
  }
  .event-dialogue:has(.event-exit) .event-read { flex: none; }
  .event-scene.portrait-reading:has(.event-exit) > .event-standing {
    height: clamp(135px, 23dvh, 240px);
  }
}
</style>

<style scoped>
/* Keep his feet on the landing while the letter and choices change height. */
@media (min-width: 960px) {
  .event-scene.portrait-reading.letter-visit {
    grid-template-columns:minmax(0, 1fr) minmax(470px, 49%);
    grid-template-rows:auto 1fr min-content 1fr;
    gap:10px;
  }
  .letter-visit.portrait-reading > .event-standing {
    grid-area:2 / 1 / -1;
    justify-self:end;
    align-self:center;
    margin-inline-end:6%;
    width:80%;
    height:clamp(260px, 59dvh, 560px);
    filter:drop-shadow(2px 6px 6px #120f0a77);
  }
  .letter-visit > .event-standing::before {
    content:""; position:absolute; bottom:1%; left:25%; width:50%; height:5%;
    background:radial-gradient(ellipse, #100d09a6, transparent 68%);
    z-index:-1;
  }
  .event-scene.portrait-reading.letter-visit > .event-speech {
    align-self:end;
    justify-self:start;
    width:100%;
  }
  .event-scene.portrait-reading.letter-visit > .event-dialogue {
    grid-area:3 / 2;
    grid-template-columns:minmax(0,1fr);
    padding:10px 16px;
    gap:7px;
  }
  .letter-visit .event-options {
    gap:7px;
    padding:0;
    border:none;
  }
  .letter-visit .event-options :deep(.choice) { padding:7px 14px; }
  .letter-visit .event-prose { max-height:18dvh; }
}
</style>
