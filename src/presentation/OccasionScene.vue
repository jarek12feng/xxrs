<script setup lang="ts">
import SpokenDialogue from "./dialogue/SpokenDialogue.vue";
import DialoguePanel from "./dialogue/DialoguePanel.vue";
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import type { OccasionChoice } from "./occasion";
import { useActorPlayback } from "./actor-action/use-actor-playback";
import type { SoundCue } from "../sound-cues";
const props = defineProps<{
  title: string;
  background: string;
  speaker: string;
  opening: string;
  choices: OccasionChoice[];
  hero?: string;
  partner?: string;
  partnerFacing?: number;
  busy?: boolean;
  courtesy?: { hero: boolean; partnerColumn?: number; partnerReply?: string };
}>();
const emit = defineEmits<{
  close: [];
  sound: [cue: SoundCue];
  stopSound: [cue: SoundCue];
}>();
const dialogue = ref<InstanceType<typeof DialoguePanel>>();
const { frame, play, stop } = useActorPlayback<"greeting" | "reply">({
  onEnd: () => emit("stopSound", "study"),
});
function choose(choice: OccasionChoice) {
  if (props.busy) return;
  dialogue.value?.reopen();
  stop();
  speech.value = choice.speech;
  if (!props.courtesy) return;
  const frames =
    choice.id === "greeting"
      ? [
          { value: "greeting" as const, durationMs: 650 },
          { value: "reply" as const, durationMs: 2200 },
        ]
      : [{ value: "reply" as const, durationMs: 1300 }];
  // Only a greeting uses the courteous smile/bow artwork. Questions retain attentive standing poses.
  greeting.value = choice.id === "greeting";
  play(frames, [{ value: "reply", durationMs: 2200 }]);
  if (frame.value) emit("sound", "study");
}
const greeting = ref(false);
const speech = ref(props.opening),
  root = ref<HTMLElement>();
let previous: HTMLElement | null = null;
let backgroundElements: { element: HTMLElement; inert: boolean }[] = [];
watch(
  () => [props.opening, props.title, props.speaker],
  () => {
    stop();
    speech.value = props.opening;
  },
);
onMounted(() => {
  previous =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  backgroundElements = [...document.body.children]
    .filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element !== root.value,
    )
    .map((element) => ({ element, inert: element.inert }));
  backgroundElements.forEach(({ element }) => {
    element.inert = true;
  });
  root.value?.focus();
  window.addEventListener("keydown", keyboard, true);
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", keyboard, true);
  backgroundElements.forEach(({ element, inert }) => {
    element.inert = inert;
  });
  if (previous?.isConnected) previous.focus();
});
function keyboard(event: KeyboardEvent) {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopImmediatePropagation();
    emit("close");
    return;
  }
  trap(event);
}
function trap(event: KeyboardEvent) {
  if (event.key !== "Tab") return;
  const buttons = [
    ...root.value!.querySelectorAll<HTMLElement>(".occasion-options button:not(:disabled)"),
    ...root.value!.querySelectorAll<HTMLElement>(".occasion-speech button:not(:disabled), .occasion-speech [tabindex='0']"),
  ];
  event.preventDefault();
  const index = buttons.indexOf(document.activeElement as HTMLElement);
  const next = index < 0 ? (event.shiftKey ? buttons.length - 1 : 0) :
    (index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
  buttons[next]?.focus();
}
</script>
<template>
  <Teleport to="body">
    <section
      ref="root"
      tabindex="-1"
      class="occasion-scene"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      :style="{ backgroundImage: `url(${background})` }"
    >
      <h2>{{ title }}</h2>
      <div v-if="hero" class="occasion-hero">
        <span
          v-if="courtesy?.hero && greeting && frame === 'greeting'"
          class="courtesy-sprite"
          role="img"
          aria-label="你拱手回礼"
          style="background-position: 0% 50%"
        ></span>
        <img v-else :src="hero" alt="你凝神倾听" />
      </div>
      <div
        v-if="partner"
        class="occasion-partner"
        :style="{ transform: `scaleX(${partnerFacing ?? 1})` }"
      >
        <span
          v-if="
            courtesy?.partnerColumn !== undefined &&
            greeting &&
            frame === 'reply'
          "
          class="courtesy-sprite"
          role="img"
          :aria-label="`${speaker}含笑颔首`"
          :style="{ backgroundPosition: `${courtesy.partnerColumn * 50}% 50%` }"
        ></span>
        <img v-else-if="greeting && frame === 'reply' && courtesy?.partnerReply" :src="courtesy.partnerReply" :alt="`${speaker}捧简还礼`" />
        <img v-else :src="partner" :alt="speaker" />
      </div>
      <DialoguePanel ref="dialogue" :key="speaker + title" :content="speech" class="occasion-speech">
        <strong>{{ speaker }}</strong>
        <SpokenDialogue :key="speaker + title" :lines="speech.split('\n')" tone="dark" />
      </DialoguePanel>
      <div class="occasion-options">
        <button
          v-for="choice in choices"
          :key="choice.id"
          :disabled="busy"
          @click="choose(choice)"
        >
          {{ choice.label }}</button
        ><button v-if="dialogue && !dialogue.open" type="button" @click="dialogue.reopen()">重听{{ speaker }}的话</button>
        <button @click="emit('close')">回到现场 · Esc</button>
      </div>
    </section>
  </Teleport>
</template>
<style scoped>
.occasion-scene {
  position: fixed;
  inset: 0;
  z-index: 115;
  pointer-events: auto;
  background: #10221e center/cover;
  color: #f5e9cc;
  outline: none;
  isolation: isolate;
}
.occasion-scene:after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    #06151455,
    transparent 30%,
    transparent 70%,
    #061514b0
  );
  z-index: -1;
  pointer-events: none;
}
h2 {
  position: absolute;
  left: 3%;
  top: 3%;
  margin: 0;
  font-size: clamp(20px, 2vw, 30px);
  text-shadow: 0 2px 5px #000;
}
.occasion-speech {
  position: absolute;
  right: 3%;
  top: 3%;
  width: min(440px, 37%);
  max-height: 48%;
  overflow: auto;
  box-sizing: border-box;
  padding: 14px 20px;
  border-left: 2px solid #d0b57c;
  background: #10251eea;
  line-height: 1.7;
}
.occasion-speech strong {
  color: #ead49c;
}
.occasion-speech p {
  margin: 5px 0 0;
}
.occasion-options {
  position: absolute;
  bottom: 3%;
  left: 5%;
  right: 5%;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
}
.occasion-options button {
  padding: 12px 18px;
  background: #132b25f0;
  border: 1px solid #b8a57e;
  color: #f5e9cc;
  font: inherit;
  cursor: pointer;
}
.occasion-options button:focus-visible {
  outline: 3px solid #ffe1a0;
  outline-offset: 3px;
}
.occasion-hero,
.occasion-partner {
  position: absolute;
  bottom: 19%;
  height: 60%;
  width: 26%;
  object-fit: contain;
}
.occasion-hero img,
.occasion-partner img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.courtesy-sprite {
  display: block;
  height: 100%;
  aspect-ratio: 2/3;
  margin: auto;
  background-image: url("/art/review-fixes/ceremony-replies-v1.png");
  background-size: 300% 100%;
  background-repeat: no-repeat;
}
.occasion-hero {
  left: 8%;
  transform: scaleX(-1);
}
.occasion-partner {
  left: 33%;
}
@media (max-width: 800px) {
  .occasion-speech {
    top: 3%;
    width: 39%;
    font-size: 14px;
  }
  .occasion-options {
    gap: 5px;
  }
  .occasion-options button {
    padding: 8px;
    font-size: 13px;
  }
}
</style>
