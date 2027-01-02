<script setup lang="ts">
import PassingSword from "../field-signs/PassingSword.vue";
import { useCurrentFilm } from "../presentation/cinema";
import { usePaintedBackdrop, useSceneBackdrop } from "../presentation/scene-backdrop";
import type { SwordGaze } from "../field-signs/sword-flight";
import FieldSign from "../field-signs/FieldSign.vue";
import ForestClueLayer from "./ForestClueLayer.vue";
import FerryBasket from "./FerryBasket.vue";
import FerryExchange from "./FerryExchange.vue";
import { quaySounds } from "./action-sequence";
import ShrineLetter from "./ShrineLetter.vue";
import WoodenArrow from "../presentation/WoodenArrow.vue";
import SpokenDialogue from '../presentation/dialogue/SpokenDialogue.vue';
import { useReplyGate } from '../presentation/dialogue/use-spoken-dialogue';
import DialoguePanel from '../presentation/dialogue/DialoguePanel.vue';
import PanelFoldButton from "../presentation/PanelFoldButton.vue";
import ShrineThreshold from "../opening-combat/ShrineThreshold.vue";
import ShrineRescue from "./ShrineRescue.vue";
import { rescueBeat, rescueAccents } from "./rescue-beats";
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
import { characterArt, heroArt, heroWalkSheet, heroActionSheet } from "../presentation/art";
import ArrivalChoices from '../initiation/ArrivalChoices.vue';
import ArrivalPouch from "../initiation/ArrivalPouch.vue";
import { ferryArrivalFoot, ferryPouchPoint, type pouchLiftFrame } from "../initiation/arrival-presentation";
import { arrivalActive, hasCultivationKit } from '../initiation/rules';
import { traces } from "../qi-journey/traces";
import QiOrigin from "../qi-journey/QiOrigin.vue";
import OriginNotes from "../OriginNotes.vue";
import { dialogueLead } from "../reading";
import { pharmacyPoint } from "./apothecary-bell";
import { shrineGateArea, shrineGateCenter, shrineHerbsArea } from "./shrine-props";
import { ferryCraft, openingLead } from "../opening-combat/early-craft";
import { rescueGrowth } from "../opening-combat/preparation";
import { openingScene, rescuePreviewText } from "./opening";
import { useSpeechBubble } from "./speech-bubble";
import "./speech-bubble.css";
import type { StageHandle, StagePersonBounds } from "./renderer";
import type { FerryPhase } from "./ferry-entrance";
const props = defineProps<{ game: State; busy: boolean }>();
const traceSounds: Record<string, import("../sound-cues").SoundCue> = {
  wake: "water-drop", ash: "study", moss: "stone-echo", mortar: "stone-echo",
};
const emit = defineEmits<{
  sound: [cue: import("../sound-cues").SoundCue]; stopSound: [cue: import("../sound-cues").SoundCue];
  conversation: [active: boolean]; act: [intent: Intent]; cultivate: []; finishing: [active: boolean];
}>();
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
const pouchAnchor = computed(() => {
  const { x, y } = ferryPouchPoint(pouchOnLanding.value);
  return { "--pouch-x": x + "%", "--pouch-y": y + "%" };
});
const pouchLabel = computed(() => pouchOnLanding.value ? "药包" :
  arrivalPhase.value === "unloaded" ? "展开引荐纸" : "旧药囊");
const heroImage = computed(() => characterArt(heroArt(props.game)));
const opening = computed(() => openingScene(visibleAdventure.value, props.game.path, props.game));
const craft = computed(() => props.game.social.gender === "male" && !props.game.realm ? ferryCraft[props.game.path] : null);
const lead = computed(() => openingLead(props.game));
const arrivalRevealed = ref(false);
const swordPassed = ref(false);
// The crossing survives a skip or reload. Older journeys may only have the film.
const crossing = computed(() => {
  const flags = props.game.qiJourney.volume?.flags;
  return flags?.boat ? "boat" : flags?.rope ? "basket" : undefined;
});
const film = useCurrentFilm();
const flightShown = ref(false);
if (film) watch(film, current => {
  if (current?.kind === "stillRiver") flightShown.value = true;
}, { immediate: true });
const liftingPouch = ref<ReturnType<typeof pouchLiftFrame>>();
const ferryPhase = ref<FerryPhase>("landed");
const manualExchange = ref(false);
const askingBoatman = computed(() => ["bells", "path", "call", "answer"].includes(ferryPhase.value));
// After inspection the guide is still at the boat until the player reaches the basket.
const ferryTalking = computed(() => ferryPhase.value !== "landed" &&
  (ferryPhase.value !== "waiting" || props.game.adventure.clue));
let swordGaze: SwordGaze | undefined;
function followSword(gaze: SwordGaze) {
  swordGaze = gaze;
  stage?.lookAtSword?.(gaze);
}
function finishSword() {
  if (!swordPassed.value) return;
  swordPassed.value = false;
  swordGaze = undefined;
  stage?.lookAtSword?.();
  emit("stopSound", "sword-passing");
}
const scene = computed(() => {
  const scene = opening.value;
  if (scene.key === "ferry" && ferryTalking.value)
    return { ...scene, objects: askingBoatman.value ? [] : scene.objects.filter(o => o.id !== "luchi" && o.id !== "exit"),
      lead: "山里响了三声铃。有人沿石阶赶了下来。" };
  if (scene.key === "ferry" && ferryPhase.value === "waiting")
    return { ...scene, objects: scene.objects.map(o => o.id === "luchi"
      ? { ...o, name: "背剑青年", speaker: "背剑青年", foot: { x:38, y:60 } } : o) };
  if (!arriving.value) return scene;
  const objects = scene.objects.filter(o => o.id === "origin");
  if (firstBreath.value) objects.push({
    id: "uphill", kind: "exit", name: "望向山门", x: 65, y: 42,
    detail: "", actions: [], options: [],
  });
  return { ...scene, title:"初到听松", objects };
});
const painted = usePaintedBackdrop(() => scene.value.image);
useSceneBackdrop(() => scene.value.image);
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
const besideBasket = computed(() => scene.value.key === "ferry" && !arriving.value &&
  props.game.adventure.clue && ferryPhase.value === "landed");
const meetingOpen = computed(() => besideBasket.value && selected.value === "luchi");
const meetingTurn = ref<"name" | "father" | "invite">("name");
const speechFolded = ref(false);
const root = ref<HTMLElement>();
const interaction = ref<HTMLElement>();
const fieldDialogue = ref<InstanceType<typeof DialoguePanel>>();
const bubbleStyle = useSpeechBubble(root, () => target.value?.foot ? {...target.value, y: target.value.foot.y - 25} : target.value, () => interaction.value, 152);
const responseTarget = ref("");
const firstMeeting = computed(() => target.value?.id === 'luchi' && ['invitation', 'ferry'].includes(props.game.adventure.step));
const heardBell = computed(() => firstMeeting.value && props.game.adventure.result === ferryReply && !props.game.adventure.clue);
const firstMeetingLines = computed(() => props.game.adventure.result === ferryReply
  ? dialogueLead(ferryReply, "陆迟").split("\n")
  : [target.value?.speech ?? ""]);
const notesOpen = ref(false);
const walking = ref(false);
const performance = ref("");
const rescueStep = computed(() => rescueBeat(props.game.adventure.method, performance.value));
const rescueCut = computed(() => {
  const method = props.game.adventure.method;
  return scene.value.key === "shrine" && !rescueVisible.value && rescueStep.value >= 0 &&
    method !== "none" && heroArt(props.game) === "hero-male-youth" ? method : undefined;
});
watch(rescueStep, step => {
  const method = props.game.adventure.method;
  if (step === 1 && method !== "none") emit("sound", rescueAccents[method]);
  if (step === 2) emit("sound", "rescue-clear");
});
const herbsPlate = usePaintedBackdrop(() =>
  scene.value.key === "ferry" && craft.value?.method === "medicine" && (props.game.adventure.clue || performance.value)
    ? "/art/initiation/ferry-herbs.webp" : ""
);
const leafCue = computed(() => scene.value.key === "ferry" ? quaySounds[performance.value] : undefined);
watch(leafCue, (cue, prior) => {
  if (prior) emit("stopSound", prior);
  if (cue) emit("sound", cue);
});
onBeforeUnmount(() => { if (leafCue.value) emit("stopSound", leafCue.value); });
const medicineLesson: Record<string, string> = {
  取药: "温蘅指了指窗下的竹匾。“三味药，各取一撮。”",
  研药: "“慢慢碾，叶脉碎了就好。”",
  温药: "温蘅拨开炉里的炭。“用文火，等这股辛味散了。”",
  封装: "“闻到清香了？好，收药，扎紧袋口。”",
};
const resultOpen = ref(false);
const target = computed(() =>
  scene.value.objects.find((o) => o.id === selected.value),
);
const justPrepared = computed(() => scene.value.key === "apothecary" &&
  props.game.adventure.ready && responseTarget.value === selected.value &&
  target.value?.kind === "person");
const choices = computed(() => {
  const list = target.value?.options.map(option => ({
    ...option, hint: rescuePreviewText(props.game, option.action),
  })) ?? [];
  if (scene.value.key === "apothecary") {
    list.sort((a, b) => Number(b.action === "prepare") - Number(a.action === "prepare"));
  }
  return list;
});
const litStone = computed(() => target.value?.id === 'mortar' && props.game.qiJourney.traces?.includes('mortar'));
const shrineCord = computed(() => visibleAdventure.value.step === "shrine" && target.value?.id === "exit" && target.value.kind === "person");
const pharmacyConversation = computed(() => shrineCord.value || (scene.value.key === 'apothecary' && target.value?.kind === 'person'));
const conversation = computed(() => firstMeeting.value || pharmacyConversation.value ||
  target.value?.id === "uphill" || (target.value?.kind === "person" && target.value.options.length > 0));
const speechOnly = computed(() => !conversation.value && target.value?.kind === "person" && !!target.value.speech);
const ferryDialogue = computed(() => scene.value.key === "ferry" &&
  (conversation.value || ["call", "answer", "notice"].includes(ferryPhase.value)));
watch(ferryDialogue, active => emit("conversation", active));
watch(ferryPhase, phase => {
  if (phase === "notice" && !document.hidden) emit("sound", "water-drop");
});
const interactionStyle = computed(() => {
  if (target.value?.id === "origin") return pouchAnchor.value;
  if (!conversation.value || target.value?.kind !== "person") return;
  return { "--speaker-x": (target.value.foot?.x ?? target.value.x) + "%" };
});
const spokenLines = computed(() => {
  if (target.value?.id === "uphill") return ["这一趟上山，你想求什么？"];
  if (!target.value?.speech) return [];
  if (meetingOpen.value) return [{
    name: target.value.speech,
    father: "不认得。我爹进山采药那天，渡口也响了三声铃。我等到天亮，他也没回来。背这篓子的人，兴许见过他。",
    invite: props.game.adventure.ready && craft.value ? craft.value.reply(props.game) : "温药师？采药人常往她那儿去。我认得路。咱们一道走？",
  }[meetingTurn.value]];
  if (firstMeeting.value) return firstMeetingLines.value;
  const reply = responseTarget.value === selected.value && dialogueLead(props.game.adventure.result, target.value.speaker);
  return (reply || target.value.speech).split('\n');
});
const { waiting, revealReplies } = useReplyGate(() => conversation.value ? spokenLines.value : undefined);
const host = ref<HTMLElement>();
const personBounds = ref<StagePersonBounds>({});
const visiblePeople = computed<StagePersonBounds>(() => {
  const bounds = personBounds.value;
  if (ferryPhase.value !== "waiting" || !bounds.luchi) return bounds;
  return { ...bounds, luchi: { ...bounds.luchi, left:"38%", top:"60%",
    transform:"translate(-50%, -100%) scale(.78)", transformOrigin:"bottom center" } };
});
const worldObjectBounds = ref<StagePersonBounds>({});
const forestObjectBounds: StagePersonBounds = {
  rope: { left: "46%", top: "18%", width: "max(44px, 7%)", height: "max(44px, 16%)" },
  prints: { left: "46.9%", top: "47%", width: "max(44px, 6%)", height: "max(44px, 11%)" },
};
function pixelBounds(rect: { left: number; top: number; width: number; height: number }) {
  return { left: rect.left + "px", top: rect.top + "px", width: rect.width + "px", height: rect.height + "px" };
}
const objectBounds = computed(() => scene.value.key === "forest" ? forestObjectBounds : worldObjectBounds.value);
const seedPosition = ref<{ left: string; top: string }>();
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
  seedPosition.value = undefined;
  ready.value = false;
  failed.value = false;
  if (!host.value) return;
  const { clientWidth, clientHeight } = host.value;
  stageSize = `${clientWidth}:${clientHeight}`;
  if (scene.value.key === "apothecary" && clientWidth && clientHeight) {
    const seed = pharmacyPoint(clientWidth, clientHeight, "seed");
    const ash = pharmacyPoint(clientWidth, clientHeight, "ash");
    seedPosition.value = {left: seed.x + "px", top: seed.y + "px"};
    worldObjectBounds.value = { ash: pixelBounds({left: ash.x - 22, top: ash.y - 22, width:44, height:44}) };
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
    const hero = heroArt(props.game);
    const sequence = heroActionSheet(hero);
    const walkingSheet = heroWalkSheet(hero);
    stage = mountStage(
      host.value,
      {
        sceneKey: s.key,
        entry: retainedPosition ?? entry ?? (arriving.value ? ferryArrivalFoot(pouchOnLanding.value) : undefined),
        pouchOnLanding: pouchOnLanding.value,
        prepared: props.game.adventure.ready,
        method: props.game.adventure.method,
        rescued: props.game.adventure.step === "home",
        heroSequence: sequence
          ? {url:sequence,frameWidth:384,frameHeight:512} : undefined,
        onPerformance: (caption) => { if(ticket===revision)performance.value=caption; },
        heroWalk: walkingSheet
          ? { url: walkingSheet, frameWidth: 384, frameHeight: 512 } : undefined,
        onMotion: (value) => { if(ticket === revision) walking.value = value; },
        heroAction: characterArt(hero, "guard"),
        image: s.image,
        hero: heroImage.value,
        heroCharacter: hero,
        objects: opening.value.objects,
        firstBreath: firstBreath.value,
        hideSceneProps: arriving.value || askingBoatman.value,
        calm: s.calm,
        gate: s.key === "shrine",
        reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      },
      (bounds) => {
        if (ticket === revision) {
          personBounds.value = bounds;
          ready.value = true;
          if (swordGaze) stage?.lookAtSword?.(swordGaze);
          stage?.settle(scene.value.calm);
          syncScene();
          showKeyboardFocus(document.activeElement);
          if (target.value?.kind === "person") approachSelected();
        }
      },
    );
  } catch {
    if (ticket === revision) failed.value = true;
  }
}
let resizeObserver: ResizeObserver | undefined;
let resizeTimer: ReturnType<typeof setTimeout> | undefined;
let stageSize = "";
// A rebuild discards the Phaser timeline. Keep scaling its canvas until the
// current scene beat ends, then rebuild only if the size actually changed.
const playing = computed(() => !!performance.value || swordPassed.value || ferryPhase.value !== "landed");
function scheduleResize() {
  clearTimeout(resizeTimer);
  if (playing.value || !host.value) return;
  const size = `${host.value.clientWidth}:${host.value.clientHeight}`;
  if (size !== stageSize) resizeTimer = setTimeout(() => {
    if (!disposed && !playing.value && size !== stageSize) void boot(true);
  }, 150);
}
watch(playing, scheduleResize);
onMounted(() => {
  window.addEventListener("keydown", sceneKeydown, true);
  void boot();
  if (typeof ResizeObserver !== "undefined" && host.value) {
    resizeObserver = new ResizeObserver(scheduleResize);
    resizeObserver.observe(host.value);
  }
});
watch(
  () => scene.value.key,
  async (now, before) => {
    finishSword();
    ferryPhase.value = "landed";
    manualExchange.value = false;
    meetingTurn.value = "name";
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
watch(arriving, (now) => {
  syncScene();
  if (now || scene.value.key !== "ferry") return;
  selected.value = "";
  arrivalRevealed.value = true;
  ferryPhase.value = "bells";
});
// Fast choices can finish before Phaser has loaded the guide and walk sheet.
watch(() => ferryPhase.value === "bells" && (ready.value || failed.value), start => {
  if (!start) return;
  if (!document.hidden) emit("sound", "apothecary-bell");
  const started = stage?.playFerryEntrance?.(phase => { ferryPhase.value = phase; });
  if (!started) {
    manualExchange.value = true;
    ferryPhase.value = "call";
    syncScene();
  }
});
function continueExchange() {
  if (ferryPhase.value === "call") ferryPhase.value = "answer";
  else if (ferryPhase.value === "answer") {
    manualExchange.value = false;
    ferryPhase.value = "landed";
    syncScene();
  }
}
watch(askingBoatman, asking => {
  if (asking || !arrivalRevealed.value) return;
  const basket = root.value?.querySelector<HTMLButtonElement>('[data-object="basket"]');
  if (basket && !basket.closest('[inert]')) basket.focus({ preventScroll: true });
}, { flush: "post" });
watch(arrivalPhase, async (phase, before) => {
  if (!arriving.value) return;
  selected.value = "";
  if (before === "unloaded" && phase === "sensed") {
    if (!document.hidden) {
      stage?.playFirstBreath?.();
      emit("sound", "discern");
    }
  } else if (before === "landed" && phase === "unloaded") {
    swordPassed.value = !document.hidden;
    stage?.liftPouch?.(frame => { liftingPouch.value = frame; });
  }
  await nextTick();
  const next = firstBreath.value ? "uphill" : "origin";
  root.value?.querySelector<HTMLButtonElement>(`[data-object="${next}"]`)?.focus({preventScroll:true});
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
watch(heroImage, () => void boot(true));
watch(firstBreath, syncScene);
function syncScene() {
  stage?.sync?.({
    ...(scene.value.key === "ferry" ? { basketSearched: props.game.adventure.clue } : {}),
    prepared: props.game.adventure.ready,
    firstBreath: firstBreath.value,
    method: props.game.adventure.method,
    rescued: props.game.adventure.step === "home",
    hideSceneProps: arriving.value || manualExchange.value,
  });
}
watch(
  () => [
    props.game.adventure.ready,
    props.game.adventure.step,
    props.game.adventure.method,
    !!props.game.adventure.rescue,
    props.game.adventure.clue,
  ] as const,
  ([, step, , , searched], [, , , foughtRescue, wasSearched]) => {
    // Saving locks movement. Walk once the inspection succeeds, after the lock.
    if (step === "ferry" && searched && !wasSearched && selected.value === "basket") approachSelected();
    syncScene();
    // Active rescue already plays its own departure in the battle field.
    if (step === "home" && foughtRescue) stage?.skipPerformance?.();
  },
);
// Let the inspection move the player first. Lu starts talking from across the basket.
watch(besideBasket, ready => {
  if (ready && !notesOpen.value) openMeeting();
}, { flush: "post" });
function focusSpeech() {
  nextTick(() => interaction.value?.querySelector<HTMLElement>('.speech-content')?.focus({ preventScroll: true }));
}
function replaySpeech() {
  speechFolded.value = false;
  focusSpeech();
}
watch([selected, meetingTurn, () => props.game.adventure.result], () => {
  speechFolded.value = false;
  // Space should finish the current line, never accept the next reply by accident.
  if (conversation.value) focusSpeech();
});
function openMeeting() {
  selected.value = "luchi";
  resultOpen.value = false;
  stage?.focus?.("luchi");
  if (speechFolded.value) replaySpeech();
}
function replyToLu() {
  if (locked.value || !meetingOpen.value) return;
  if (meetingTurn.value === "invite") act("depart");
  else meetingTurn.value = meetingTurn.value === "name" ? "father" : "invite";
}
watch(
  () => props.game.adventure.result,
  (result) => {
    if (result) responseTarget.value = selected.value;
  },
);
function closeInteraction() {
  const previous = selected.value;
  selected.value = "";
  responseTarget.value = "";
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
  if (rescueCut.value && !root.value?.closest("[inert]")) {
    if (!["Escape", "Enter", " "].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    stage?.skipPerformance?.();
    return;
  }
  const motion: Record<string, [number,number]> = {w:[0,-5],s:[0,5],a:[-5,0],d:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5],ArrowLeft:[-5,0],ArrowRight:[5,0]};
  const direction = motion[event.key];
  // Ground must own focus. Never steal typing or menu/choice navigation.
  if (direction && document.activeElement === root.value && !askingBoatman.value && !locked.value && !root.value?.closest('[inert]')) {
    event.preventDefault(); event.stopPropagation(); finishSword(); selected.value=''; stage?.nudge?.(...direction); return;
  }
  if (
    !root.value?.closest("[inert]") &&
    event.key === "Escape" &&
    (selected.value || notesOpen.value || resultOpen.value || walking.value || performance.value || swordPassed.value)
  ) {
    event.stopPropagation();
    event.preventDefault();
    finishSword();
    stage?.skipPerformance?.();
    stage?.stop?.();
    closeInteraction();
    notesOpen.value = false;
    resultOpen.value = false;
  }
}
onBeforeUnmount(() => {
  if (ferryDialogue.value) emit("conversation", false);
  finishSword();
  window.removeEventListener("keydown", sceneKeydown, true);
  resizeObserver?.disconnect();
  clearTimeout(resizeTimer);
  disposed = true;
  revision++;
  stage?.destroy();
});
function walkGround(event: PointerEvent) {
  stage?.setKeyboardFocus?.();
  if (locked.value || askingBoatman.value || event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
  const bounds=(event.currentTarget as HTMLElement).getBoundingClientRect();
  if(!bounds.width || !bounds.height) return;
  finishSword();
  selected.value='';notesOpen.value=false;root.value?.focus({preventScroll:true});
  stage?.walkTo?.((event.clientX-bounds.left)/bounds.width*100,(event.clientY-bounds.top)/bounds.height*100);
}
watch(locked, (value) => { if(value) {stage?.stop?.();stage?.skipPerformance?.();} });
function select(id: string) {
  if (locked.value) return;
  finishSword();
  notesOpen.value = false;
  stage?.skipPerformance?.();
  if (besideBasket.value && (id === "luchi" || id === "exit")) {
    openMeeting();
    return;
  }
  if (id === selected.value && (conversation.value || speechOnly.value)) {
    if (conversation.value) replaySpeech();
    else fieldDialogue.value?.reopen();
    return;
  }
  const changed = selected.value !== id;
  if (changed && id === "origin" && arriving.value && arrivalPhase.value === "unloaded")
    emit("sound", "manuscript-fold");
  if (changed) resultOpen.value = false;
  selected.value = id;
  if (changed && target.value?.hiddenTrace && traceSounds[id]) emit("sound", traceSounds[id]);
  if (target.value?.kind !== "person" || responseTarget.value !== id) responseTarget.value = "";
  // Only free, unambiguous actions. Keep scouting unprepared and all choices explicit.
  const options = target.value?.options;
  const only = options?.length === 1 ? options[0]?.action : undefined;
  if (!arriving.value && only === "inspect" && id === "basket") {
    emit("act", { type: "adventure", action: only });
    return;
  }
  if (id === "exit" && only === "depart" && scene.value.key === "apothecary" && props.game.adventure.ready) {
    act(only);
    return;
  }
  approachSelected();
}
function approachSelected() {
  const o = target.value;
  if (!o || meetingOpen.value) return;
  stage?.focus?.(o.id);
  if (o.id === "uphill") return;
  if (o.id === "origin") {
    const foot = ferryArrivalFoot(pouchOnLanding.value);
    stage?.walkTo?.(foot.x, foot.y, ferryPouchPoint(pouchOnLanding.value).x);
  }
  else if (o.id === "gate" && host.value?.clientWidth) {
    const { clientWidth, clientHeight } = host.value;
    const gate = shrineGateCenter(clientWidth, clientHeight);
    const targetX=gate.x / clientWidth * 100;
    stage?.walkTo?.(Math.min(44,targetX-13),73,targetX);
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
  <section ref="root" class="opening-stage" :inert="painted !== scene.image" :data-waiting-land="painted !== scene.image || undefined" :class="{ 'arrival-revealed': arrivalRevealed, 'ferry-bank': scene.key === 'ferry' }" tabindex="0" aria-label="寻人主线" aria-keyshortcuts="W A S D ArrowUp ArrowDown ArrowLeft ArrowRight">
    <RescueCombat v-if="rescueVisible" :game="game" :busy="busy" :terminal="rescueFrame?.snapshot" :terminal-art="rescueFrame?.art" @act="rescueAction" @skip="skipRescue" />
    <div
      v-show="!rescueCut"
      class="stage-world"
      @pointerdown="walkGround"
      @focusin="showKeyboardFocus($event.target)"
      @focusout="stage?.setKeyboardFocus?.()"
      :style="{ backgroundImage: `url(${scene.image})` }"
    >
      <div ref="host" class="stage-canvas" :class="{ 'first-breath': firstBreath }" :style="{visibility:!ready || rescueVisible ? 'hidden' : undefined}" aria-hidden="true"></div>
      <img
        v-if="(arriving || askingBoatman) && !ready"
        class="arrival-standin"
        :src="heroImage"
        :style="{ left: ferryArrivalFoot(pouchOnLanding).x + '%', top: ferryArrivalFoot(pouchOnLanding).y + '%' }"
        alt=""
        draggable="false"
      />
      <div class="stage-shade" aria-hidden="true"></div>
      <ShrineThreshold v-if="!rescueVisible && !rescueCut && scene.key === 'shrine' && (visibleAdventure.step === 'shrine' || rescueStep === 0 || rescueStep === 1)"
        :method="visibleAdventure.method" tell="guard" :remaining="1" :maximum="1" />
      <PassingSword v-if="swordPassed && !liftingPouch && scene.key==='ferry'"
        :flight-shown="flightShown || !!crossing"
        @start="emit('sound', 'sword-passing')" @gaze="followSword" @finish="finishSword" />
      <FerryExchange v-if="scene.key === 'ferry'" :phase="ferryPhase" :manual="manualExchange" @advance="continueExchange" />
      <FieldSign v-if="!rescueVisible && !notesOpen && !performance && !arriving && ferryPhase === 'landed'" scene="opening" :seed-position="seedPosition" :game="game" :busy="locked"
        @inspect="selected=''; stage?.skipWalk?.()" @act="emit('act',$event)" />
      <component :is="scene.key === 'forest' ? ForestClueLayer : 'div'" :style="scene.key === 'forest' ? undefined : { display: 'contents' }">
        <template v-for="o in rescueVisible || rescueStep >= 0 ? [] : scene.objects" :key="o.id">
          <ArrivalPouch
            v-if="o.id === 'origin'"
            :landed="pouchOnLanding"
            :lift="liftingPouch"
            :label="arriving ? pouchLabel : o.name"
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
            :glowing="ferryPhase === 'notice'"
            @inspect="select(o.id)"
          />
          <button
            v-else
            class="scene-object"
            :class="{
              selected: selected === o.id,
              person: o.kind === 'person',
              'person-body': o.kind === 'person' && visiblePeople[o.id],
              'physical-object': o.kind === 'object',
              'hidden-trace': o.hiddenTrace,
              'object-bounds': objectBounds[o.id],
              exit: o.kind === 'exit',
            }"
            :data-object="o.id"
            :style="(o.kind === 'person' && visiblePeople[o.id]) || objectBounds[o.id] || { left: o.x + '%', top: o.y + '%' }"
            :aria-label="o.kind === 'person' ? o.name : undefined"
            :disabled="locked"
            :aria-pressed="selected === o.id"
            @click="select(o.id)"
          >
            <WoodenArrow v-if="o.kind === 'exit' && scene.key !== 'shrine'" signpost />
            <span>{{ o.name }}</span>
          </button>
        </template>
      </component>
    </div>
    <ShrineRescue v-if="rescueCut" :step="rescueStep" :method="rescueCut" :caption="performance" @skip="stage?.skipPerformance?.()" />
    <div v-else-if="leafCue && herbsPlate" class="leaf-craft" :data-cut="leafCue">
      <div class="leaf-shot" :style="{ backgroundImage: `url(${herbsPlate})` }" :key="leafCue" aria-hidden="true"><i/><i/><i/></div>
      <span role="status">{{ performance }}</span>
    </div>
    <div v-else-if="performance" class="performance-caption" role="status"><span>{{ scene.key === 'apothecary' ? medicineLesson[performance] ?? performance : performance }}</span></div>
    <header v-if="!rescueVisible && !rescueCut" class="scene-heading">
      <span v-if="!arriving">听松山</span>
      <h2>{{ rescueStep >= 0 ? "废弃山祠" : scene.title }}</h2>
      <p v-if="arriving && !target && !swordPassed" :key="arrivalPhase" class="arrival-lead" role="status">
        <template v-if="pouchOnLanding">
          <template v-if="crossing === 'boat'">手还在抖。差一点就没抓住他的手腕。</template>
          <template v-else-if="crossing === 'basket'">雨水淋在掌心的勒痕上，火辣辣地疼。</template>
          <template v-else>雨水沿着石缝漫来，</template>
          <br>水快浸到脚边的<strong>药包</strong>了。
        </template>
        <template v-else-if="firstBreath"> {{ craft?.sensed ?? "第三息，指尖一凉。灵草就在包角。" }}<br>你抬起头，<strong>望向山门</strong>。</template>
        <template v-else>药包搁稳了。<br>囊口露出一角<strong>引荐纸</strong>，是温蘅的笔迹。</template>
      </p>
      <button
        v-if="!arriving && !ferryTalking && !performance"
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
    <aside v-if="!arriving && !conversation && (!ferryTalking || ferryPhase === 'path' || ferryPhase === 'bells') && !performance && !rescueVisible && !speechOnly && !(target?.id === 'gate' && game.adventure.step === 'shrine' && game.adventure.ready)" class="scene-objective" aria-label="眼前的事">
      <span>{{ scene.objective }}</span>
      <p v-if="scene.shrineResult" class="shrine-result" role="status">{{ scene.shrineResult }}</p>
      <p v-if="game.social.gender==='male' && (ferryPhase==='bells' || ferryPhase==='path')" class="remember" role="status">{{ game.qiJourney.narrative.last }}</p>
      <p v-else>{{ scene.lead }}</p>
      <p v-if="lead">{{ lead }}</p>
      <details v-if="scene.key==='forest'"><summary>再想想来路</summary>
        {{ game.path==="wood" ? "靠近鞋印闻一闻。叶香从哪边飘来？" : "凑近鞋印，听听脚下的回声。" }}
      </details>
    </aside>
    <DialoguePanel ref="fieldDialogue" as="aside" :key="target?.id" :content="spokenLines" v-if="!rescueVisible && !performance && speechOnly && target"
      class="speech-bubble npc-speech" :style="bubbleStyle" :data-tail-side="bubbleStyle?.['--bubble-side']" aria-label="人物对白">
      <strong>{{ target.speaker || target.name }}</strong>
      <SpokenDialogue :key="target.id" :lines="spokenLines" />
    </DialoguePanel>
    <div
      v-show="!performance && !rescueVisible && !speechOnly"
      :key="target?.id"
      ref="interaction"
      class="stage-interaction"
      :style="interactionStyle"
      :class="{
        'has-target': !!target && !conversation,
        'conversation-dock': conversation,
        'arrival-interaction': arriving || target?.id === 'origin',
        'by-pouch': target?.id === 'origin',
        'by-basket': target?.id === 'basket',
        'compact-target': !conversation && target && target.id !== 'origin' && target.options.length <= 1,
        'physical-interaction': target?.kind === 'object' && target.id !== 'origin',
        'shrine-object': scene.key === 'shrine' && (target?.id === 'herbs' || target?.id === 'gate' || target?.id === 'mortar'),
        'pharmacy-talk': scene.key === 'apothecary' && conversation,
        'rope-talk': pharmacyConversation && target?.id === 'luchi',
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
        <div :class="{ 'conversation-bubble': conversation }">
          <div class="interaction-title">
            <h3 :class="{ 'conversation-name': conversation }">
              {{ target.id === 'uphill' ? '忆起岸边送行的阿禾' : arriving ? (pouchOnLanding ? '药包' : '温蘅的引荐纸') : target.speaker || target.name }}
            </h3>
            <template v-if="conversation">
              <button v-if="speechFolded" class="recall-speaker" @click="replaySpeech">重听</button>
              <PanelFoldButton v-else aria-label="收起对白" @click="speechFolded = true" />
              <button class="leave-conversation" aria-label="收起现场操作" @click="closeInteraction">离开交谈</button>
            </template>
            <button v-else-if="game.adventure.step === 'home' && target.id === 'herbs'" type="button"
              @click="closeInteraction">再看看四周</button>
            <button v-else @click="closeInteraction" aria-label="收起现场操作">×</button>
          </div>
          <SpokenDialogue v-if="conversation && !speechFolded && spokenLines.length" :key="target.id" aria-label="人物对白"
            tone="dark" :lines="spokenLines" :before-choice="waiting" @revealed="revealReplies" />
        </div>
        <template v-if="meetingOpen && !waiting">
          <div class="object-actions conversation-actions meeting-replies">
            <button v-if="meetingTurn === 'invite' && craft && !game.adventure.ready" :disabled="locked" @click="act('packAtFerry')">
              {{ craft.offer }}
              <small>救人归来{{ rescueGrowth(game, craft.method).text }}，到药庐仍可换法。</small>
            </button>
            <button :disabled="locked" @click="replyToLu">
              <span v-if="meetingTurn === 'name'">“我叫{{ game.name }}。{{ craft?.question ?? "布上沾的像是青瘴粉。" }}你认得这药篓？”</span>
              <span v-else-if="meetingTurn === 'father'">“我正要上山找温蘅前辈。带上这块布，请她瞧瞧？”</span>
              <span v-else>“好，劳烦你带路。” <span class="reply-action">· 一同上山</span></span>
            </button>
            <button v-if="meetingTurn === 'invite'" :disabled="locked" @click="select('basket')">“稍等，我再看看药篓。”</button>
          </div>
        </template>
        <p v-if="!arriving && !litStone && target.detail" class="observation">{{ target.detail }}</p>
        <div v-if="target.id === 'moss' || target.id === 'mortar'" class="object-actions">
          <p v-if="game.qiJourney.traces?.includes(target.id)" role="status">{{ traces[target.id].result }}</p>
          <button v-else :disabled="locked" @click="emit('act', { type:'qiJourney', action: target.id === 'moss' ? 'entry:moss' : 'entry:mortar' })">{{ traces[target.id].action }}</button>
        </div>
        <ShrineLetter v-if="litStone" />
        <ArrivalChoices v-if="arriving" :uphill="target.id === 'uphill'" :game="game" :busy="locked" @act="stage?.skipWalk?.(); emit('act', $event)" />
        <QiOrigin v-else-if="target.id==='origin'" :game="game" :busy="busy" @act="emit('act',$event)" />
        <p
          v-if="!meetingOpen && !heardBell && !scene.shrineResult && !(game.adventure.step === 'home' && target.id === 'herbs') &&
            (target.kind !== 'person' || !dialogueLead(game.adventure.result, target.speaker)) && responseTarget === selected && scene.briefResult"
          class="immediate-response"
          role="status"
        >
          {{ scene.briefResult }}
        </p>
        <div v-if="justPrepared && !waiting" class="object-actions conversation-actions">
          <button :disabled="locked" @click="act('depart')">去雾林找人</button>
        </div>
        <div v-else-if="!meetingOpen && !waiting && target.options.length" class="object-actions" :class="{ 'conversation-actions': conversation }">
          <button v-if="heardBell" :disabled="locked" @click="select('basket')">揭开篓口的湿布</button>
          <button v-if="shrineCord && game.adventure.ready" :disabled="locked" @click="select('gate')">去看阵门</button>
          <button
            v-for="option in heardBell ? [] : choices"
            :key="option.action"
            :aria-label="game.adventure.step === 'home' ? undefined : option.label.includes(option.shortLabel) ? option.label : option.shortLabel + ' · ' + option.label"
            :aria-description="option.hint || undefined"
            :disabled="
              locked || (option.action === 'prepare' && game.adventure.ready)
            "
            @click="act(option.action)"
          >
            <span>{{ option.shortLabel }}<template v-if="option.action === 'return'">，随药工下山</template><template v-else-if="option.action === 'takeHerbs'">，下山救急</template></span>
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
      v-if="game.adventure.result && !scene.shrineResult && !notesOpen && !rescueVisible && !performance"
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
      v-if="!arriving && ferryPhase === 'landed' && !target && !notesOpen && !rescueVisible && !walking && !performance"
      class="stage-help"
    >
      WASD / 方向键行走 · 点击人物、物件或路标 <span>· Tab 选择 / Enter 查看</span>
    </p>
  </section>
</template>
<style scoped>

@media (min-width: 901px) {
  .opening-receipt.at-gate.receipt-open { top: 31%; bottom: auto; }
  .opening-stage > .stage-interaction.compact-target { max-width: 460px; margin-inline: auto; }
}
.conversation-dock ~ .opening-receipt { left:auto; right:3%; top:100px; bottom:auto; }


.arrival-lead {
  margin:0; line-height:1.8; max-width:min(20em,80vw); color:#fff7e5;
  font-size:clamp(15px,1.12vw,19px); text-wrap:pretty; line-break:strict;
  text-shadow:0 1px 3px #071817,0 2px 6px #071817,0 0 12px #071817;
}
.arrival-lead strong { color:#ffdc91; white-space:nowrap; }
.large-reading .arrival-lead { font-size:20px; }
.scene-objective p, .scene-notes p, .stage-interaction :is(.observation,.immediate-response) {
  line-break:strict; text-wrap:pretty; overflow-wrap:anywhere;
}

.performance-caption {position:absolute;z-index:9;bottom:110px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:24px;background:#102b25e8;border:1px solid #ad9768;padding:10px 20px;color:#efdfb9;}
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
  /* Keep scene props and field clues underneath the reading controls. */
  isolation: isolate;
  background-size: cover;
  background-position: center;
}
.opening-stage:has(.rescue-combat) { --rescue-rise: 11vh; }
.opening-stage:has(.rescue-combat) .stage-world { background-position: center calc(50% - var(--rescue-rise)); }
.stage-world:has(.passing) :deep(.pouch-label) { opacity:0; }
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
.scene-objective p, .stage-interaction .observation, .object-actions small { text-wrap: pretty; }
.opening-stage .scene-object[data-object="gate"] > span:last-child {
  top: 6%;
  pointer-events: none;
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
.scene-object:is([data-object="rope"], [data-object="gate"]):focus-visible::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  backdrop-filter: brightness(1.22);
  mask-image: radial-gradient(ellipse, black 35%, transparent 73%);
}
.stage-interaction:not(.conversation-dock) {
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
.interaction-title h3:not(.conversation-name) {
  margin: 0;
  color: #e5cc94;
  font-size: 17px;
}
.interaction-title .conversation-name { margin:0 auto 0 0; }
.conversation-dock .interaction-title { gap:8px; }
.opening-stage > .conversation-dock {
  z-index:5;
  width:min(740px,calc(100% - 24px));
}
.opening-stage > .conversation-dock.arrival-interaction {
  --speaker-tail:none;
  width:min(810px,calc(100% - 24px));
}
.opening-stage:has(> .conversation-dock) .stage-world :deep(
  button:not(:focus-visible,:hover) :is(.pouch-label,.basket-label)
),
.opening-stage:has(> .conversation-dock) .scene-object.person:not(:focus-visible) > span:last-child {
  visibility: hidden;
}
.conversation-dock .interaction-title button:not(.panel-fold-button) {
  min-height:28px; font-size:14px; padding:2px 8px; border-radius:3px; color:inherit;
}
.conversation-dock .conversation-actions {
  display:grid; grid-template-columns:minmax(0,1fr); gap:6px;
  width:fit-content; max-width:min(100%,540px); margin:8px auto 0;
}
.conversation-dock .conversation-actions button {
  min-height:40px; padding:6px 18px; text-align:center;
  background:#17362fe8; border-color:#d0bd8f8c; border-radius:12px;
}
.conversation-dock .conversation-actions button:only-child { min-width:min(210px,100%); }
/* Keep the lesson and the reply on the same floor strip below the actors. */
@media (min-width: 1000px) {
  .opening-stage > .pharmacy-talk {
    width: min(1180px, 96%);
    --conversation-bottom: max(68px, 7vh);
  }
  .pharmacy-talk > div {
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    align-items: end;
    gap: 12px;
  }
  .pharmacy-talk .conversation-bubble { --speaker-x: 38%; }
  .pharmacy-talk.rope-talk > div { grid-template-columns: 1fr 1.15fr; }
  .pharmacy-talk.rope-talk .conversation-bubble { grid-area: 1 / 2; }
  .pharmacy-talk .conversation-actions:not(.scene-observation) {
    width: 100%;
    margin: 0;
  }
  .pharmacy-talk .conversation-actions button { padding-inline: 8px; }
}
.meeting-replies .reply-action { white-space: nowrap; }
@media (min-width: 760px) {
  .conversation-dock .object-actions.meeting-replies:has(> button + button) {
    display: grid;
    width: 640px;
    max-width: 100%;
    grid-template-columns: 1.2fr 1fr;
  }
  .meeting-replies > button:first-child:nth-last-child(3) { grid-column: 1 / -1; }
}
.conversation-dock .immediate-response { background:#102720f0; padding:6px 12px; }
.interaction-title button:not(.panel-fold-button) {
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
.opening-stage:has([data-sign][aria-expanded="true"]) .stage-help { visibility: hidden; }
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
  .stage-interaction:not(.conversation-dock) {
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

  .stage-interaction:not(.conversation-dock) {
    width: min(920px, calc(100% - 80px));
    bottom: 86px;
  }
  .stage-interaction.has-target {
    border-radius: 5px;
    padding: 20px 24px;
    max-height: 48%;
    background: linear-gradient(110deg, #102720fa, #142827ed);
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
    width: min(374px, 28.5%);
    padding: 16px 20px;
    box-sizing: border-box;
  }
  .opening-stage > .stage-interaction.has-target.shrine-object:has(.object-actions button + button) {
    max-height: min(56%, calc(100% - 290px));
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
  .opening-stage > .stage-interaction.has-target.by-basket {
    left:55%;
    width:min(420px,42%);
    bottom:19%;
    box-sizing:border-box;
    transform:none;
  }
  .opening-stage > .stage-interaction.has-target.arrival-interaction.by-pouch {
    left:calc(var(--pouch-x) + clamp(29px, 3.2vw, 48px) + 12px);
    bottom:calc(100% - var(--pouch-y));
    right:auto;
    max-height:60%;
    transform:none;
  }
}
@media (max-width: 800px) {
  .opening-stage > .stage-interaction.has-target.arrival-interaction {
    --bronze-edge: 16px;
    top:auto;
    bottom:calc(100% - var(--pouch-y, 78%) + 50px);
    width: min(440px, calc(100% - 24px));
    max-height: 48%;
    padding: 14px 16px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  /* Replay on a new target, but keep the bubble still when only the reply changes. */
  .opening-stage > .stage-interaction:is(.has-target, .conversation-dock),
  .opening-stage > .scene-objective,
  .opening-stage > .scene-notes,
  .opening-stage .arrival-lead,
  .opening-stage :deep(.ferry-exchange :is(p,button)) {
    animation:bank-reveal .46s cubic-bezier(.37,0,.28,1) both;
  }
  .opening-stage > .stage-interaction.has-target > div {
    animation:bank-ink .36s .08s ease-out backwards;
  }
  @keyframes bank-reveal {
    from { opacity:0; translate:0 5px; }
    to { opacity:1; translate:0 0; }
  }
  @keyframes bank-ink { from { opacity:0; } }
  .arrival-revealed [data-object="basket"] { animation:arrival-clue-in .22s ease-out both; }
  @keyframes arrival-clue-in { from { opacity:0; } to { opacity:1; } }
}
</style>

<style scoped>
.leaf-craft {position:absolute;z-index:20;bottom:10%;left:7%;right:7%;color:#ffefbf;background:#101e1df5;border-block:1px solid #ae9264;box-shadow:0 6px 35px #090f13a3;text-align:center;line-height:3;letter-spacing:.15em}
.remember { color:#ffedbe; animation:recall .55s ease-out both }
@keyframes recall {from{opacity:0;transform:translateY(4px)}}
@media(prefers-reduced-motion:reduce){.remember{animation:none}}
.leaf-shot {position:relative;aspect-ratio:4.65;background-position:center 1%;background-size:100% 310%;overflow:hidden}
[data-cut="mist-lift"] .leaf-shot {background-position:center 50%}
[data-cut="linen-knot"] .leaf-shot {background-position:center 99%}
@media(prefers-reduced-motion:no-preference){
 .leaf-craft {animation:recall .24s ease-out both}
 .leaf-shot {animation:emerge .22s ease-out}
 .leaf-shot i {position:absolute;top:52%;left:52.6%;width:6px;height:9px;border-radius:50%;background:#f4fea0;box-shadow:0 0 9px #dae957;animation:dew .55s ease-in both}
 .leaf-shot i+i {animation-delay:.23s}
 .leaf-shot i:last-child {animation-delay:.43s}
 [data-cut="mist-lift"] i {width:4px;height:4px;background:#e5feff;box-shadow:-8px 12px 6px #fffeb2,16px 5px 2px #eef8ff,2px -9px 3px #78eacc;animation-name:scatter;left:43%;top:66%}
 [data-cut="linen-knot"] i {display:none}
 @keyframes emerge {from{opacity:.42}}
 @keyframes dew {0%{opacity:0}35%{opacity:.9}100%{opacity:0;translate:0 85px}}
 @keyframes scatter {from{opacity:0} 40%{opacity:1} to{opacity:0;translate:82px -48px}}
}
.scene-objective details {pointer-events:auto;cursor:pointer;font-size:.9em}
</style>
