<script setup lang="ts">
import RivalField from "../field-signs/RivalField.vue";
import "./battle-layout.css";
import WorkPose from "../scene2d/WorkPose.vue";
import { quayPosts } from "../world-revisits/landscapes";
import { conclaveCalendar } from "../conclave/calendar";
import { examinationFoe, tournamentFoe } from "../conclave/tournament";
import { ferryPeople } from "../outer-sea/dialogue";
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import { computed, ref, watch, onMounted } from "vue";
import type { State } from "../core";
import { characterArt, heroArt } from "../presentation/art";
import WalkingActor from "../scene2d/WalkingActor.vue";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import type { CombatArt } from "../combat";
import { goldenSceneEntry } from "./entry-points";
import type { GoldenBattleSnapshot } from "./battle-presentation";
import { conclavePhase } from "../conclave/phases";
import ChengSealField from "../conclave/ChengSealField.vue";
import CombatField from "../scene2d/combat/CombatField.vue";
import { ARRAY_CORE_X, ARRAY_CORE_Y } from "../scene2d/combat/artifact-effects";
import ReflectionMonument from "./ReflectionMonument.vue";
import { opponentFlip } from "../scene2d/combat/facing";
import {
  goldenCombat,
  goldenSnapshot,
  goldenPerformance,
  goldenGuardian,
  rivalImage,
  type GoldenDomain,
} from "./presentation";
const props = defineProps<{
  game: State;
  domain: GoldenDomain;
  art?: CombatArt;
  healing?: number;
  focus?: string;
  busy?: boolean;
  terminal?: GoldenBattleSnapshot | null;
  postMatch?: { speaker: string; partner: string } | null;
}>();
const emit = defineEmits<{ performed: []; select: [id: string]; skip: [] }>();
const hero = computed(() =>
  heroArt(props.game),
);
const combat = computed(() => props.terminal ?? goldenCombat(props.game, props.domain));
const shore = computed(
  () =>
    props.game.outerSea.location === "ferry" &&
    (props.domain === "sea" || props.game.conclave.location === "away"),
);
const arenaGuest = computed(() => {
  const c=props.game.conclave;
  if(conclaveCalendar(props.game).active)return tournamentFoe(props.game,c.tournament.edition,c.tournament.wins);
  return c.wins<2 ? examinationFoe(props.game) : null;
});
const court = computed(
  () => props.domain === "conclave" && props.game.conclave.location === "court",
);
const inRuins = computed(() =>
  props.domain === "sea"
    ? props.game.outerSea.location === "ruins"
    : props.game.conclave.location === "vault",
);
const walkReady = ref(false);
const meditationReady = ref(false);
const meditating = computed(
  () =>
    !combat.value &&
    ritual.value &&
    phase.value !== "rest" &&
    meditationReady.value,
);
watch(hero, () => {
  meditationReady.value = false;
});
const walk = useSceneApproach({
  animated: () =>
    (court.value || shore.value || inRuins.value) &&
    props.game.social.gender === "male" &&
    walkReady.value &&
    !props.busy &&
    !combat.value,
  initial: props.domain === "conclave" && props.game.conclave.location === "court"
    ? { x: 28, y: 82 } : goldenSceneEntry,
});
watch(
  () => [props.busy, !!combat.value, !!props.game.pending, props.game.status],
  () => {
    if (
      props.busy ||
      combat.value ||
      props.game.pending ||
      props.game.status !== "alive"
    )
      walk.cancel();
  },
);
watch(
  () =>
    props.domain === "sea"
      ? props.game.outerSea.location
      : props.game.conclave.location,
  () => walk.reset(court.value ? { x: 28, y: 82 } : goldenSceneEntry),
);
const posts = computed(() => quayPosts(props.game));
const friends = computed(() => !combat.value && (shore.value || court.value));
const shorePeople = computed(() => ferryPeople(props.game.month).map(person => person === "gu"
  ? { id: "gu-cangyao", key: props.domain === "sea" ? "friends" : "gu", name: props.game.outerSea.met ? "顾沧遥" : "修堤者" }
  : { id: "ye-wenling", key: "ye", name: props.game.outerSea.met ? "叶问苓" : "观潮阵修" }));
const playback=useActorPlayback<{result:NonNullable<ReturnType<typeof goldenPerformance>>;phase:'gather'|'settle'|'rest'}>({onEnd:()=>walk.cancel()});
const performance=computed(()=>playback.frame.value?.result ?? null);
const cue = computed(() => performance.value?.label ?? "");
const phase=computed(()=>playback.frame.value?.phase ?? 'rest');
const reducedMotion=playback.reduced;
const guardian = computed(() => goldenGuardian(props.game, props.domain));
const ritual = computed(
  () =>
    performance.value &&
    ["attune", "method", "breakthrough"].includes(performance.value.kind),
);
const showPearl = computed(
  () =>
    !combat.value &&
    (performance.value?.pearl ||
      (props.domain === "conclave" &&
        props.game.conclave.depth > 0 &&
        props.focus === "treasure")),
);
const showBook = computed(
  () =>
    !combat.value &&
    (performance.value?.book ||
      (props.focus === "treasure" && props.domain === "conclave" && props.game.conclave.depth === 2)),
);
// At sea the inspector already shows both items. Only lift them off the
// ground for an actual reward or attunement.
const showSeal = computed(() => !combat.value && performance.value?.seal);
const objectPosition = computed(() => ({
  left: `${walk.position.value.x}%`,
  top: `${walk.position.value.y}%`,
}));
function stop() { walk.cancel(); playback.stop(); }
watch(
  () => goldenSnapshot(props.game, props.domain),
  (next, previous) => {
    if (
      (Object.keys(next) as (keyof typeof next)[]).every(
        (key) => next[key] === previous[key],
      )
    )
      return;
    const result = goldenPerformance(previous, next);
    stop();
    if (result) {
      emit("performed");
      if (!document.hidden) {
        walk.cancel();

        if (result.kind === "arrival" && !props.busy && !props.game.pending) {
          walk.reset({ x: 18, y: 87 });
          walk.walkTo({ x: 24, y: 87 });
        }
        playback.play([
          {value:{result,phase:'gather'},durationMs:650},
          {value:{result,phase:'settle'},durationMs:800},
          {value:{result,phase:'rest'},durationMs:600},
        ],[{value:{result,phase:'rest'},durationMs:1800}]);
      }
    }
  },
);
watch(
  () => props.focus,
  (value) => {
    if (value) {
      walk.cancel();
      stop();
      // Use only the foreground stone corridor, never the water or background stairs.
      if (
        (court.value || shore.value || inRuins.value) &&
        !props.busy &&
        !combat.value &&
        !props.game.pending &&
        props.game.status === "alive"
      ) {
        const positions: Record<string, number> = inRuins.value
          ? { path: 52, arena: 31, exit: 18 }
          : shore.value ? { friends: 35, gu: 35, ye: 35, merchant: 83, exit: 18 } : {
              friends: 34, gu: 33, ye: 62,
              arena: 60,
              chamber: 25,
              path: 67,
              treasure: 32,
              exit: 15,
            };
        if (positions[value] !== undefined) {
          // Walking direction and conversational gaze are different: stop facing the person.
          const personX: Record<string, number> = shore.value ? { ...posts.value, friends: posts.value.gu, merchant: 72 } : { gu: 45, ye: 55, friends: 55, arena: 71 };
          walk.walkTo(
            { x: positions[value]!, y: court.value ? 82 : 87 },
            undefined,
            (court.value || shore.value) ? personX[value] : undefined,
          );
        }
      }
    }
  },
);
onMounted(() => {
  for (const pose of ["idle", "attack", "guard", "hurt", "meditate"] as const) {
    const img = new Image();
    img.src = characterArt(hero.value, pose);
  }
});
const guardPhase=computed(()=>conclavePhase(props.game)?.guardBeat);
</script>
<template>
  <div
    class="golden-world"
    :data-battle-site="combat?.id"
    :data-hall="domain === 'conclave' && inRuins ? (game.conclave.depth ? 'mirror' : 'pearl') : undefined"
    :style="{ '--array-shift': `${100 - ARRAY_CORE_X}%`, '--array-core-y': `${ARRAY_CORE_Y}%` }"
    :data-cue="cue"
    :data-phase="phase"
    :data-performance="performance?.kind"
    :class="{ 'reduced-motion': reducedMotion, 'court-world': court, 'shore-world': shore }"
  >
    <WalkingActor
      v-if="!combat"
      v-show="!meditating"
      :character="hero"
      :label="game.name"
      :position="walk.position.value"
      :moving="walk.moving.value"
      :frame="walk.frame.value"
      :facing="walk.facing.value"
      @ready="walkReady = $event"
    />
    <div
      v-show="meditating"
      class="meditating-actor"
      :style="objectPosition"
      @load.capture="meditationReady = true"
      @error.capture="meditationReady = false"
    >
      <img
        :key="hero"
        :src="characterArt(hero, 'meditate')"
        :alt="game.name"
        decoding="sync"
      />
    </div>
    <div v-if="friends && court" class="court-people">
      <button v-for="person in [{ id: 'gu-cangyao', key: 'gu', name: '顾沧遥' }, { id: 'ye-wenling', key: 'ye', name: '叶问苓' }]"
        :key="person.id" class="court-person" :class="person.id" :data-hotspot="person.key"
        :aria-label="'与' + person.name + '交谈'" :aria-pressed="focus === person.key"
        :disabled="busy" @click.stop="emit('select', person.key)">
        <img :src="'/art/conclave/' + person.id + '-v1.webp'" :alt="person.name + '在现场'" :style="{ transform: `scaleX(${opponentFlip('/art/conclave/' + person.id + '-v1.webp') * (walk.position.value.x < (person.id === 'gu-cangyao' ? (shore ? 43 : 45) : (shore ? 57 : 55)) ? 1 : -1)})` }" />
        <span class="person-name">{{ person.name }}</span>
      </button>
    </div>
    <div v-else-if="friends" class="shore-people">
      <button v-for="person in shorePeople"
        :key="person.id" class="court-person" :class="person.id"
        :data-hotspot="person.key" :aria-pressed="focus === person.key"
        :aria-label="'与' + person.name + '交谈'" :disabled="busy"
        :style="{left:(person.key === 'ye' ? posts.ye : posts.gu) + '%'}"
        @click.stop="emit('select', person.key)">
        <WorkPose :motion="person.key === 'ye' ? 'ye-dial' : 'gu-bell'"
          :flip="walk.position.value.x < (person.key === 'ye' ? posts.ye : posts.gu)" />
        <span class="person-name">{{ person.name }}</span>
      </button>
    </div>
    <button v-if="court && !combat && postMatch" type="button" class="court-person waiting-rival"
      data-hotspot="post-match" :disabled="busy" :aria-label="postMatch.speaker + ' · 赛后相谈'" @click.stop="emit('select','post-match')">
      <img :src="postMatch.partner" :alt="postMatch.speaker + '留在台边'" />
      <span class="person-name">{{ postMatch.speaker }}</span>
    </button>
    <button
      v-else-if="court && !combat && game.conclave.introduced && arenaGuest && arenaGuest.name !== '顾沧遥' && arenaGuest.name !== '叶问苓'"
      class="court-person waiting-rival" data-hotspot="waiting-rival" :disabled="busy"
      :aria-label="`与${arenaGuest!.name}交谈`"
      :aria-pressed="focus === 'waiting-rival'" @click.stop="emit('select', 'waiting-rival')">
      <img :src="rivalImage(arenaGuest!.name)"
        :alt="arenaGuest!.name + '候场'" />
    </button>
    <div
      v-if="
        !combat &&
        (domain === 'sea' ? game.outerSea.prepared : game.conclave.supplies)
      "
      class="travel-bundle"
      :style="objectPosition"
      role="img"
      aria-label="备好的避潮行装"
    >
      <i></i>
    </div>
    <button v-if="domain === 'conclave' && guardian && !guardian.array" type="button" class="waiting-guardian guardian-target"
      data-hotspot="arena" :aria-label="guardian.name" :aria-pressed="focus === 'arena'" :disabled="busy"
      @click.stop="emit('select', 'arena')"><img :src="guardian.image" alt=""
        :style="{ transform: `scaleX(${opponentFlip(guardian.image)})` }" /></button>
    <img
      v-else-if="guardian && !guardian.array"
      class="waiting-guardian"
      :src="guardian.image"
      :style="{ transform: `scaleX(${opponentFlip(guardian.image)})` }"
      :alt="guardian.name + '守在阵前'"
    />
    <button v-if="guardian?.array && !combat" type="button" class="waiting-array"
      data-hotspot="arena" :aria-label="guardian.name" :aria-pressed="focus === 'arena'" :disabled="busy"
      @click.stop="emit('select', 'arena')"><ReflectionMonument /></button>
    <div
      v-if="ritual"
      class="ritual-light"
      :style="objectPosition"
      aria-hidden="true"
    >
      <i></i><i></i>
    </div>
    <div
      v-if="showPearl || showBook || showSeal"
      class="held-artifacts"
      :style="objectPosition"
    >
      <div
        v-if="showPearl"
        class="pearl"
        :class="{ attuned: game.conclave.attuned }"
        role="img"
        aria-label="定神珠"
      >
        <i></i>
      </div>
      <img
        v-if="showBook"
        src="/art/outer-sea/manual.webp"
        :alt="domain === 'conclave' ? '抱元凝神录' : '澄息篇'"
      />
      <img v-if="showSeal" src="/art/outer-sea/seal.webp" alt="镇潮印" />
    </div>
    <CombatField
      :terrain="!inRuins ? undefined : domain === 'sea' ? 'tide' : game.conclave.depth ? 'echo' : 'shallows'"
      :equipment="game" :realm="game.realm" :art="art" :healing="healing" :snapshot="combat" :array-target="!!combat?.array" :hero="hero" :hero-name="game.name" @skip="emit('skip')">
      <template v-if="domain === 'conclave' && game.conclave.duel?.kind === 'contest' && game.conclave.duel.index === 2" #field-effect="{phase}">
        <ChengSealField :game="game" :beat="phase" />
      </template>
      <template v-else-if="domain==='conclave' && game.conclave.duel?.kind==='contest' && game.conclave.duel.index===0" #field-effect="{beat}">
        <RivalField v-if="!beat && guardPhase" foe="gu" :move="guardPhase.move" :undertow="guardPhase.undertow" />
      </template>
      <template v-if="combat?.array" #enemy="{ beat }">
        <ReflectionMonument
          class="fighting-array"
          :tell="beat && beat.phase !== 'return' ? beat.incomingTell : combat.tell"
          :hit="beat?.phase === 'impact' && beat.enemyLost > 0"
          :quiet="combat.enemy === 0 && (!beat || beat.phase === 'return')"
        />
      </template>
    </CombatField>
    <div
      v-if="cue && performance?.kind !== 'arrival'"
      class="golden-caption"
      :class="{ 'retreat-caption': performance?.kind === 'defeat' }"
      role="status"
    >
      <span>{{ cue }}</span
      ><button v-if="performance?.kind !== 'retreat'" @click.stop="stop">跳过演出</button>
    </div>
  </div>
</template>
<style scoped>
.golden-world {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.meditating-actor {
  position: absolute;
  width: 195px;
  height: 260px;
  transform: translate(-50%, -100%);
  filter: drop-shadow(0 10px 8px #0008);
}
.meditating-actor img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center bottom;
}
.shore-world :deep(.walking-actor), .shore-world .meditating-actor { width:19%; height:33%; }
.shore-world .court-person { top:80%; }
/* Keep both duty posts on paving, clear of the sloping waterline. */
.shore-world .shore-people .court-person { top:86%; }

/* Court figures share the stone terrace's ground plane. Foreground hero is slightly larger. */
.court-world :deep(.walking-actor), .court-world .meditating-actor {
  width: 19%; height: 33%; z-index: 2;
}
.court-person {
  position: absolute; top: 74%; width: 14%; height: 29%;
  transform: translate(-50%, -100%); pointer-events: auto;
  border: 0; padding: 0; margin: 0; background: transparent; cursor: pointer;
  filter: drop-shadow(0 6px 5px #10231d66);
}
.court-person::before {
  content: ""; position: absolute; bottom: 0; left: 23%; width: 54%; height: 5%;
  border-radius: 50%; background: #13241f55; filter: blur(4px); z-index: -1;
}
.person-name { position:absolute; left:50%; bottom:0; transform:translateX(-50%); white-space:nowrap; padding:2px 6px; color:#f4e5bd; background:#112921ed; visibility:hidden; pointer-events:none; }
.court-person:is(:hover,:focus-visible) .person-name { visibility:visible; }
.court-person img { width: 100%; height: 100%; object-fit: contain; object-position: center bottom; }
.court-person:is(:hover, :focus-visible), .court-person[aria-pressed="true"] {
  filter: drop-shadow(0 0 6px #ebd69999);
}
.court-person:focus-visible { outline: 2px solid #e9d39b; outline-offset: 3px; border-radius: 35%; }
.gu-cangyao { left: 45%; }
.ye-wenling { left: 55%; }
.waiting-rival { left: 71%; top: 80%; }
.golden-caption {
  position: absolute;
  bottom: 8%;
  left: 32%;
  display: flex;
  align-items: center;
  gap: 14px;
  background: #102b24ed;
  color: #f4ead3;
  padding: 10px 16px;
  border: 1px solid #bca26b88;
}
.golden-caption button {
  pointer-events: auto;
  background: transparent;
  color: inherit;
  border: 1px solid #bca26b;
  padding: 7px 12px;
  cursor: pointer;
}
.pearl {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #efffe9, #8ab9aa 45%, #264d47);
  box-shadow: 0 0 22px #b0dccb77;
}
.pearl.attuned {
  box-shadow: 0 0 36px #d3f7d9;
}
.travel-bundle {
  position: absolute;
  width: 26px;
  height: 28px;
  margin: -85px 0 0 52px;
  border-radius: 30% 35% 42% 40%;
  border: 1px solid #8e9d8b;
  background: radial-gradient(
    ellipse at 30% 20%,
    #71806a,
    #3c5141 60%,
    #22352b
  );
  box-shadow: 0 5px 6px #03100d99;
}
.travel-bundle::before {
  content: "";
  position: absolute;
  left: 11px;
  top: -5px;
  bottom: 0;
  width: 4px;
  background: #a69a70;
  border-radius: 2px;
}
.travel-bundle i {
  position: absolute;
  width: 30px;
  height: 8px;
  left: -2px;
  top: -4px;
  background: #6c7c66;
  border: 1px solid #9ba78a;
  border-radius: 8px;
}
.retreat-caption {
  border-color: #b9906c;
  background: #382b23ed;
}
.waiting-guardian {
  position: absolute;
  right: 22%;
  bottom: 24%;
  width: 19%;
  height: 43%;
  object-fit: contain;
  filter: drop-shadow(0 12px 10px #001e20aa);
}
.guardian-target {
  /* The right half of the broken bridge ends above the chasm. */
  right: 14%;
  height: 38%;
  bottom: 32%;
  padding: 0;
  border: 0;
  background: transparent;
  pointer-events: auto;
}
.guardian-target img { width: 100%; height: 100%; object-fit: contain; object-position: center bottom; }
.held-artifacts {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 58px;
  transform: translateY(-125px);
  filter: drop-shadow(0 8px 10px #072525aa);
  transition:
    transform 600ms ease,
    filter 600ms ease;
}
.held-artifacts img {
  width: 76px;
  height: 76px;
  object-fit: contain;
}
[data-phase="gather"] .held-artifacts {
  transform: translateY(-140px);
}
[data-phase="settle"] .held-artifacts {
  filter: drop-shadow(0 0 15px #d9e4a999);
}
.ritual-light {
  position: absolute;
  width: 180px;
  height: 70px;
  margin: -50px 0 0 -90px;
  border-radius: 50%;
  border: 1px solid #d6e5ae88;
  background: radial-gradient(
    ellipse,
    #95c9aa66,
    #7fa7a32a 45%,
    transparent 70%
  );
  opacity: 0.45;
  transform: scale(0.8);
  transition:
    opacity 650ms ease,
    transform 650ms ease;
}
.ritual-light i {
  position: absolute;
  inset: 10px;
  border: 1px solid #dcebb666;
  border-radius: 50%;
}
.ritual-light i + i {
  inset: 20px;
}
[data-phase="settle"] .ritual-light {
  opacity: 1;
  transform: scale(1.15);
}
[data-phase="rest"] .ritual-light {
  opacity: 0.2;
  transform: scale(0.85);
}
.reduced-motion .held-artifacts,
.reduced-motion .ritual-light {
  transition: none;
}
@media (prefers-reduced-motion: reduce) {
  .held-artifacts,
  .ritual-light {
    transition: none;
  }
}
.waiting-array {
  position: absolute;
  aspect-ratio: 1.36;
  translate: -51% -49%;
  border: 0;
  padding: 0;
  background: transparent;
  pointer-events: auto;
  top: calc(25% + .48 * var(--array-core-y));
  left: calc(68% - .36 * var(--array-shift));
  width: min(15%, 172px);
}
.waiting-array :deep(.reflection-monument) {
  inset: 0;
  width: 100%;
  translate: none;
}
.fighting-array {
  top: var(--array-core-y);
  left: var(--array-slot-x);
  width: min(68%, 172px);
}
.golden-world :deep(.combat-enemy:has(.fighting-array)) { --array-slot-x: calc(50% - 1.64 * var(--array-shift)); }
.golden-world :deep(.combat-enemy:has(.fighting-array) .combat-name) { left: var(--array-slot-x); bottom: 27%; }
@media (min-width:901px) {
  /* Keep the clam on the wet channel and the player on the dry slab. */
  .golden-world[data-hall="pearl"] :deep(.combat-enemy) { bottom: 23%; }
  .golden-world[data-hall="pearl"] :deep(.combat-enemy .combat-name) { bottom: 100%; }
  .golden-world[data-hall="mirror"] :deep(.combat-enemy) { bottom: 18%; }
  .golden-world[data-hall="mirror"] :deep(.combat-enemy .combat-name) { bottom: 18%; }
  /* Land on the causeway, clear of the broken post and open water. */
  .golden-world[data-battle-site^="sea-"] :deep(.combat-player) { left: 26%; bottom: 35%; }
  .golden-world[data-battle-site="sea-1"] :deep(.combat-enemy) { right: 29%; bottom: 35%; }
  .golden-world[data-battle-site^="sea-"] :deep(.combat-name) { bottom: -26px; }
}
@media (min-width: 1100px) {
  .waiting-array { left:calc(43.52% - .23 * var(--array-shift)); width:min(9.57%, 172px); }
}
@media (max-width: 900px) {
  .waiting-array { top:calc(27% + .35 * var(--array-core-y)); left:calc(72.5% - .45 * var(--array-shift)); width:min(19.7%, 172px); }
  .golden-world :deep(.combat-enemy:has(.fighting-array)) { --array-slot-x: calc(50% - 1.55 * var(--array-shift)); }
  .golden-caption {
    left: 10%;
    max-width: 80%;
  }
  .meditating-actor {
    width: 143px;
    height: 190px;
  }
  .held-artifacts {
    margin-left: 40px;
  }
  .held-artifacts img {
    width: 56px;
    height: 56px;
  }
}
</style>
