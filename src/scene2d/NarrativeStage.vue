<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useSlots, useTemplateRef, watch } from "vue";
import WorkPose, { type WorkMotion } from "./WorkPose.vue";
import { usePaintedBackdrop, useSceneBackdrop } from "../presentation/scene-backdrop";
import { useHotspotCaptions } from "./hotspot-captions";
import { useConversationFraming } from "./conversation-framing";
import { useSpeechBubble } from "./speech-bubble";
import "./speech-bubble.css";
import { sceneFocus } from "./scene-focus";
import { sentences } from "../reading";
import SpokenDialogue from '../presentation/dialogue/SpokenDialogue.vue';
import { useReplyGate } from '../presentation/dialogue/use-spoken-dialogue';
import DialoguePanel from '../presentation/dialogue/DialoguePanel.vue';
export interface SceneHotspot {
  kind?: "person";
  /** Only words spoken by this person; never scene narration or rule text. */
  speech?: string;
  /** Explicit, reviewed spoken turns; used when a conversation has multiple turns. */
  speechTurns?: readonly string[];
  nearbySpeech?: boolean;
  speechAnchor?: { x: number; y: number };
  speaker?: string;
  /** An object may be explained by a person standing elsewhere in the same scene. */
  speechFrom?: string;
  actor?: string;
  motion?: WorkMotion;
  flip?: boolean;
  actorFrame?: { x: number; y: number; cellWidth: number; cellHeight: number; width: number; height: number; scale: number; flip: boolean };
  foot?: {x:number;y:number};
  /** A button in the world slot already owns this person's portrait. */
  actorControl?: boolean;
  /** Centre and dimensions of an existing figure or prop, in field percentages. */
  hitArea?: { x: number; y: number; width: number; height: number };
  landmark?: boolean;
  /** Use a clickable caption for a named object in a conversation. */
  labelOnly?: boolean;
  id: string;
  label: string;
  menuLabel?: string;
  status?: string;
  x: number;
  y: number;
}
const props = withDefaults(
  defineProps<{
    image: string;
    title: string;
    headingId?: string;
    goal?: string;
    body?: string;
    stageKey: string;
    inspectorKey?: string;
    eyebrow?: string;
    hotspots: SceneHotspot[];
    active?: string;
    battle?: boolean;
    activityTitle?: string;
    battleInspector?: boolean;
    showInspector?: boolean;
    /** Wait for multi-page speech before showing this scene's choices. */
    beforeChoice?: boolean;
    focusScene?: boolean;
    compactInspector?: boolean;
  }>(),
  {
    active: "",
    battle: false,
    goal: "",
    body: "",
    activityTitle: "交锋之中",
    battleInspector: true,
    showInspector: true,
    focusScene: false,
  },
);
const outfit = usePeerArt();
function actorArt(person: SceneHotspot) {
  const ready = person.actor?.endsWith("he-ready.webp") || person.actor?.endsWith("he-chong-combat.webp");
  return outfit(person.speaker || person.label, ready ? "ready" : "talk") ?? person.actor;
}
const emit = defineEmits<{ select: [id: string]; close: [] }>();
const root = ref<HTMLElement>();
const inspector = ref<HTMLElement>();
const dialogue = ref<InstanceType<typeof DialoguePanel>>();
const world = ref<HTMLElement>();
const slots = useSlots();
// Only visible actors, props and authored hit areas belong on the landscape.
function isTask(p: SceneHotspot) {
  return !props.battle && !p.actorControl && p.kind !== 'person' && !p.hitArea && !slots[`prop-${p.id}`];
}
const tasks = computed(() => props.hotspots.filter(isTask));
const fieldPoints = computed(() => props.hotspots.filter(p => !isTask(p) && !p.actorControl && (props.battle || !(p.kind === "person" && p.actor && p.foot))));
const dense = computed(() => !props.battle && (props.hotspots.length >= 5 || tasks.value.length > 2));
const directory = ref(false);
const directoryButton = ref<HTMLButtonElement>();
watch(dense, enabled => { if (!enabled) directory.value = false; });
useHotspotCaptions(world, () => fieldPoints.value.filter(p => p.kind !== "person"));
const actorHeight = ref(560);
const target = computed(() => props.hotspots.find(point => point.id === props.active));
const speaker = computed(() => {
  const point = target.value;
  if (point?.speechFrom) return props.hotspots.find(person => person.id === point.speechFrom && person.kind === "person");
  return point?.kind === "person" ? point : undefined;
});
const words = computed(() => {
  const point = target.value;
  if (point?.speechTurns?.length) return point.speechTurns;
  if (!point?.speech) return [];
  // Road replies can contain several quotations separated by dialogueLead.
  return props.beforeChoice ? point.speech.split("\n") : [point.speech];
});
const speaking = computed(() => !props.battle && !!speaker.value && words.value.length > 0);
const hasActions = computed(() => props.showInspector && !!props.active && !!(slots.default || slots.status || slots["inspector-footer"]));
const nearby = computed(() => speaking.value && speaker.value?.nearbySpeech && width.value > 900 &&
  words.value.length === 1 && words.value[0]!.length <= 76);
const formal = computed(() => speaking.value && !nearby.value &&
  (hasActions.value || words.value.length > 1 || words.value[0]!.length > 76));
const { waiting, revealReplies } = useReplyGate(() =>
  props.beforeChoice && formal.value && hasActions.value ? words.value : undefined,
);
const bubbleStyle = useSpeechBubble(root, () => formal.value ? undefined : speaker.value?.speechAnchor ?? (speaker.value ? {
  x: speaker.value.foot?.x ?? speaker.value.x,
  y: speaker.value.foot ? speaker.value.foot.y - ((width.value > 0 && width.value <= 900 ? 200 : 270) - 15) / actorHeight.value * 100 : Math.min(50, speaker.value.y),
} : undefined), () => inspector.value, 74);
const notes = ref(false);
const width = ref(0);
const hidden = ref(false);
const actions = useTemplateRef<HTMLElement>("actions");
const { overflow, atEnd, readScroll, scroll } = useConversationFraming(
  world, inspector, actions, () => formal.value && !directory.value && !notes.value ? speaker.value?.id : undefined,
);
let resize: ResizeObserver | undefined;
const focus = computed(() =>
  sceneFocus(
    props.battle || notes.value || target.value?.kind === "person" || !props.focusScene ? undefined : target.value,
    width.value,
  ),
);
const composition = computed(() => ({
  transform: `translate(${focus.value.x}%,${focus.value.y}%) scale(${focus.value.scale})`,
}));
function visibility() {
  hidden.value = document.hidden;
}
function navigate(event: KeyboardEvent) {
  const button = (event.target as HTMLElement).closest<HTMLElement>("[data-hotspot],[data-destination]");
  const id = button?.dataset.hotspot ?? button?.dataset.destination;
  if (!id) return;
  const direction =
    event.key === "ArrowRight" || event.key === "ArrowDown"
      ? 1
      : event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? -1
        : 0;
  if (!direction || !props.hotspots.length) return;
  event.preventDefault();
  const index = props.hotspots.findIndex((point) => point.id === id);
  const next =
    props.hotspots[
      (index + direction + props.hotspots.length) % props.hotspots.length
    ];
  if (dense.value && (directory.value || isTask(next))) {
    directory.value = true;
    notes.value = false;
    nextTick(() => root.value?.querySelector<HTMLButtonElement>(`[data-destination="${next.id}"]`)?.focus());
  } else {
    root.value?.querySelector<HTMLButtonElement>(`[data-hotspot="${next.id}"]`)?.focus({ preventScroll: true });
  }
}
const backdrop = computed(() =>
  props.image === "/scenes/apothecary.jpg"
    ? "/art/scene2d/apothecary-floor-v1.png"
    : props.image,
);
const painted = usePaintedBackdrop(() => backdrop.value);
useSceneBackdrop(() => backdrop.value);
/** Goals often carry two separate obligations; each sentence gets its own line. */
const goalLines = computed(() => sentences(props.goal));
const notesGoalLines = computed(() => {
  const bodyLines = new Set(sentences(props.body));
  return goalLines.value.filter(line => !bodyLines.has(line));
});
watch(
  () => props.battle,
  (battle) => {
    if (battle) { notes.value = false; directory.value = false; }
  },
);
watch(
  () => props.stageKey,
  () => {
    notes.value = false;
    directory.value = false;
    emit("close");
  },
);
function choose(id: string) {
  notes.value = false;
  directory.value = false;
  if (id === props.active && dialogue.value && !dialogue.value.open) {
    dialogue.value.reopen();
    return;
  }
  emit("select", id);
}
function close() {
  const id = props.active;
  notes.value = false;
  emit("close");
  if (dense.value && tasks.value.some(p => p.id === id)) {
    directoryButton.value?.focus({ preventScroll: true });
    return;
  }
  root.value
    ?.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)
    ?.focus({ preventScroll: true });
}
function keyboard(event: KeyboardEvent) {
  if (event.key === "Escape" && directory.value && !root.value?.closest("[inert]")) {
    directory.value = false;
    directoryButton.value?.focus();
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  if (event.key !== "Escape" || props.battle || (!props.active && !notes.value))
    return;
  if (root.value?.closest("[inert]") || !root.value?.getClientRects().length)
    return;
  event.preventDefault();
  event.stopPropagation();
  close();
}
onMounted(() => {
  window.addEventListener("keydown", keyboard, true);
  document.addEventListener("visibilitychange", visibility);
  visibility();
  width.value = root.value?.clientWidth ?? 0;
  actorHeight.value = root.value?.clientHeight || 560;
  if (typeof ResizeObserver !== "undefined" && root.value) {
    resize = new ResizeObserver((entries) => {
      width.value = entries[0]?.contentRect.width ?? 0;
      actorHeight.value = entries[0]?.contentRect.height || 560;
    });
    resize.observe(root.value);
  }
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", keyboard, true);
  document.removeEventListener("visibilitychange", visibility);
  resize?.disconnect();
});
</script>
<template>
  <section
    ref="root"
    class="narrative-stage"
    :inert="painted !== backdrop"
    :data-waiting-land="painted !== backdrop || undefined"
    :class="{
      'in-combat': battle,
      inspecting: active || notes,
      'subject-right': target && (target.foot?.x ?? target.hitArea?.x ?? target.x) > 55,
      conversing: formal && !notes && !directory,
      'compact-inspector': compactInspector,
      'scene-paused': hidden,
      'quiet-markers': dense,
    }"
    :aria-label="title"
    :data-stage="stageKey"
  >
    <div ref="world" class="narrative-world" :style="composition" @keydown="navigate">
      <Transition name="place" mode="default"
        ><div
          :key="backdrop"
          class="scene-landscape"
          :style="{ backgroundImage: `url(${backdrop})`, backgroundPosition: backdrop === '/scenes/cloud-frontier.jpg' ? 'center bottom' : 'var(--landscape-position, center)' }"
          aria-hidden="true"
        ></div
      ></Transition>
      <div class="narrative-vignette" aria-hidden="true"></div>
      <div class="world-figures"><slot name="world" :choose="choose" />
        <template v-if="!battle"><button v-for="person in hotspots.filter(p => p.kind === 'person' && !p.actorControl && p.actor && p.foot)" :key="person.id"
          type="button" class="scene-actor" :data-hotspot="person.id" :aria-label="person.label" :aria-description="person.status"
          :class="{ speaking: speaking && speaker?.id === person.id }" :aria-pressed="active === person.id" :style="{left:person.foot!.x+'%',top:person.foot!.y+'%'}" @click="choose(person.id)">
          <WorkPose v-if="person.motion" class="hotspot-actor actor-frame" :motion="person.motion" :flip="person.flip" />
          <svg v-else-if="person.actorFrame" class="hotspot-actor actor-frame" :viewBox="[person.actorFrame.x,person.actorFrame.y,person.actorFrame.cellWidth,person.actorFrame.cellHeight].join(' ')"
            :style="{ height: person.actorFrame.scale * 100 + '%', transform: person.actorFrame.flip ? 'scaleX(-1)' : undefined }"
            preserveAspectRatio="xMidYMax meet" aria-hidden="true">
            <svg :x="person.actorFrame.x" :y="person.actorFrame.y" :width="person.actorFrame.cellWidth" :height="person.actorFrame.cellHeight" overflow="hidden">
              <image :href="person.actor" :x="-person.actorFrame.x" :y="-person.actorFrame.y" :width="person.actorFrame.width" :height="person.actorFrame.height"/>
            </svg>
          </svg>
          <img v-else class="hotspot-actor" :src="actorArt(person)" :alt="person.speaker || person.label" />
          <span class="actor-name">{{ person.speaker || person.label }}</span>
        </button></template>
      </div>
      <button
        v-for="point in fieldPoints"
        :key="point.id"
        class="narrative-hotspot"
        :class="{ 'person-point': point.kind === 'person', speaking: speaking && speaker?.id === point.id, 'body-point': !!point.hitArea || !!$slots[`prop-${point.id}`], 'prop-point': !!$slots[`prop-${point.id}`], 'label-point': (point.labelOnly || battle) && !point.hitArea && !$slots[`prop-${point.id}`],
          landmark: point.landmark || point.id === 'exit' || point.id === 'path' }"
        :data-hotspot="point.id"
        :style="point.hitArea ? { left: point.hitArea.x + '%', top: point.hitArea.y + '%', width: point.hitArea.width + '%', height: point.hitArea.height + '%' } : { left: point.x + '%', top: point.y + '%' }"
        :aria-pressed="active === point.id"
        :aria-label="point.kind === 'person' || point.hitArea || $slots[`prop-${point.id}`] || point.status ? point.label : undefined"
        :aria-description="point.status"
        @click="choose(point.id)"
      >
        <slot v-if="$slots[`prop-${point.id}`]" :name="`prop-${point.id}`" />
        <strong class="hotspot-label">{{ point.label }}<small v-if="point.status" class="hotspot-status">{{ point.status }}</small></strong>
      </button>
      <slot v-if="!notes && !directory && !battle" name="foreground" />
    </div>
    <div class="narrative-overview">
      <header class="narrative-heading">
        <small v-if="eyebrow">{{ eyebrow }}</small>
        <h2 :id="headingId" :tabindex="headingId ? -1 : undefined">{{ title }}</h2>
        <div class="narrative-heading-actions" @keydown="navigate">
          <button
            :disabled="battle"
            :aria-expanded="notes"
            @click="notes = !notes; directory = false"
          >
            此地见闻
          </button>
          <button v-if="dense" ref="directoryButton" type="button" aria-label="人物与去处" :aria-expanded="directory"
            @click="directory = !directory; notes = false">人物与去处</button>
          <template v-else>
            <button v-for="point in tasks" :key="point.id" type="button" class="scene-task"
              :data-hotspot="point.id" :aria-label="point.label" :aria-description="point.status"
              :aria-pressed="active === point.id" @click="choose(point.id)">
              {{ point.menuLabel || point.label }}<small v-if="point.status" class="hotspot-status">{{ point.status }}</small>
            </button>
          </template>
          <slot name="heading-actions" :choose="choose" />
        </div>
      </header>
      <aside class="narrative-goal" v-if="goal && !active && !notes && !directory && !battle">
        <p v-for="line in goalLines" :key="line">{{ line }}</p>
        <slot name="status" />
      </aside>
    </div>
    <nav v-if="dense" v-show="directory" :class="{ 'narrative-inspector scene-directory': directory }" aria-label="人物与去处" @keydown="navigate">
      <button v-for="point in (directory ? hotspots : tasks)" :key="point.id" type="button" :data-destination="point.id" :data-hotspot="isTask(point) ? point.id : undefined"
        :aria-label="point.label" :aria-description="point.status"
        @click="choose(point.id); directoryButton?.focus({ preventScroll: true })">
        {{ point.label }}<small v-if="point.status" class="hotspot-status">{{ point.status }}</small>
      </button>
    </nav>
    <section
      v-if="notes"
      class="narrative-inspector narrative-notes"
      aria-label="此地见闻"
    >
      <p v-if="body">{{ body }}</p>
      <p v-for="line in notesGoalLines" :key="line">{{ line }}</p>
      <slot name="notes" />
    </section>
    <DialoguePanel v-if="!directory && !notes && speaking && !formal && speaker"
      ref="dialogue" as="aside" :key="speaker.id + words[0]" :content="words"
      class="speech-bubble npc-speech" :style="bubbleStyle" :data-tail-side="bubbleStyle?.['--bubble-side']" :data-speaker="speaker.id" aria-label="人物对白">
      <strong>{{ speaker.speaker || speaker.label }}</strong>
      <SpokenDialogue :lines="words" />
    </DialoguePanel>
    <section
      v-if="!directory && !notes && (battle ? battleInspector : formal || ((!speaking || nearby) && showInspector && active))"
      ref="inspector"
      :key="inspectorKey ?? (active || stageKey)"
      class="narrative-inspector"
      :class="{ 'beside-speaker': nearby, 'battle-inspector': battle, 'conversation-dock': formal,
        'conversation-actions': !formal && !battle && target?.kind === 'person',
        'panel-left': !formal && target?.kind === 'person' && (target.foot?.x ?? target.hitArea?.x ?? target.x) > 50 }"
      :aria-label="formal ? '交谈' : '现场操作'"
    >
      <template v-if="formal && speaker">
        <DialoguePanel ref="dialogue" as="aside" :key="speaker.id + (speaker.speaker || speaker.label)" :content="words"
          class="npc-speech" :data-speaker="speaker.id" aria-label="人物对白">
          <strong class="conversation-name">{{ speaker.speaker || speaker.label }}</strong>
          <SpokenDialogue :lines="words" tone="dark" :before-choice="waiting" @revealed="revealReplies" />
        </DialoguePanel>
        <button v-if="dialogue && !dialogue.open" type="button" class="recall-speaker" @click="dialogue.reopen()">
          重听{{ speaker.speaker || speaker.label }}的话
        </button>
        <button class="leave-conversation" type="button" @click="close" aria-label="收起现场操作">离开交谈</button>
        <button v-if="overflow" class="page-actions" type="button" @click="scroll">
          {{ atEnd ? '回到开头 ↑' : '更多操作 ↓' }}
        </button>
      </template>
      <div v-else class="narrative-inspector-heading">
        <h3>{{ battle ? activityTitle : target?.label || "眼前所见" }}</h3>
        <button v-if="!battle" @click="close" aria-label="收起现场操作">
          ×
        </button>
      </div>
      <div v-if="!waiting && (!formal || hasActions)" class="scene-observation" :class="{ 'conversation-actions': formal }"
        ref="actions" @scroll.passive="readScroll"
        :role="formal ? 'group' : undefined" :aria-label="formal ? '现场操作' : undefined">
        <div v-if="$slots.status" class="inspector-status">
          <slot name="status" />
        </div>
        <div class="inspector-actions"><slot /></div>
      </div>
      <slot v-if="!waiting" name="inspector-footer" />
    </section>
  </section>
</template>
<style scoped>
.narrative-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: calc(100dvh - 160px);
  min-height: 560px;
  overflow: clip;
  color: #f2ead7;
  background: #081b1c;
  border: 1px solid #bca26b44;
}
.narrative-world {
  position: absolute;
  inset: 0;
  transform-origin: center;
  translate: 0 var(--dialogue-pan, 0px);
  transition: transform 420ms cubic-bezier(0.2, 0.65, 0.3, 1), translate 230ms ease-out;
}
.conversing .narrative-world {
  mask-image: linear-gradient(to bottom, black 84%, transparent);
}
.scene-landscape {
  position: absolute;
  inset: 0;
  background-position: center;
  background-size: cover;
}
/* A heavy seal displaces the ground band of the actual location. Keep the
   skyline, actors and commands in their own stationary layers. */
@media (prefers-reduced-motion: no-preference) {
  .narrative-world:has(.realm-cast[data-art="sealAnchor"][data-phase="impact"]) > .scene-landscape::after {
    content:""; position:absolute; inset:0; background:inherit;
    mask-image:linear-gradient(to bottom,transparent 40%,#000 67%);
    transform-origin:68% 60%;
    animation:seal-ground-settles 460ms ease-out both;
  }
  @keyframes seal-ground-settles {
    0% {transform:scale(1.012);}
    22% {transform:translateY(1.1%) scale(1.015,.985);}
    51% {transform:translateY(-.65%) scale(1.01,1.014);}
    100% {transform:none;}
  }
}
.place-enter-active,
.place-leave-active {
  transition: opacity 350ms ease;
}
.place-enter-from,
.place-leave-to {
  opacity: 0;
}
.narrative-stage.inspecting .narrative-hotspot:not([aria-pressed="true"]) {
  opacity: 0.38;
}
.narrative-stage.inspecting
  .narrative-hotspot:not([aria-pressed="true"]):is(:hover, :focus-visible) {
  opacity: 1;
}
.narrative-hotspot {
  transition: opacity 180ms ease;
}
.scene-paused * {
  animation-play-state: paused !important;
}
@media (prefers-reduced-motion: reduce) {
  .narrative-world,
  .place-enter-active,
  .place-leave-active,
  .narrative-hotspot {
    transition: none;
  }
}

.narrative-vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    180deg,
    #071916a8,
    transparent 36%,
    transparent 70%,
    #071916a8
  );
}
.world-figures {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.narrative-heading {
  pointer-events: none;
  position: absolute;
  top: 24px;
  left: 28px;
  display: block;
  height: auto;
  margin: 0;
  padding: 0;
  border: 0;
  text-shadow: 0 2px 8px #000;
  max-width: 43%;
}
.narrative-heading small {
  color: #d8c39a;
  letter-spacing: 3px;
}
.narrative-heading h2 {
  font-size: clamp(22px, 2vw, 32px);
  margin: 6px 0 12px;
  font-weight: 500;
}
.narrative-heading-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.narrative-heading-actions .scene-task[aria-pressed="true"] {
  background: #375448;
  border-color: #d7be80;
  color: #fff0c5;
}
.narrative-heading-actions .scene-task small { display:block; letter-spacing:normal; }
.narrative-heading-actions > *,
.narrative-heading-actions :slotted(*) { pointer-events:auto; }
.narrative-heading-actions button,
.narrative-heading-actions :slotted(button) {
  padding: 7px 12px;
  background: #132b25d9;
  border: 1px solid #bca26b88;
  color: inherit;
}
.narrative-goal {
  position: absolute;
  top: 28px;
  right: 28px;
  width: min(300px, 34%);
  padding: 12px 14px;
  background: #0d241dd9;
  border: 1px solid #ad976855;
  border-left: 2px solid #c2a974;
  border-radius: 0 4px 4px 0;
  box-shadow: 0 8px 24px #0006;
  backdrop-filter: blur(6px);
  text-shadow: none;
}
.narrative-goal > span {
  display: block;
  font-size: 11px;
  letter-spacing: 2px;
  color: #e3c891;
}
.narrative-goal p {
  font-size: 14px;
  line-height: 1.7;
  margin: 5px 0;
}
.narrative-goal :deep(small) {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #cfc3a6;
}
.narrative-goal :deep(button) {
  margin-top: 3px;
  min-height: 30px;
  padding: 4px 10px;
}
.narrative-hotspot {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 44px;
  height: 44px;
  padding: 0;
  display: grid;
  place-items: center;
  overflow: visible;
  background: transparent;
  border: 0;
  color: #fff0c7;
  cursor: pointer;
  text-shadow: 0 2px 6px #000;
}
.hotspot-label {
  position: absolute;
  top: calc(100% - 4px);
  left: 50%;
  transform: translateX(-50%);
  background: #102b24db;
  border-bottom: 1px solid #c2a974;
  padding: 5px 10px;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}
.hotspot-status {
  display: block;
  margin-top: 2px;
  color: #e3d2a6;
  font-size: inherit;
  line-height: 1.3;
}
.narrative-hotspot:focus-visible,
.narrative-stage button:focus-visible {
  outline: 2px solid #f2d291;
  outline-offset: 3px;
}
.narrative-inspector {
  position: absolute;
  right: 22px;
  top: 150px;
  bottom: 22px;
  width: min(480px, 42%);
  max-height: var(--story-inspector-limit, none);
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  padding: 20px;
  background: #102720f5;
  backdrop-filter: blur(12px);
  border: 1px solid #ad976877;
  box-shadow: 0 12px 45px #0008;
  z-index: 3;
}
.narrative-inspector:not(.battle-inspector, .narrative-notes) {
  --inspector-text-size: var(--scene-panel-text);
  --inspector-detail-size: var(--scene-panel-detail);
}
.narrative-inspector-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.narrative-inspector-heading h3 {
  margin: 0;
  color: #e3c891;
  font-size: 17px;
}
.narrative-inspector:not(.battle-inspector) .narrative-inspector-heading h3 {
  font-size: 20px;
}
.narrative-inspector-heading button {
  min-width: 34px;
  min-height: 34px;
  border: 1px solid #8b946b;
  background: transparent;
  color: #f2ead7;
}
/* The panel speaks for the scene, not for the person: goal, state and choices
 * are three separate blocks instead of one run-on paragraph. */
.scene-observation {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.inspector-status:empty { display: none; }
.inspector-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ad976842;
  font-size: var(--inspector-detail-size, 13px);
  color: #d9cfb4;
}
.inspector-status :deep(button) {
  min-height: 30px;
  padding: 4px 10px;
}
.inspector-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.inspector-actions :deep(p),
.inspector-actions > :deep(.scene-response) {
  margin: 0;
}
/* Every choice owns the full panel width; no narrow column with empty right side. */
.inspector-actions :deep(button) {
  width: 100%;
  text-align: left;
}
.inspector-actions :deep(h3),
.inspector-actions :deep(h4) {
  margin: 4px 0 0;
}
.inspector-actions :deep(small) {
  display: block;
  margin-top: 3px;
}
.narrative-inspector :deep(p) {
  font-size: var(--inspector-text-size, 14px);
  line-height: 1.65;
}
.narrative-inspector:not(.battle-inspector, .narrative-notes) .inspector-actions :deep(:where(button, summary)) {
  font-size: var(--inspector-text-size);
  line-height: 1.5;
}
.narrative-inspector:not(.battle-inspector, .narrative-notes) .inspector-actions :deep(:where(small, .fineprint, .response-rest summary, .scene-response .eyebrow)) {
  font-size: var(--inspector-detail-size);
  line-height: 1.5;
}
.narrative-inspector :deep(button:not(.spoken-line,.panel-fold-button)) {
  max-width: 100%;
  white-space: normal;
  color: #f4ead1;
  background: #294839;
  border: 1px solid #a59060;
  padding: 10px 12px;
  min-height: 40px;
  cursor: pointer;
}
.narrative-inspector :deep(button:disabled:not(.spoken-line)) {
  opacity: 0.6;
  cursor: not-allowed;
}
.narrative-inspector :deep(.fineprint),
.narrative-inspector :deep(.muted),
.narrative-inspector :deep(small) {
  color: #d2cbb5;
}
.narrative-inspector :deep(h4),
.narrative-inspector :deep(h3) {
  color: #e7cd94;
}
.narrative-inspector :deep(img) {
  max-width: 100%;
}
.narrative-inspector :deep(.scene-controls) {
  width: auto;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  position: static;
}
.narrative-inspector :deep(details) {
  margin: 10px 0;
}
.narrative-inspector :deep(summary) {
  cursor: pointer;
}
.battle-inspector {
  width: min(600px, 48%);
  top: 100px;
}
@media (min-width: 1000px) {
  .narrative-world {
    width: 100%;
    height: 100%;
  }
}
@media (max-width: 900px) {
  .narrative-stage {
    min-height: 640px;
  }
  .narrative-goal {
    width: 180px;
    right: 12px;
  }
  .narrative-heading {
    left: 16px;
  }
  .narrative-inspector,
  .battle-inspector {
    top: auto;
    bottom: 12px;
    left: 12px;
    right: 12px;
    width: auto;
    max-height: 44%;
    padding: 14px;
  }
  .narrative-hotspot strong {
    font-size: 12px;
  }
}
.narrative-overview {
  display: contents;
}
@media (max-width: 600px) {
  .narrative-overview {
    display: grid;
    position: absolute;
    top: 12px;
    left: 12px;
    right: 12px;
    gap: 8px;
    max-height: 36%;
    overflow: auto;
  }
  .narrative-overview .narrative-heading,
  .narrative-overview .narrative-goal {
    position: static;
    max-width: none;
    width: auto;
    margin: 0;
  }
  .narrative-overview .narrative-heading h2 {
    font-size: 20px;
    margin: 4px 0;
  }
  .narrative-overview .narrative-goal {
    background: #10251ee6;
    padding: 8px 12px;
  }
}
</style>

<style scoped>
/* Natural image dimensions must never stretch the grid past the specified feet. */
.scene-actor { grid-template-rows:100%; position:absolute; width:190px; height:270px; transform:translate(-50%,-100%); display:grid; place-items:end center;
  border:0; padding:0; margin:0; background:none; cursor:pointer; pointer-events:none; color:#fff0c7; }
.hotspot-actor { min-height:0; height:100%; width:auto; max-width:100%; object-fit:contain; object-position:bottom; pointer-events:auto; filter:drop-shadow(0 6px 5px #0007); }
.scene-actor:has(.actor-frame) { width:min(19%,180px); grid-template-rows:100%; }
.scene-actor .actor-frame { width:100%; overflow:hidden; }
.scene-actor .work-pose[data-motion="xu-roots"] { height:67%; }
.scene-actor .work-pose[data-motion="cen-mortar"] { height:73%; }
.scene-actor:is(:hover,:focus-visible,.speaking) .hotspot-actor { filter:drop-shadow(0 0 4px #e2cfa4); }
.actor-name { position:absolute; bottom:0; justify-self:center; padding:2px 7px; background:#112921ed; white-space:nowrap; visibility:hidden; pointer-events:none; }
.scene-actor:is(:hover,:focus-visible) .actor-name { visibility:visible; }
.narrative-stage .scene-actor:focus-visible { outline:none; }
.scene-actor:focus-visible .actor-name { text-decoration:underline; text-underline-offset:3px; }
.person-point:not(.body-point) .hotspot-label { position:static; transform:none; }
.body-point .hotspot-label { visibility:hidden; pointer-events:none; top:100%; }
.body-point:is(:hover,:focus-visible) .hotspot-label { visibility:visible; }
.narrative-hotspot.body-point:not(.person-point) { min-width:44px; min-height:44px; }
.narrative-hotspot.prop-point { width:max-content; height:auto; }
.narrative-hotspot.prop-point:has(> .prop-art):focus-visible {
  outline: none;
}
.prop-point:focus-visible > :deep(.prop-art) {
  filter: drop-shadow(0 0 2px #fff3ca) drop-shadow(0 1px 3px #201c14);
}
.prop-point:has(> .prop-art):focus-visible > .hotspot-label {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.narrative-hotspot.label-point { width:auto; height:auto; min-height:44px; }
.label-point .hotspot-label { position:static; transform:none; }
.label-point:is(:hover,:focus-visible,[aria-pressed="true"]) .hotspot-label { background:#25443d; }
.quiet-markers .world-figures, .quiet-markers .person-point { z-index:1; }
.scene-directory { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(135px,100%),1fr)); align-content:start; gap:4px; }
.scene-directory button { text-align:left; text-wrap:balance; }
.scene-directory button small { display:block; color:#ddc99c; }
@media(max-width:900px){.scene-actor{width:140px;height:200px}}
</style>

<style scoped>
/* Keep the speaker visible while a long list of actions scrolls underneath. */
.narrative-stage > .narrative-inspector.conversation-dock {
  display: flex;
  flex-direction: column;
  gap: 8px;
  grid-area: auto;
  inset: auto auto var(--conversation-bottom, clamp(12px, 3vh, 32px)) 50%;
  transform: translateX(-50%);
  width: min(840px, 100% - 32px);
  height: auto;
  max-height: max(260px, 46%);
  padding: 0 4px 4px;
  overflow: hidden;
  backdrop-filter: none;
}
.conversation-dock > .npc-speech {
  flex: none;
  --dialogue-close-inset: 102px;
  padding-inline-end: 18px !important;
  --bubble-dialogue-height: min(14dvh, 155px);
}
.conversation-dock .conversation-name { margin: 0 136px 3px 0; }
.conversation-dock > .scene-observation {
  gap: 8px;
  overflow-y: auto;
  scrollbar-width: thin;
  padding: 10px 14px;
  background: #102621ed;
  border-radius: 9px;
}
.conversation-dock > .scene-observation:has(> .inspector-actions:empty:only-child) { display: none; }
.conversation-dock > .scene-observation > * { flex: none; }
.narrative-inspector.conversation-dock > .leave-conversation {
  position: absolute;
  inset: 19px 22px auto auto;
  min-height: 28px;
  padding: 2px 8px;
  font-size: 14px;
}
.narrative-inspector.conversation-dock > .page-actions {
  position: absolute;
  inset: 19px 160px auto auto;
  min-height: 28px;
  padding: 2px 6px;
  background: #294c40;
  color: #ffe5a5;
  font-size: 14px;
  border: 1px solid #ba9b63;
  border-radius: 6px;
}
.conversation-dock:has(.page-actions) .conversation-name { margin-right: 220px; }
.conversation-dock:has(.page-actions) { --dialogue-hint-inset: 254px; }
.conversation-dock:has(.recall-speaker) > button:is(.leave-conversation,.page-actions) { top: 16px; }
@media (max-width: 600px) {
  .conversation-dock:has(.page-actions) .conversation-name { margin-right: 136px; }
  .narrative-inspector.conversation-dock > .page-actions {
    position: static;
    padding: 0;
    min-height: 24px;
    align-self: flex-end;
  }
}
.narrative-inspector.conversation-dock > .recall-speaker {
  align-self: flex-start;
  margin-right: 86px;
  padding: 4px 10px;
}
.narrative-inspector.conversation-dock:has(> .recall-speaker) {
  padding: 12px 16px;
}
@media (min-width: 901px) {
  .conversation-dock .inspector-actions:has(> button + button):not(:has(> :not(button))) {
    display: grid;
    grid-template-columns: repeat(auto-fit,minmax(min(100%, 220px),1fr));
  }
}
.narrative-stage.inspecting .narrative-heading > small{display:none}
.narrative-stage .narrative-inspector.beside-speaker { width:min(35%,450px); padding:14px; }
@media(prefers-reduced-motion:no-preference) {
  .speech-bubble.npc-speech, .beside-speaker .inspector-actions {animation:nearby-in 240ms ease-out backwards}
  @keyframes nearby-in {from{opacity:0}}
}
.narrative-inspector.conversation-actions{top:auto;bottom:16px;max-height:min(var(--story-inspector-limit,66%),580px);height:auto;width:min(720px,50%)}
@media(min-width:901px){.conversation-actions.panel-left{left:22px;right:auto}}
@media(max-width:900px){.narrative-inspector.conversation-actions{left:16px;right:16px;bottom:16px;width:auto;max-height:46%}}
</style>

<style scoped>
@media(min-width:901px){.compact-inspector .narrative-inspector:not(.conversation-actions,.conversation-dock):not(.battle-inspector){top:100px}}
.compact-inspector .narrative-inspector-heading{position:sticky;top:-20px;padding:8px 0;background:#102720;z-index:2}
.compact-inspector .scene-observation{gap:10px}
</style>
