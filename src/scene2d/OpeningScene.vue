<script setup lang="ts">
import PassingSword from "../field-signs/PassingSword.vue";
import FieldSign from "../field-signs/FieldSign.vue";
import ForestClueLayer from "./ForestClueLayer.vue";
import FerryBasket from "./FerryBasket.vue";
import ShrineLetter from "./ShrineLetter.vue";
import WoodenArrow from "../presentation/WoodenArrow.vue";
import SpokenDialogue from '../presentation/dialogue/SpokenDialogue.vue';
import DialoguePanel from '../presentation/dialogue/DialoguePanel.vue';
import RescueCombat from "../opening-combat/RescueCombat.vue";
import { useBattleSettlement } from './combat/battle-settlement';
import { useRescueBattleField } from "../opening-combat/battle-presentation";
import {
  computed,
  nextTick,
  onMounted,
  onBeforeUnmount,
  ref,
  watch,
} from "vue";
import type { State, Intent } from "../core";
import {
  adventureScenes,
  ferryReply,
  rescueChoices,
  type AdventureAction,
} from "../adventure";
import { characterArt, heroArt } from "../presentation/art";
import ArrivalChoices from '../initiation/ArrivalChoices.vue';
import ArrivalPouch from "../initiation/ArrivalPouch.vue";
import { ferryArrivalFoot, ferryPouchPoint } from "../initiation/arrival-presentation";
import { arrivalActive, hasCultivationKit } from '../initiation/rules';
import { traces } from "../qi-journey/traces";
import QiOrigin from "../qi-journey/QiOrigin.vue";
import OriginNotes from "../OriginNotes.vue";
import { dialogueLead } from "../reading";
import { bellHitArea, bellPosition } from "./apothecary-bell";
import { shrineGateArea, shrineGateCenter, shrineHerbsArea } from "./shrine-props";
import { openingScene, rescuePreviewText } from "./opening";
import { useSpeechBubble } from "./speech-bubble";
import "./speech-bubble.css";
import type { StageHandle, StagePersonBounds } from "./renderer";
const props = defineProps<{ game: State; busy: boolean }>();
const traceSounds: Record<string, import("../sound-cues").SoundCue> = {
  wake: "water-drop", ash: "study", moss: "stone-echo", mortar: "stone-echo",
};
const emit = defineEmits<{ sound: [cue: import("../sound-cues").SoundCue]; act: [intent: Intent]; cultivate: []; finishing: [active: boolean] }>();
const { finish: rescueFinish, aftermath: rescueAftermath, skip: skipRescue, submit: submitRescue } = useRescueBattleField(
  () => props.game, active => emit("finishing", active),
);
const { result: rescueSettlement } = useBattleSettlement('rescue');
const rescueFrame = computed(() => rescueFinish.value ?? (rescueSettlement.value ? rescueAftermath.value : undefined));
const rescueVisible = computed(() => !!props.game.adventure.rescue || !!rescueFrame.value);
const visibleAdventure = computed(() => rescueFrame.value?.game.adventure ?? props.game.adventure);
function rescueAction(intent: Intent) {
  submitRescue(intent);
  emit("act", intent);
}
const arriving = computed(() => arrivalActive(props.game));
const arrivalPhase = computed(() => props.game.qiJourney.narrative.initiation.arrival);
const firstBreath = computed(() => arriving.value && arrivalPhase.value === "sensed");
const pouchOnLanding = computed(() => arriving.value && arrivalPhase.value === "landed");
const heroImage = computed(() => characterArt(heroArt(props.game.social.gender, props.game.realm)));
const opening = computed(() => openingScene(visibleAdventure.value));
const arrivalRevealed = ref(false);
const swordPassed = ref(false);
const scene = computed(() => {
  const scene = opening.value;
  if (!arriving.value) return scene;
  const lead = arrivalPhase.value === "landed" ? "船刚靠岸，药包还在踏板旁。" :
    arrivalPhase.value === "unloaded" ? "药包已搁稳。歇一口气，辨辨雨里的灵息。" : "上山之前，想想自己为何来求道。";
  return {...scene, title:'初到听松', lead, objects:scene.objects.filter(o=>o.id==='origin')};
});
const locked = computed(
  () =>
    props.busy || rescueVisible.value ||
    props.game.status !== "alive" ||
    !!(
      props.game.pending ||
      props.game.social.scene ||
      props.game.social.arena.duel ||
      props.game.expedition.duel ||
      props.game.foundationJourney.duel
    ),
);
const selected = ref(props.game.adventure.step === "home" ? "herbs" : "");
const root = ref<HTMLElement>();
const interaction = ref<HTMLElement>();
const fieldDialogue = ref<InstanceType<typeof DialoguePanel>>();
const pharmacyDialogue = ref<InstanceType<typeof DialoguePanel>>();
const bubbleStyle = useSpeechBubble(root, () => target.value?.foot ? {...target.value, y: target.value.foot.y - 25} : target.value, () => interaction.value, 152);
const responseTarget = ref("");
const firstMeeting = computed(() => target.value?.id === 'luchi' && ['invitation', 'ferry'].includes(props.game.adventure.step));
const firstMeetingLines = computed(() => props.game.adventure.result === ferryReply
  ? dialogueLead(ferryReply, "陆迟").split("\n")
  : [target.value?.speech ?? ""]);
const notesOpen = ref(false);
const walking = ref(false);
const performance = ref("");
const resultOpen = ref(false);
const target = computed(() =>
  scene.value.objects.find((o) => o.id === selected.value),
);
const choices = computed(() => target.value?.options.map(option => ({
  ...option, hint: rescuePreviewText(props.game, option.action),
})) ?? []);
const litStone = computed(() => target.value?.id === 'mortar' && props.game.qiJourney.traces?.includes('mortar'));
const shrineCord = computed(() => visibleAdventure.value.step === "shrine" && target.value?.id === "exit" && target.value.kind === "person");
const pharmacyConversation = computed(() => shrineCord.value || (scene.value.key === 'apothecary' && target.value?.kind === 'person'));
const speechOnly = computed(() => !pharmacyConversation.value && target.value?.kind === "person" &&
  !!target.value.speech && !target.value.options.length);
const spokenLines = computed(() => {
  if (!target.value?.speech) return [];
  if (firstMeeting.value) return firstMeetingLines.value;
  const reply = responseTarget.value === selected.value && dialogueLead(props.game.adventure.result, target.value.speaker);
  return (reply || target.value.speech).split('\n');
});
const host = ref<HTMLElement>();
const personBounds = ref<StagePersonBounds>({});
const worldObjectBounds = ref<StagePersonBounds>({});
const forestObjectBounds: StagePersonBounds = {
  rope: { left: "46%", top: "18%", width: "max(44px, 7%)", height: "max(44px, 16%)" },
  prints: { left: "46.9%", top: "47%", width: "max(44px, 6%)", height: "max(44px, 11%)" },
};
function pixelBounds(rect: { left: number; top: number; width: number; height: number }) {
  return { left: rect.left + "px", top: rect.top + "px", width: rect.width + "px", height: rect.height + "px" };
}
const objectBounds = computed(() => scene.value.key === "forest" ? forestObjectBounds : worldObjectBounds.value);
const bellLayout = ref<{
  caption: { left: string; top: string };
  xPercent: number;
}>();
let entry: {x:number;y:number} | undefined;
const ready = ref(false),
  failed = ref(false);
let stage: StageHandle | undefined,
  revision = 0,
  disposed = false;
async function boot(preservePosition = false) {
  const retainedPosition = preservePosition ? stage?.getPosition?.() : undefined;
  const ticket = ++revision;
  walking.value = false;
  performance.value = "";
  stage?.destroy();
  stage = undefined;
  personBounds.value = {};
  worldObjectBounds.value = {};
  bellLayout.value = undefined;
  ready.value = false;
  failed.value = false;
  if (!host.value) return;
  const { clientWidth, clientHeight } = host.value;
  if (scene.value.key === "apothecary" && clientWidth && clientHeight) {
    const bell = bellPosition(clientWidth, clientHeight);
    worldObjectBounds.value = { ward: pixelBounds(bellHitArea(clientWidth, clientHeight)) };
    bellLayout.value = {
      caption: { left: bell.x + "px", top: (bell.y + 28 * Math.min(clientWidth / 1200, clientHeight / 760)) + "px" },
      xPercent: bell.x / clientWidth * 100,
    };
  }
  if (scene.value.key === "shrine" && clientWidth && clientHeight) {
    const herbs = scene.value.objects.find(object => object.id === "herbs");
    worldObjectBounds.value = { gate: pixelBounds(shrineGateArea(clientWidth, clientHeight)) };
    if (herbs) worldObjectBounds.value.herbs = pixelBounds(shrineHerbsArea(clientWidth, clientHeight, herbs));
  }
  try {
    const { mountStage } = await import("./renderer");
    if (disposed || ticket !== revision || !host.value) return;
    const s = scene.value;
    stage = mountStage(
      host.value,
      {
        sceneKey: s.key,
        entry: retainedPosition ?? entry ?? (arriving.value ? ferryArrivalFoot(pouchOnLanding.value) : undefined),
        prepared: props.game.adventure.ready,
        method: props.game.adventure.method,
        rescued: props.game.adventure.step === "home",
        heroSequence: props.game.social.gender !== 'female' && props.game.realm === 0
          ? {url:'/art/scene2d/hero-actions-v1.png',frameWidth:384,frameHeight:512} : undefined,
        onPerformance: (caption) => { if(ticket===revision)performance.value=caption; },
        heroWalk: props.game.social.gender !== 'female' && props.game.realm === 0
          ? { url: '/art/scene2d/hero-qi-walk-v2.png', frameWidth: 384, frameHeight: 512 } : undefined,
        onMotion: (value) => { if(ticket === revision) walking.value = value; },
        heroAction: characterArt(
          heroArt(props.game.social.gender, props.game.realm),
          "guard",
        ),
        image: s.image,
        hero: heroImage.value,
        heroCharacter: heroArt(props.game.social.gender, props.game.realm),
        objects: opening.value.objects,
        firstBreath: firstBreath.value,
        hideSceneProps: arriving.value,
        calm: s.calm,
        gate: s.key === "shrine",
        reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      },
      (bounds) => {
        if (ticket === revision) {
          personBounds.value = bounds;
          ready.value = true;
          stage?.settle(scene.value.calm);
          syncScene();
          showKeyboardFocus(document.activeElement);
          if (target.value?.kind === "person" || target.value?.id === "ward") approachSelected();
        }
      },
    );
  } catch {
    if (ticket === revision) failed.value = true;
  }
}
let resizeObserver: ResizeObserver | undefined;
let resizeTimer: ReturnType<typeof setTimeout> | undefined;
onMounted(() => {
  window.addEventListener("keydown", sceneKeydown, true);
  void boot();
  if (typeof ResizeObserver !== "undefined" && host.value) {
    let size = `${host.value.clientWidth}:${host.value.clientHeight}`;
    resizeObserver = new ResizeObserver(() => {
      const next = `${host.value?.clientWidth}:${host.value?.clientHeight}`;
      if (next === size) return;
      size = next;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => void boot(true), 150);
    });
    resizeObserver.observe(host.value);
  }
});
watch(
  () => scene.value.key,
  async (now, before) => {
    entry = now === "apothecary" && (before === "forest" || before === "shrine") ? {x:82,y:84} : now === "shrine" ? {x:30,y:84} : undefined;
    selected.value = "";
    arrivalRevealed.value = false;
    notesOpen.value = false;
    resultOpen.value = false;
    responseTarget.value = "";
    void boot();
    await nextTick();
    host.value
      ?.closest(".game-layout")
      ?.scrollTo({ top: 0, behavior: "instant" });
  },
);
watch(arriving, async (now) => {
  syncScene();
  if (now || selected.value !== "origin" || scene.value.key !== "ferry") return;
  selected.value = "";
  arrivalRevealed.value = true;
  await nextTick();
  const basket = root.value?.querySelector<HTMLButtonElement>('[data-object="basket"]');
  if (basket && !basket.closest('[inert]')) basket.focus({ preventScroll: true });
});
watch(arrivalPhase, (phase, before) => {
  if (arriving.value && before === "unloaded" && phase === "sensed" && !document.hidden) {
    stage?.playFirstBreath?.();
    emit("sound", "discern");
  }
  if (arriving.value && before === "landed" && phase === "unloaded") {
    swordPassed.value = true;
    emit("sound","sword-parry");
    const foot = ferryArrivalFoot(false);
    stage?.walkTo?.(foot.x, foot.y, ferryPouchPoint(false).x);
  }
});
watch(
  () => visibleAdventure.value.step,
  (now, before) => {
    if (now === "home" && before === "shrine") selected.value = "herbs";
  },
);
watch(
  () => scene.value.calm,
  (calm) => stage?.settle(calm),
);
watch(firstBreath, syncScene);
function syncScene() {
  stage?.sync?.({
    prepared: props.game.adventure.ready,
    firstBreath: firstBreath.value,
    method: props.game.adventure.method,
    rescued: props.game.adventure.step === "home",
    hideSceneProps: arriving.value,
  });
}
watch(
  () => [
    props.game.adventure.ready,
    props.game.adventure.step,
    props.game.adventure.method,
    !!props.game.adventure.rescue,
  ] as const,
  ([, step], [, , , foughtRescue]) => {
    syncScene();
    // Active rescue already plays its own departure in the battle field.
    if (step === "home" && foughtRescue) stage?.skipPerformance?.();
  },
);
watch(
  () => props.game.adventure.result,
  (result) => {
    if (result) responseTarget.value = selected.value;
  },
);
function closeInteraction() {
  const previous = selected.value;
  selected.value = "";
  nextTick(() => {
    const button = root.value?.querySelector<HTMLButtonElement>(`[data-object="${previous}"]`);
    button?.focus({ preventScroll: true });
    showKeyboardFocus(document.activeElement);
  });
}
function showKeyboardFocus(target: EventTarget | null) {
  const button = target instanceof HTMLButtonElement && root.value?.contains(target) &&
    target.matches("[data-object]:focus-visible") ? target : undefined;
  stage?.setKeyboardFocus?.(button?.dataset.object);
}
function sceneKeydown(event: KeyboardEvent) {
  const motion: Record<string, [number,number]> = {w:[0,-5],s:[0,5],a:[-5,0],d:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5],ArrowLeft:[-5,0],ArrowRight:[5,0]};
  const direction = motion[event.key];
  // Ground must own focus. Never steal typing or menu/choice navigation.
  if (direction && document.activeElement === root.value && !locked.value && !root.value?.closest('[inert]')) {
    event.preventDefault(); event.stopPropagation(); selected.value=''; stage?.nudge?.(...direction); return;
  }
  if (
    !root.value?.closest("[inert]") &&
    event.key === "Escape" &&
    (selected.value || notesOpen.value || resultOpen.value || walking.value || performance.value)
  ) {
    event.stopPropagation();
    event.preventDefault();
    stage?.skipPerformance?.();
    stage?.stop?.();
    closeInteraction();
    notesOpen.value = false;
    resultOpen.value = false;
  }
}
onBeforeUnmount(() => {
  window.removeEventListener("keydown", sceneKeydown, true);
  resizeObserver?.disconnect();
  clearTimeout(resizeTimer);
  disposed = true;
  revision++;
  stage?.destroy();
});
function walkGround(event: PointerEvent) {
  stage?.setKeyboardFocus?.();
  if (locked.value || event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
  const bounds=(event.currentTarget as HTMLElement).getBoundingClientRect();
  if(!bounds.width || !bounds.height) return;
  selected.value='';notesOpen.value=false;root.value?.focus({preventScroll:true});
  stage?.walkTo?.((event.clientX-bounds.left)/bounds.width*100,(event.clientY-bounds.top)/bounds.height*100);
}
watch(locked, (value) => { if(value) {stage?.stop?.();stage?.skipPerformance?.();} });
function select(id: string) {
  if (locked.value) return;
  notesOpen.value = false;
  stage?.skipPerformance?.();
  if (id === selected.value && target.value?.kind === "person") {
    (pharmacyConversation.value ? pharmacyDialogue.value : fieldDialogue.value)?.reopen();
    return;
  }
  const changed = selected.value !== id;
  if (changed) resultOpen.value = false;
  selected.value = id;
  if (changed && target.value?.hiddenTrace && traceSounds[id]) emit("sound", traceSounds[id]);
  if (target.value?.kind !== "person" || responseTarget.value !== id) responseTarget.value = "";
  // Only free, unambiguous actions. Keep scouting unprepared and all choices explicit.
  const options = target.value?.options;
  const only = options?.length === 1 ? options[0]?.action : undefined;
  if (!arriving.value && only === "inspect" && id === "basket") {
    approachSelected();
    emit("act", { type: "adventure", action: only });
    return;
  }
  if (id === "exit" && only === "depart" &&
      (scene.value.key === "ferry" || (scene.value.key === "apothecary" && props.game.adventure.ready))) {
    act(only);
    return;
  }
  approachSelected();
}
function approachSelected() {
  const o = target.value;
  if (!o) return;
  stage?.focus?.(o.id);
  if (o.id === "origin") {
    const foot = ferryArrivalFoot(pouchOnLanding.value);
    stage?.walkTo?.(foot.x, foot.y, ferryPouchPoint(pouchOnLanding.value).x);
  } else if (o.id === "ward" && bellLayout.value) stage?.move(bellLayout.value.xPercent, o.y);
  else if (o.id === "gate" && host.value?.clientWidth) {
    const { clientWidth, clientHeight } = host.value;
    const gate = shrineGateCenter(clientWidth, clientHeight);
    stage?.move(gate.x / clientWidth * 100, o.y);
  }
  else if (o.foot) stage?.walkTo?.(o.foot.x + (o.foot.x < 40 ? 9 : -9), o.foot.y, o.foot.x);
  else stage?.move(o.x, o.y);
}
function act(action: AdventureAction) {
  if (locked.value) return;
  stage?.skipPerformance?.();
  stage?.skipWalk?.();
  if (action === "finish") emit("cultivate");
  else emit("act", { type: "adventure", action });
}
</script>
<template>
  <section ref="root" class="opening-stage" :class="{ 'rehearsing-cord': pharmacyConversation && target?.id === 'luchi', 'arrival-revealed': arrivalRevealed }" tabindex="0" aria-label="寻人主线" aria-keyshortcuts="W A S D ArrowUp ArrowDown ArrowLeft ArrowRight">
    <RescueCombat v-if="rescueVisible" :game="game" :busy="busy" :terminal="rescueFrame?.snapshot" :terminal-art="rescueFrame?.art" @act="rescueAction" @skip="skipRescue" />
    <div
      class="stage-world"
      @pointerdown="walkGround"
      @focusin="showKeyboardFocus($event.target)"
      @focusout="stage?.setKeyboardFocus?.()"
      :style="{ backgroundImage: `url(${scene.image})` }"
    >
      <div ref="host" class="stage-canvas" :class="{ 'first-breath': firstBreath }" :style="{visibility:rescueVisible ? 'hidden' : undefined}" aria-hidden="true"></div>
      <img
        v-if="arriving && !ready"
        class="arrival-standin"
        :src="heroImage"
        :style="{ left: ferryArrivalFoot(pouchOnLanding).x + '%', top: ferryArrivalFoot(pouchOnLanding).y + '%' }"
        alt=""
        draggable="false"
      />
      <div class="stage-shade" aria-hidden="true"></div>
      <PassingSword v-if="swordPassed && scene.key==='ferry'" />
      <FieldSign v-if="!rescueVisible && !notesOpen && !performance && !arriving" scene="opening" :game="game" :busy="locked"
        @inspect="selected=''; stage?.skipWalk?.()" @act="emit('act',$event)" />
      <component :is="scene.key === 'forest' ? ForestClueLayer : 'div'" :style="scene.key === 'forest' ? undefined : { display: 'contents' }">
        <template v-for="o in rescueVisible ? [] : scene.objects" :key="o.id">
          <ArrivalPouch
            v-if="o.id === 'origin'"
            :landed="pouchOnLanding"
            :label="arriving ? '药包' : o.name"
            :selected="selected === o.id"
            :disabled="locked"
            @inspect="select(o.id)"
          />
          <FerryBasket
            v-else-if="o.id === 'basket'"
            :label="o.name"
            :style="{ left: o.x + '%', top: o.y + '%' }"
            :selected="selected === o.id"
            :disabled="locked"
            :searched="game.adventure.clue"
            @inspect="select(o.id)"
          />
          <button
            v-else
            class="scene-object"
            :class="{
              selected: selected === o.id,
              person: o.kind === 'person',
              'person-body': o.kind === 'person' && personBounds[o.id],
              'physical-object': o.kind === 'object',
              'hidden-trace': o.hiddenTrace,
              'object-bounds': objectBounds[o.id],
              exit: o.kind === 'exit',
            }"
            :data-object="o.id"
            :style="(o.kind === 'person' && personBounds[o.id]) || objectBounds[o.id] || { left: o.x + '%', top: o.y + '%' }"
            :aria-label="o.kind === 'person' ? o.name : undefined"
            :disabled="locked"
            :aria-pressed="selected === o.id"
            @click="select(o.id)"
          >
            <WoodenArrow v-if="o.kind === 'exit'" signpost />
            <span>{{ o.name }}</span>
          </button>
        </template>
      </component>
    </div>
    <div v-if="performance && target?.id === 'ward' && game.adventure.method === 'ward'" class="bell-caption" role="status" :style="bellLayout?.caption">{{ performance }}</div>
    <div v-else-if="performance" class="performance-caption" role="status"><span>{{performance}}</span><button @click="stage?.skipPerformance?.()">跳过演出</button></div>
    <header v-if="!rescueVisible" class="scene-heading">
      <span>听松山</span>
      <h2>{{ scene.title }}</h2>
      <button
        class="notes-toggle"
        :aria-expanded="notesOpen"
        @click="
          notesOpen = !notesOpen;
          selected = '';
        "
      >
        沿途见闻与现场详情
      </button>
    </header>
    <aside v-if="!rescueVisible && !pharmacyConversation && !speechOnly && target?.id !== 'ward'" class="scene-objective" aria-label="眼前的事">
      <span>{{ arriving ? "我的求道之始" : scene.objective }}</span>
      <p v-if="scene.shrineResult" class="shrine-result" role="status">{{ scene.shrineResult }}</p>
      <p>{{ scene.lead }}</p>
      <small v-if="game.adventure.step === 'home'">阵光散去 · 药工已脱险</small>
    </aside>
    <DialoguePanel ref="fieldDialogue" as="aside" :key="target?.id" :content="spokenLines" v-if="!rescueVisible && !pharmacyConversation && !performance && target?.kind === 'person' && target.speech"
      class="speech-bubble npc-speech" :style="bubbleStyle" :data-tail-side="bubbleStyle?.['--bubble-side']" aria-label="人物对白">
      <strong>{{ target.speaker || target.name }}</strong>
      <SpokenDialogue :key="target.id" :lines="spokenLines" />
    </DialoguePanel>
    <div
      v-show="!performance && !rescueVisible && !speechOnly"
      ref="interaction"
      class="stage-interaction"
      :class="{
        'has-target': !!target,
        'arrival-interaction': arriving,
        'compact-target': target && target.id !== 'origin' && target.options.length <= 1,
        'physical-interaction': target?.kind === 'object' && target.id !== 'origin',
        'shrine-object': scene.key === 'shrine' && (target?.id === 'herbs' || target?.id === 'gate' || target?.id === 'mortar'),
        'pharmacy-talk': pharmacyConversation || target?.id === 'ward',
        'rope-talk': pharmacyConversation && target?.id === 'luchi',
        'cord-signal': shrineCord,
      }"
      aria-label="冒险操作区"
      aria-live="polite"
    >
      <div v-if="target">
        <img
          v-if="target.portrait && target.kind !== 'person'"
          class="speaker-portrait"
          :src="target.portrait"
          :alt="target.speaker || target.name"
        />
        <div class="interaction-title">
          <h3>
            {{ arriving ? "药包" : target.speaker || target.name }}
          </h3>
          <button @click="closeInteraction" aria-label="收起现场操作">×</button>
        </div>
        <DialoguePanel v-if="pharmacyConversation" ref="pharmacyDialogue" class="pharmacy-speech" :content="spokenLines">
          <SpokenDialogue aria-label="人物对白" tone="dark" :lines="spokenLines" />
        </DialoguePanel>
        <p v-if="!arriving && !litStone && target.detail && !(target.id === 'ward' && responseTarget === selected && scene.briefResult)" class="observation">{{ target.detail }}</p>
        <div v-if="target.id === 'moss' || target.id === 'mortar'" class="object-actions">
          <p v-if="game.qiJourney.traces?.includes(target.id)" role="status">{{ traces[target.id].result }}</p>
          <button v-else :disabled="locked" @click="emit('act', { type:'qiJourney', action: target.id === 'moss' ? 'entry:moss' : 'entry:mortar' })">{{ traces[target.id].action }}</button>
        </div>
        <ShrineLetter v-if="litStone" />
        <ArrivalChoices v-if="arriving" :game="game" :busy="locked" @act="stage?.skipWalk?.(); emit('act', $event)" />
        <QiOrigin v-else-if="target.id==='origin'" :game="game" :busy="busy" @act="emit('act',$event)" />
        <p
          v-if="!scene.shrineResult && !(game.adventure.step === 'home' && target.id === 'herbs') &&
            (target.kind !== 'person' || !dialogueLead(game.adventure.result, target.speaker)) && responseTarget === selected && scene.briefResult"
          class="immediate-response"
          role="status"
        >
          {{ target.id === 'ward' ? game.adventure.result : scene.briefResult }}
        </p>
        <div v-if="target.options.length" class="object-actions">
          <button v-if="shrineCord && game.adventure.ready" :disabled="locked" @click="select('gate')">去看阵门</button>
          <button
            v-for="option in choices"
            :key="option.action"
            :aria-label="option.label.includes(option.shortLabel) ? option.label : option.shortLabel + ' · ' + option.label"
            :aria-description="option.hint || undefined"
            :disabled="
              locked || (option.action === 'prepare' && game.adventure.ready)
            "
            @click="act(option.action)"
          >
            <span>{{ option.shortLabel }}</span>
            <small
              v-if="
                option.label !== option.shortLabel &&
                option.action === 'prepare'
              "
              >{{ option.label }}</small
            >
            <small v-else-if="game.adventure.step === 'home'">{{
              option.action === "return"
                ? rescueChoices.roots.hint
                : hasCultivationKit(game) ? rescueChoices.supplies.hint : rescueChoices.supplies.deferredHint
            }}</small>
            <small v-else-if="option.hint">{{ option.hint }}</small>
          </button>
        </div>
      </div>
      <small v-if="failed">场景画面暂未载入，仍可点现场名称继续。</small>
    </div>
    <div
      v-if="game.adventure.result && !scene.shrineResult && !notesOpen && !rescueVisible"
      class="opening-receipt"
      :class="{ 'receipt-open': resultOpen, 'at-gate': target?.id === 'gate' }"
    >
      <button :aria-expanded="resultOpen" @click="resultOpen = !resultOpen">
        {{ resultOpen ? "收起经过" : "刚才发生的事" }}
        {{ resultOpen ? "−" : "+" }}
      </button>
      <p v-show="resultOpen" class="settled-response" role="status">
        {{ game.adventure.result }}
      </p>
    </div>
    <section
      v-if="notesOpen"
      class="scene-notes"
      aria-label="沿途见闻与现场详情"
    >
      <div class="interaction-title">
        <h3>沿途见闻</h3>
        <button aria-label="收起见闻" @click="notesOpen = false">×</button>
      </div>
      <p>{{ adventureScenes[game.adventure.step].body }}</p>
      <OriginNotes :game="game" :busy="busy" @act="emit('act', $event)" />
      <small>这段寻人不推进修行年月；走动和观察不消耗物资。</small>
    </section>
    <p
      v-if="!arriving && !target && !notesOpen && !rescueVisible && !walking && !performance"
      class="stage-help"
    >
      WASD / 方向键行走 · 点击人物、物件或路标 <span>· Tab 选择 / Enter 查看</span>
    </p>
  </section>
</template>
<style scoped>
.opening-stage > .stage-interaction.pharmacy-talk {
  width: min(440px, calc(100% - 32px));
  box-sizing: border-box;
  left: auto;
  right: 3%;
  transform: none;
  max-height: 46%;
}
@media (min-width: 901px) {
  .opening-stage > .stage-interaction.rope-talk { left: 3%; right: auto; }
  .rehearsing-cord > .opening-receipt { left: auto; right: 3%; }
  .opening-receipt.at-gate.receipt-open { top: 31%; bottom: auto; }
  .opening-stage > .stage-interaction.compact-target { max-width: 460px; margin-inline: auto; }
}
.cord-signal .object-actions button { flex-basis: 42%; }
.cord-signal .object-actions button:nth-child(3) { flex-basis: 100%; padding-block: 5px; }
/* The dialogue already names Lu Chi. Leave his hands and the signal visible. */
.rehearsing-cord [data-object="luchi"].selected:not(:focus-visible) > span {
  opacity: 0;
}
.pharmacy-talk .spoken-dialogue { margin-top: 8px; }
@media (max-width: 900px) {
  .opening-stage > .stage-interaction.pharmacy-talk { right: 16px; }
}

.bell-caption {
  position: absolute;
  z-index: 3;
  margin-top: 56px;
  transform: translateX(-50%);
  width: max-content;
  max-width: min(85%, 25em);
  padding: 5px 12px;
  color: #f6e9c8;
  background: #192c25ed;
  border-bottom: 1px solid #b79d68;
  pointer-events: none;
}
.performance-caption {position:absolute;z-index:9;bottom:110px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:24px;background:#102b25e8;border:1px solid #ad9768;padding:10px 20px;color:#efdfb9;}
.performance-caption button {color:inherit;background:transparent;border:1px solid #ad9768;padding:8px;}
.opening-stage:focus {outline:none;}
.opening-stage:focus-visible {box-shadow:inset 0 0 0 2px #c9b779;}
.opening-stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 420px;
  color: #f4ead2;
  isolation: isolate;
  overflow: hidden;
}
.stage-world,
.stage-canvas,
.stage-shade {
  position: absolute;
  inset: 0;
}
.stage-world {
  background-size: cover;
  background-position: center;
}
.arrival-standin {
  position: absolute;
  height: min(19.6vw, 31vh);
  transform: translate(-50%, -100%);
  pointer-events: none;
}
.stage-canvas :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
  margin: 0 !important;
}
.stage-shade {
  pointer-events: none;
  background: linear-gradient(
    180deg,
    #061519b3,
    transparent 32%,
    transparent 70%,
    #061519bd
  );
}
.scene-heading {
  display: block;
  height: auto;
  border: 0;
  margin: 0;
  padding: 0;
  background: transparent;
  position: absolute;
  top: 100px;
  left: 32px;
  text-shadow: 0 2px 8px #000;
}
.scene-heading > span {
  font-size: 12px;
  letter-spacing: 5px;
  color: #dcc79d;
}
.scene-heading h2 {
  margin: 4px 0 12px;
  font-size: 30px;
  font-weight: 500;
  letter-spacing: 4px;
}
.opening-stage button {
  color: #f4ead2;
  cursor: pointer;
}
.notes-toggle,
.opening-receipt > button {
  background: #102923b8;
  border: 1px solid #b6a07666;
  padding: 8px 12px;
  font-size: 12px;
}
.scene-objective {
  position: absolute;
  right: 30px;
  top: 112px;
  width: 240px;
  border-right: 2px solid #c7ad75;
  padding: 0 14px;
  text-shadow: 0 2px 5px #000;
  pointer-events: none;
}
.scene-objective > span {
  color: #ecd39c;
  font-size: 13px;
}
.scene-objective p {
  font-size: 14px;
  line-height: 1.7;
  margin: 6px 0;
}
.scene-objective small {
  color: #e0edbe;
}
.scene-objective .shrine-result {
  padding-left: 10px;
  border-left: 2px solid #c7ad75;
}
.opening-stage .scene-object {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 44px;
  height: 44px;
  padding: 0;
  display: grid;
  place-items: center;
  overflow: visible;
  border: 0;
  background: transparent;
  font-size: 14px;
  text-shadow:
    0 2px 5px #000,
    0 0 8px #000;
  white-space: nowrap;
}
.hidden-trace::before {
  content:"";
  width:6px;
  height:6px;
  border-radius:50%;
  background:#fff7ce;
  box-shadow:0 0 6px 2px #a9f6cf, 0 0 16px 5px #86e5bc91;
  animation: trace-light 3.6s ease-in-out infinite alternate;
}
.hidden-trace[data-object="wake"]::before { width:22px; height:6px; background:transparent; border:1px solid #ffecc0; }
.hidden-trace[data-object="moss"]::before { width:2px; height:15px; transform:rotate(35deg); box-shadow:-5px 3px #c5efd7,5px -2px #b3f6c9,0 0 9px 4px #98ffbaaa; }
.hidden-trace:not(:hover,:focus-visible,.selected) > span { opacity:0; pointer-events:none; }
@keyframes trace-light { from { opacity:.28; } to { opacity:1; } }
@media (prefers-reduced-motion:reduce) { .hidden-trace::before { animation:none; } }
/* Keep the caption outside the artwork's click area. */
.scene-object > span:last-child {
  position: absolute;
  top: calc(100% - 4px);
  left: 50%;
  transform: translateX(-50%);
  padding: 3px 8px;
  border-bottom: 1px solid #d8bd7f88;
  background: #0b2326a8;
}
.opening-stage button:focus-visible {
  outline: 2px solid #ffdb91;
  outline-offset: 4px;
}
.opening-stage .stage-world :deep(button[data-object]:focus-visible) {
  outline: none;
}
.stage-world :deep(button[data-object]:focus-visible > span:last-child) {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.stage-world :deep(button[data-object]:focus-visible > :is(img, .wooden-arrow)) {
  filter: drop-shadow(0 0 2px #fff3ca) drop-shadow(0 1px 3px #201c14);
}
/* These three objects are painted into the backdrop. Light the artwork in place. */
.scene-object:is([data-object="rope"], [data-object="ward"], [data-object="gate"]):focus-visible::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  backdrop-filter: brightness(1.22);
  mask-image: radial-gradient(ellipse, black 35%, transparent 73%);
}
.stage-interaction {
  position: absolute;
  bottom: 90px;
  left: 50%;
  transform: translateX(-50%);
  width: min(860px, calc(100% - 64px));
  z-index: 3;
}
.stage-interaction.has-target,
.scene-notes {
  border: 1px solid #a18b5d88;
  background: linear-gradient(120deg, #102720f5, #142827ee);
  box-shadow: 0 10px 40px #0008;
  padding: 18px 24px;
  backdrop-filter: blur(14px);
}
.stage-interaction.has-target {
  max-height: 44%;
  overflow: auto;
}
.interaction-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
.interaction-title h3 {
  margin: 0;
  color: #e5cc94;
  font-size: 17px;
}
.interaction-title button {
  background: transparent;
  border: 1px solid #687d6c;
  min-width: 36px;
  min-height: 32px;
}
.stage-interaction p {
  margin: 8px 0;
  font-size: var(--scene-panel-text);
  line-height: 1.65;
}
/* The object's description stands apart from the choices below it. */
.stage-interaction .observation {
  padding-left: 12px;
  border-left: 2px solid #bca66f88;
  color: #efe2c4;
}
.object-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
.object-actions button {
  flex: 1 1 220px;
  border: 1px solid #a58c57;
  background: #294b3e;
  padding: 10px 14px;
  min-height: 44px;
  font-size: var(--scene-panel-text);
  line-height: 1.5;
  text-align: left;
}
.object-actions small {
  display: block;
  font-size: var(--scene-panel-detail);
  margin-top: 5px;
  line-height: 1.6;
  color: #e1d7bf;
}
.opening-receipt {
  position: absolute;
  left: 32px;
  bottom: 72px;
  z-index: 4;
}
.opening-receipt.receipt-open {
  width: min(350px, calc(100% - 64px));
  max-height: 110px;
  overflow: auto;
  background: #102720fa;
  border: 1px solid #a18b5d88;
  padding: 12px;
}
.settled-response {
  font-size: 14px;
  line-height: 1.8;
}
.opening-receipt .settled-response { margin: 4px 0 0; }

.scene-notes {
  position: absolute;
  left: 32px;
  top: 210px;
  width: min(460px, calc(100% - 64px));
  max-height: calc(100% - 310px);
  overflow: auto;
  z-index: 5;
}
.scene-notes p {
  line-height: 1.85;
  font-size: 15px;
}
.scene-notes small {
  color: #bfbba8;
}
.stage-help {
  position: absolute;
  bottom: 92px;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 12px;
  color: #e3d5b5;
  pointer-events: none;
  text-shadow: 0 2px 6px #000;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
@media (max-width: 600px) {
  .scene-heading {
    top: 88px;
    left: 16px;
  }
  .scene-heading h2 {
    font-size: 23px;
  }
  .scene-heading .notes-toggle {
    padding: 6px;
    font-size: 10px;
  }
  .scene-objective {
    top: 90px;
    right: 12px;
    width: 135px;
    padding: 0 8px;
  }
  .scene-objective p {
    font-size: 12px;
    line-height: 1.5;
  }
  .scene-objective > span,
  .scene-objective small {
    font-size: 10px;
  }
  .opening-stage .scene-object {
    font-size: 11px;
    padding: 4px;
  }
  .stage-interaction {
    bottom: 75px;
    width: calc(100% - 24px);
  }
  .stage-interaction.has-target {
    padding: 12px;
    max-height: 38%;
  }
  .object-actions {
    gap: 6px;
  }
  .object-actions button {
    flex-basis: 115px;
    padding: 8px;
  }
  .opening-receipt {
    left: 12px;
    bottom: 75px;
  }
  .opening-receipt.receipt-open {
    width: min(350px, calc(100% - 24px));
  }
  .stage-interaction.has-target ~ .opening-receipt {
    top: 205px;
    bottom: auto;
  }
  .scene-notes {
    left: 12px;
    top: 195px;
    width: calc(100% - 24px);
    max-height: calc(100% - 285px);
    padding: 14px;
  }
  .stage-help {
    bottom: 110px;
    font-size: 11px;
  }
  .stage-help span {
    display: none;
  }
}

/* The bell hangs above the people at the apothecary. Keep its caption on
   the upper side of the marker while a desktop conversation is open. */
@media (min-width: 901px) and (min-height: 651px) {
  .opening-stage:has(> .speech-bubble) [data-object="ward"] > span:last-child {
    top: auto;
    bottom: calc(100% - 4px);
  }
}

/* PC dialogue is an overlay on the scene, not a new page. */
.speaker-portrait {
  float: left;
  width: 104px;
  height: 138px;
  object-fit: cover;
  object-position: 50% 20%;
  margin: 0 20px 10px 0;
  border: 1px solid #a18b5d88;
  border-radius: 3px;
}
.interaction-title h3 small {
  font-size: 11px;
  color: #b8bdad;
  margin-left: 12px;
  font-weight: normal;
}
.immediate-response {
  border-left: 2px solid #bca66f;
  padding-left: 12px;
  color: #ebdbad;
}
.object-actions {
  clear: both;
}
.opening-stage .scene-object.person-body { transform: none; }
.opening-stage .scene-object.object-bounds { transform: none; }
.scene-object.physical-object:is(:hover, :focus-visible) > span:last-child {
  background: #26453fed;
  border-bottom-color: #e5cb8d;
}
.scene-object.person-body > span { opacity: 0; pointer-events: none; }
.scene-object.person-body:is(:hover, :focus-visible) > span { opacity: 1; }
.opening-stage .scene-object.exit {
  width: 64px;
  height: 62px;
}
@media (min-width: 1000px) {
  .opening-stage {
    background: #08191b;
  }

  .stage-interaction {
    width: min(920px, calc(100% - 80px));
    bottom: 86px;
  }
  .stage-interaction.has-target {
    border-radius: 5px;
    padding: 20px 24px;
    max-height: 48%;
    background: linear-gradient(110deg, #102720fa, #142827ed);
  }
  .stage-interaction.conversation {
    width: min(840px, calc(100% - 80px));
  }
  .stage-interaction .observation {
    font-size: 16px;
    line-height: 1.8;
  }
  .object-actions button {
    flex: 1 1 220px;
    min-height: 44px;
  }
  .scene-objective {
    width: 250px;
  }
}
@media (max-width: 600px) {
  .speaker-portrait {
    width: 60px;
    height: 82px;
    margin-right: 12px;
  }
}
.opening-stage > .stage-interaction.has-target.physical-interaction {
  --bronze-edge: 16px;
  padding-inline: 20px;
}
@media (min-width: 1100px) {
  /* Keep the gate, wall inscription and herb bed visible while comparing them. */
  .opening-stage > .stage-interaction.has-target.shrine-object {
    left: auto;
    right: 24px;
    transform: none;
    width: min(390px, 31%);
    padding: 16px 20px;
    box-sizing: border-box;
  }
}
@media (max-width: 600px) {
  .opening-stage > .stage-interaction.has-target.shrine-object {
    top: 205px;
    bottom: auto;
    max-height: min(36%, calc(72% - 205px));
  }
}
.opening-stage > .stage-interaction.has-target.arrival-interaction {
  --bronze-edge: 20px;
  width: min(440px, 40%);
  padding: 16px 20px;
  box-sizing: border-box;
}
@media (min-width: 801px) {
  .opening-stage > .stage-interaction.has-target.arrival-interaction {
    left:auto;
    right:24px;
    transform:none;
  }
}
@media (max-width: 800px) {
  .opening-stage > .stage-interaction.has-target.arrival-interaction {
    --bronze-edge: 16px;
    top: 205px;
    bottom: auto;
    width: min(440px, calc(100% - 24px));
    max-height: min(42%, calc(76% - 205px));
    padding: 14px 16px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .arrival-revealed [data-object="basket"] { animation:arrival-clue-in .22s ease-out both; }
  @keyframes arrival-clue-in { from { opacity:0; } to { opacity:1; } }
}
</style>
