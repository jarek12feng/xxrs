<script setup lang="ts">
import { usePeerArt } from "./use-peer-art";
const outfit = usePeerArt();
const dressed = computed(() => outfit(props.speaker, props.partner?.includes("-work.") ? "brush" : "tea"));
import SpokenDialogue from "./dialogue/SpokenDialogue.vue";
import DialoguePanel from "./dialogue/DialoguePanel.vue";
import { computed, nextTick, ref, onMounted, onBeforeUnmount, watch } from "vue";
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
  heroFacing?: number;
  actorTop?: string;
  sceneClass?: string;
  partner?: string;
  partnerFacing?: number;
  busy?: boolean;
  courtesy?: { hero: boolean; partnerColumn?: number; partnerReply?: string };
}>();
const emit = defineEmits<{
  close: [];
  choose: [id: string];
  sound: [cue: SoundCue];
  stopSound: [cue: SoundCue];
}>();
const dialogue = ref<InstanceType<typeof DialoguePanel>>();
const reply = ref(0);
function replay() {
  dialogue.value?.reopen();
  reply.value++;
  const dock = root.value?.querySelector(".conversation-dock");
  if (dock) dock.scrollTop = 0;
  nextTick(() => root.value?.querySelector<HTMLElement>(".speech-content")?.focus({ preventScroll: true }));
}
const { frame, play, stop } = useActorPlayback<"greeting" | "reply">({
  onEnd: () => emit("stopSound", "study"),
});
function choose(choice: OccasionChoice) {
  if (props.busy) return;
  stop();
  emit("choose", choice.id);
  speech.value = choice.speech;
  replay();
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
  [() => props.opening, () => props.title, () => props.speaker],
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
    ...root.value!.querySelectorAll<HTMLElement>(".occasion-objects button:not(:disabled)"),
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
      class="occasion-scene" :class="sceneClass"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      :style="{ '--actor-top': actorTop, backgroundImage: `url(${background})` }"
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
        <img v-else :src="hero" :style="{ transform: `scaleX(${heroFacing ?? 1})` }" alt="你凝神倾听" />
      </div>
      <div
        v-if="partner"
        class="occasion-partner"
        :style="{ transform: `scaleX(${dressed ? 1 : partnerFacing ?? 1})` }"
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
        <img v-else :src="dressed ?? partner" :alt="speaker" />
      </div>
      <div v-if="$slots.objects" class="occasion-objects">
        <slot name="objects" :choose="choose" />
      </div>
      <div class="conversation-dock">
        <DialoguePanel ref="dialogue" :key="speaker + title" :content="speech" class="occasion-speech">
          <strong class="conversation-name">{{ speaker }}</strong>
          <SpokenDialogue :key="reply" :lines="speech.split('\n')" tone="dark" />
        </DialoguePanel>
        <div class="occasion-options conversation-actions">
          <button
            v-for="choice in choices"
            :key="choice.id"
            type="button"
            :disabled="busy"
            @click="choose(choice)"
          >
            {{ choice.label }}
          </button>
          <slot name="actions" />
          <button v-if="dialogue && !dialogue.open" type="button" @click="replay">重听{{ speaker }}的话</button>
          <button type="button" @click="emit('close')">回到现场 · Esc</button>
        </div>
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
@media (prefers-reduced-motion: no-preference) {
  .occasion-scene { animation: arrive 240ms ease-out backwards; }
  .occasion-scene > .conversation-dock { animation: none; }
  @keyframes arrive { from { opacity: 0; } }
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
.occasion-scene .conversation-dock { --speaker-x: 62%; }
.occasion-partner + .conversation-dock { --speaker-x: 72%; }
.occasion-options button {
  padding: 8px;
  background: #28483a;
  border: 1px solid #a38c5c;
  color: #f5ead4;
  font: inherit;
  cursor: pointer;
}
.occasion-options button:hover:not(:disabled) {
  background: #365d49;
  border-color: #e0c48c;
}
.occasion-hero,
.occasion-partner {
  position: absolute;
  top: var(--actor-top, 11%);
  height: 55%;
  width: 28%;
}
.occasion-hero img,
.occasion-partner img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.courtesy-sprite {
  display: block;
  height: min(55dvh, 42vw);
  aspect-ratio: 2/3;
  margin: auto;
  background-image: url("/art/review-fixes/ceremony-replies-v1.png");
  background-size: 300% 100%;
  background-repeat: no-repeat;
}
.occasion-hero {
  left: 22%;
}
.occasion-hero .courtesy-sprite {
  transform: scaleX(-1);
}
.occasion-partner {
  left: 50%;
}
@media (max-width: 800px) {
  .occasion-hero, .occasion-partner { width: 46%; height: 40%; }
  .occasion-hero { left: 4%; }
  .courtesy-sprite { height: min(40dvh, 69vw); }
}
</style>
