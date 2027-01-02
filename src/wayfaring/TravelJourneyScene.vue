<script setup lang="ts">
import "./travel-stage.css";
import { computed, onMounted, onUnmounted, ref } from "vue";
import {
  actorAppearance,
  heroArt,
  heroFlightAppearance,
  heroWalkSheet,
} from "../presentation/art";
import type { State } from "../core";
import { createFrameClock } from "../presentation/actor-action/frame-clock";
import { observeActionEnvironment } from "../presentation/actor-action/environment";
import type { TravelScenery } from "./travel-scenery";
import { flightFrame, nascentStrideFrame, swordFlightPose } from "./flight-scene";
import { holdForFlightPresentation } from "./flight-presentation";
import { journeySound, useTravelAudio } from "./travel-audio";
import WalkingActor from "../scene2d/WalkingActor.vue";
import FerryPassageProps from "../foundation-journey/FerryPassageProps.vue";
import JourneyInset from './JourneyInset.vue';
import FirstLandfall, { landfallArt } from "./FirstLandfall.vue";
import { ease } from "../horizon-cinema/layers";
import GoldenFlightActor from './GoldenFlightActor.vue';
import FlightSpriteWarp from './FlightSpriteWarp.vue';
import swordBalanceField from './sword-balance-field.svg?inline';
const props = defineProps<{
  game: State;
  scenery: TravelScenery;
  startProgress?: number;
  routePoints?: readonly { x: number; y: number; name: string }[];
  fromName: string;
  toName: string;
  viaName?: string;
  closeLabel?: string;
  swordPractice?: boolean;
  matchEntry?: boolean;
  firstSwordFlight?: boolean;
  /** The story may show a crosswind or sudden loss of lift, in viewport percent. */
  flightOffset?: (progress: number) => number;
}>();
const emit = defineEmits<{ close: []; finished: [] }>();
const ready = ref(false);
let disposed = false,
  finished = false;
let loadingTimer: ReturnType<typeof setTimeout> | undefined;
const loaders = new Set<HTMLImageElement>();
const sheetFailed = ref(false);
const initialProgress = Math.max(0, Math.min(1, props.startProgress ?? 0));
const progress = ref(initialProgress),
  paused = ref(false),
  hidden = ref(false),
  reduced = ref(false);
const mode = computed(() => props.scenery.mode);
const onFoot = computed(() => mode.value === "walk");
const frame = computed(() => {
  const pose = flightFrame(progress.value, props.scenery.landing, mode.value === "flight");
  if (!onFoot.value) return pose;
  // The path, including the walker, dissolves into a separate, stationary view.
  return {
    ...pose,
    departure: 1 - ease(progress.value, 0, .12),
    destination: ease(progress.value, .71, .86),
    landed: ease(progress.value, .86, .95),
    x: props.scenery.landing?.x ?? 50,
    y: props.scenery.landing?.y ?? 80,
  };
});
const landfall = props.scenery.firstLandfall && initialProgress < .75;
const atBow = computed(() => landfall && progress.value < .89);
const airborne = computed(() => mode.value === "flight");
if (airborne.value) holdForFlightPresentation();
const travelAudio = useTravelAudio();
const sound = journeySound(props.scenery, props.game.realm, !!props.firstSwordFlight && !props.startProgress, !!props.swordPractice);
// The short journeys can end mid-phrase in the longer road recordings.
// Close the phrase against the actual approach, including after a pause.
// Let sustained notes die away before the bass picks up the next phrase.
const fadeFrom = sound.music === "cloud-road" || sound.music === "void-road" ? .66
  : sound.music === "sword-road" || sound.music === "sailing-road" ? .81 : undefined;
const audioStage = travelAudio?.enter(fadeFrom !== undefined ? {
  ...sound,
  scoreLevel: () => {
    const bow = landfall ? 1 - .65 * ease(progress.value, .53, .88) : 1;
    return bow * (1 - ease(progress.value, fadeFrom, 1));
  },
} : sound);
let startPlayed = false;
let landingStarted = false;
const heroId = computed(() =>
  heroArt(props.game),
);
const sheet = computed(() =>
  mode.value === "walk" ? heroWalkSheet(heroId.value) : undefined,
);
const duration = computed(() => Math.max(800, props.scenery.duration * (1 - initialProgress)));
const gait = computed(
  () => Math.floor((progress.value * props.scenery.duration) / 110) % 8,
);
// Coordinates on the wide foreground dirt path, before the camera pan.
// The two rows of the walk sheet cover one stride (two steps) in 880 ms.
const trail = computed(() => {
  const walking = !!sheet.value && !sheetFailed.value;
  const distance = walking ? Math.min(1, progress.value / .86) : .4;
  return {
    walking,
    x: 15 + 52 * distance,
    y: 69 + 8 * distance,
    pan: 13 * distance,
  };
});
const rider = computed(() => {
  if (swordPose.value && frame.value.phase === "takeoff")
    return flightFrame(swordPose.value.liftProgress, props.scenery.landing);
  if (airborne.value && props.flightOffset)
    return { ...frame.value, y: frame.value.y + props.flightOffset(progress.value) };
  if (airborne.value) return frame.value;
  const origin = props.scenery.boatDeparture;
  const underwayX = 28 + progress.value * 27;
  const x = origin ? underwayX + (origin.x - underwayX) * frame.value.departure : underwayX;
  const y = origin ? 79 + (origin.y - 79) * frame.value.departure : 79;
  const dock = props.scenery.disembark && !props.scenery.boatLeavesOnApproach ? frame.value.destination : 0;
  // The painted ferry already has a moored boat. The arriving hull pulls up alongside it.
  return { ...frame.value, x: x + (84 - x) * dock, y: y - 7 * dock, scale: 1 - 0.42 * dock };
});
const onBank = computed(() => props.matchEntry && frame.value.landed > .92);
const ashore = computed(() => {
  const { disembark, landing } = props.scenery;
  if (!disembark || !landing) return;
  return {
    x: disembark.x + (landing.x - disembark.x) * frame.value.landed,
    y: disembark.y + (landing.y - disembark.y) * frame.value.landed,
  };
});
const hero = computed(() =>
  actorAppearance(
    heroArt(props.game),
    "idle",
    1,
  ),
);
const flight = computed(() => {
  if (props.swordPractice && props.game.realm > 1) {
    return { ...heroFlightAppearance(heroArt(props.game.social.gender, 1)), src: hero.value.src, dedicated: false };
  }
  return heroFlightAppearance(heroId.value, props.game.realm);
});
const specialPose = computed(() => flight.value.dedicated);
const swordPose = computed(() => airborne.value && specialPose.value && flight.value.kind === "foundation" && frame.value.landed < 1
  ? swordFlightPose(progress.value, !!props.swordPractice) : undefined);
const loadedStride = ref<string>();
const stride = computed(() => {
  const sheet = flight.value.strideSheet;
  if (!airborne.value || !sheet || loadedStride.value !== sheet || frame.value.landed === 1) return;
  const pose = nascentStrideFrame(progress.value);
  return {
    backgroundImage: `url(${sheet})`,
    backgroundPosition: `${pose.column * 100 / 3}% ${pose.row * 100}%`,
    transform: `translate(${-50 + pose.x}%, ${pose.y}%)`,
  };
});
const phaseLabel = computed(() => {
  if (onFoot.value && props.matchEntry)
    return frame.value.phase === "landing" || frame.value.phase === "arrived"
      ? props.toName : props.scenery.cruise;
  return ({
      takeoff: airborne.value
        ? flight.value.takeoff
        : mode.value === "sail"
          ? "解缆离岸"
          : "整装启程",
      cruise: props.scenery.cruise,
      approach: `${props.toName}已在眼前`,
      landing: airborne.value
        ? flight.value.landing
        : mode.value === "sail"
          ? "收帆靠岸"
          : "放缓脚步 · 步入此地",
      arrived: `已抵达${props.toName}`,
    })[frame.value.phase];
});
const captionLeft = computed(() =>
  airborne.value && (props.scenery.landing?.x ?? 54) > 65 &&
  (frame.value.phase === "landing" || frame.value.phase === "arrived")
);
const moving = computed(
  () =>
    ready.value &&
    !paused.value &&
    !hidden.value &&
    !reduced.value &&
    progress.value < 1,
);
let environment: ReturnType<typeof observeActionEnvironment> | undefined;
const clock = createFrameClock({
  request: (cb) => requestAnimationFrame(cb),
  cancel: (id) => cancelAnimationFrame(id),
  now: () => performance.now(),
  advance: (elapsed) => {
    progress.value = Math.min(1, progress.value + elapsed / duration.value * (1 - initialProgress));
    if (!landingStarted && (frame.value.phase === "landing" || frame.value.phase === "arrived")) {
      landingStarted = true;
      audioStage?.phase("landing");
      if (mode.value === "sail" && sound.arrive) travelAudio?.cue(sound.arrive);
    }
    if (progress.value >= 1) finish(true);
    return progress.value < 1;
  },
});
function sync() {
  clock.stop();
  if (!moving.value) return;
  audioStage?.phase(landingStarted ? "landing" : "playing");
  if (!startPlayed && sound.start && !props.startProgress) {
    startPlayed = true;
    travelAudio?.cue(sound.start);
  }
  clock.start();
}
function togglePause() {
  paused.value = !paused.value;
  if (paused.value) {
    if (ready.value) audioStage?.phase("paused");
    travelAudio?.stop();
  }
  sync();
}
function finish(landed = false) {
  clock.stop();
  progress.value = 1;
  paused.value = false;
  if (!finished) {
    finished = true;
    if (!landed) {
      travelAudio?.stop();
      audioStage?.leave(true);
    } else if (mode.value !== "sail" && sound.arrive) travelAudio?.cue(sound.arrive);
    emit("finished");
  }
}
onMounted(() => {
  const sources = [
    props.scenery.departure,
    props.scenery.destination,
    props.scenery.panorama,
    hero.value.src,
    ...(airborne.value && specialPose.value ? [flight.value.src] : []),
    ...(airborne.value && flight.value.strideSheet ? [flight.value.strideSheet] : []),
    ...(sheet.value ? [sheet.value] : []),
    ...(mode.value === "sail" ? ["/art/wayfaring/travel-boat.webp"] : []),
    ...(landfall ? Object.values(landfallArt) : []),
  ];
  const loaded = () => {
    if (!disposed) {
      if (loadingTimer) clearTimeout(loadingTimer);
      ready.value = true;
      if (initialProgress === 1) finish();
      else sync();
    }
  };
  loadingTimer = setTimeout(loaded, 2500);
  void Promise.allSettled(
    [...new Set(sources)].map(
      (src) =>
        new Promise<void>((resolve) => {
          const image = new Image();
          loaders.add(image);
          const complete = () => {
            image.onload = null;
            image.onerror = null;
            loaders.delete(image);
            resolve();
          };
          image.onload = () => {
            if (!disposed && src === flight.value.strideSheet) loadedStride.value = src;
            complete();
          };
          image.onerror = () => {
            if (src === sheet.value) sheetFailed.value = true;
            complete();
          };
          image.src = src;
        }),
    ),
  ).then(loaded);
  environment = observeActionEnvironment(
    () => {
      if (reduced.value || (props.swordPractice && !document.hidden)) finish();
      else clock.stop();
    },
    (state) => {
      hidden.value = state.hidden;
      reduced.value = state.reduced;
      if (state.reduced) finish();
      else sync();
    },
  );
});
onUnmounted(() => {
  disposed = true;
  if (audioStage) {
    travelAudio?.stop();
    audioStage.leave(!finished);
  }
  if (loadingTimer) clearTimeout(loadingTimer);
  for (const image of loaders) {
    image.onload = null;
    image.onerror = null;
  }
  loaders.clear();
  clock.dispose();
  environment?.dispose();
});
</script>
<template>
  <section
    class="river-flight"
    :class="{ 'is-moving': moving, 'scenic-walk': scenery.scenicWalk, 'pavilion-route': scenery.pavilionRoute, 'at-bow': atBow }"
    :data-phase="frame.phase"
    :data-flight-kind="airborne ? flight.kind : undefined"
    :data-mode="mode"
    :data-terrain="scenery.terrain"
    :aria-label="viaName ? `${fromName}往返${viaName}行旅` : `${fromName}至${toName}行旅`"
  >
    <div class="flight-world" aria-hidden="true">
      <div
        class="flight-panorama"
        :style="{
          backgroundImage: `url(${scenery.panorama})`,
          transform: onFoot ? `translateX(${-trail.pan}%)` : `translateX(${airborne ? 17 - progress * 38 : -progress * 8}%) scale(${1.12 + progress * 0.08})`,
        }"
      >
        <div v-if="onFoot && frame.destination < 1" class="trail-actor"
          :class="{ youth: heroId === 'hero-male-youth' }"
          :style="{ left: trail.x + '%', top: trail.y + '%' }">
          <slot name="walking-companion" />
          <span class="walker-shadow"></span>
          <svg v-if="trail.walking" class="journey-walker"
            :viewBox="`${(gait % 4) * 100} ${Math.floor(gait / 4) * 134} 100 134`"
            :style="{ transform: actorAppearance(heroId, 'idle', 1, true).flipX ? 'scaleX(-1)' : undefined }"
            overflow="hidden">
            <image :href="sheet" width="400" height="268" preserveAspectRatio="none" />
          </svg>
          <img v-else class="journey-walker" :src="hero.src"
            :style="{ transform: hero.flipX ? 'scaleX(-1)' : undefined }" alt="" />
        </div>
      </div>
      <div
        class="flight-cold"
        :style="{ opacity: scenery.terrain === 'snow' ? progress * 0.3 : 0 }"
      ></div>
      <div
        v-if="airborne && scenery.terrain !== 'sea'"
        class="flight-ridge ridge-back"
        :style="{
          transform: `translateX(${-((progress * 110) % 50)}%)`,
          opacity: frame.mist * 0.5,
        }"
      ></div>
      <div
        class="flight-departure"
        :style="{
          backgroundImage: `url(${scenery.departure})`,
          opacity: frame.departure,
          transform: `scale(${1 + progress * 0.8}) translateY(${progress * (airborne ? 35 : 0)}%)`,
        }"
      ><FerryPassageProps v-if="scenery.leavingFerry" :outcome="scenery.leavingFerry" :game="game" /></div>
      <div
        v-if="!atBow"
        class="flight-destination"
        :style="{
          backgroundImage: `url(${scenery.destination})`,
          opacity: frame.destination,
          transform: onFoot ? undefined : `scale(${1.14 - frame.destination * 0.14})`,
        }"
      ></div>
      <div
        v-if="airborne"
        class="flight-cloud far-cloud"
        :style="{
          transform: `translateX(${-((progress * 180) % 50)}%)`,
          opacity: frame.mist,
        }"
      ></div>
      <slot name="roadside" :progress="progress" />
      <FirstLandfall v-if="atBow" :progress="progress" :shore="scenery.destination" />
      <div
        v-if="!onFoot"
        class="flight-rider"
        :style="{
          left: `${rider.x}%`,
          top: `${rider.y}%`,
          transform: `translate(-50%,-90%) scale(${rider.scale})`,
        }"
      >
        <div
          v-if="airborne"
          class="flight-sprite"
          :class="{ 'has-stride': stride, 'balancing-sword': swordPose }"
          :style="{
            opacity: 1 - frame.landed,
            transform: swordPose ? `rotate(${swordPose.pitch}deg)` : undefined,
          }"
        >
          <span v-if="stride" class="void-stride" :style="stride"></span>
          <FlightSpriteWarp v-else-if="swordPose" class="sword-rider" :src="flight.src" :field="swordBalanceField"
            :matrix="swordPose.matrix" :width="1536" :height="1024" />
          <GoldenFlightActor
            v-else-if="specialPose && flight.kind === 'golden' && frame.landed < 1"
            :src="flight.src"
            :elapsed="progress * scenery.duration"
            :strength="(1 - frame.departure) * (1 - frame.destination)"
          />
          <img
            v-else-if="specialPose"
            :src="flight.src"
            :class="{ 'upright-flight': flight.kind !== 'foundation' }"
            alt=""
          />
          <template v-else
            ><img
              class="fallback-rider"
              :src="hero.src"
              :style="{ transform: hero.flipX ? 'scaleX(-1)' : undefined }"
              alt="" /><span v-if="flight.kind === 'foundation'" class="flight-sword"></span
          ></template>
          <span
            v-if="flight.kind !== 'foundation'"
            class="flight-aura"
            :style="{ opacity: frame.mist }"
          ></span>
          <span class="flight-wake" :style="{ opacity: frame.mist }"></span>
        </div>

        <div
          v-if="mode === 'sail' && (!landfall || progress < .33)"
          class="journey-vessel"
          :style="{ opacity: landfall ? 1 - ease(progress, .285, .33) : 1 - (scenery.boatLeavesOnApproach ? frame.destination : frame.landed) }"
        >
          <img
            class="vessel-hull"
            src="/art/wayfaring/travel-boat.webp"
            alt=""
          />
          <img
            class="vessel-passenger"
            :src="hero.src"
            :style="{ transform: hero.flipX ? 'scaleX(-1)' : undefined }"
            alt=""
          />
        </div>
        <img
          v-if="mode === 'sail' && !ashore"
          class="flight-landed"
          :src="hero.src"
          :style="{
            opacity: frame.landed,
            transform: hero.flipX ? 'scaleX(-1)' : undefined,
          }"
          alt=""
        />
      </div>
      <WalkingActor v-if="ashore && frame.landed > 0" class="voyage-landing" :character="heroId" :label="game.name"
        :position="ashore" :moving="moving && !onBank" :frame="gait" :facing="progress < 1 && !onBank ? -1 : 1" :style="{ opacity: frame.landed }" />
      <div v-if="airborne || (onFoot && frame.landed > 0)" class="flight-grounded"
        :class="{ youth: onFoot && heroId === 'hero-male-youth', 'central-entry': onFoot && frame.x >= 45 }"
        :style="{ '--entry-x': `${frame.x}%`, '--entry-y': `${frame.y}%`, opacity: frame.landed }">
        <span class="landing-shadow" :style="{ opacity: frame.grounded }"></span>
        <img :src="hero.src" :style="{ transform: hero.flipX ? 'scaleX(-1)' : undefined }" alt="" />
      </div>
      <div
        v-if="airborne"
        class="flight-cloud near-cloud"
        :style="{
          transform: `translateX(${-((progress * 480) % 50)}%)`,
          opacity: frame.mist,
        }"
      ></div>
    </div>
    <header class="flight-heading">
      <small
        >青玄界 ·
        {{
          airborne ? flight.title : mode === "sail" ? "循潮行舟" : "山河行路"
        }}</small
      >
      <h2>{{ fromName }} <span>{{ viaName ? "往返" : "至" }}</span> {{ viaName || toName }}</h2>
    </header>
    <slot name="route-note" :phase="frame.phase" />
    <JourneyInset v-if="routePoints?.length && mode !== 'walk'" :points="routePoints" :sea="mode === 'sail'" :progress="progress" :via-name="viaName" />
    <div class="flight-caption" :id="swordPractice ? 'trial-flight-landing' : undefined" role="status" :class="{ 'caption-left': captionLeft, 'caption-ashore': ashore && ashore.x < 50 && (frame.phase === 'landing' || frame.phase === 'arrived') }">
      <slot name="caption" :progress="progress" :phase="frame.phase" :label="phaseLabel">
        <p>{{ phaseLabel }}</p>
        <span v-if="(frame.phase === 'arrived' || (!swordPractice && frame.phase === 'landing')) && scenery.arrivalNote">{{ scenery.arrivalNote }}</span>
        <span v-else-if="frame.phase === 'takeoff' && scenery.departureNote">{{ scenery.departureNote }}</span>
        <span v-else-if="frame.phase !== 'arrived' || scenery.pavilionRoute">{{ scenery.verse }}</span>
      </slot>
    </div>
    <footer class="flight-controls">
      <div class="flight-route">
        <span>{{ fromName }}</span>
        <div class="flight-track">
          <i :style="{ transform: `scaleX(${progress})` }"></i>
        </div>
        <span>{{ viaName ? `回${toName}` : toName }}</span>
      </div>
      <div class="travel-playback-actions">
        <button v-if="progress < 1" @click="togglePause">
          {{ paused ? (airborne ? "继续飞行" : "继续行旅") : "暂停" }}
        </button>
        <slot v-if="progress === 1 && $slots['arrival-actions']" name="arrival-actions" />
        <button v-else-if="progress < 1" @click="$slots['arrival-actions'] ? finish() : emit('close')">
          {{ closeLabel ?? "跳过演出" }}
        </button>
      </div>
    </footer>
  </section>
</template>
<style scoped>
.river-flight {
  position: fixed;
  inset: 0;
  z-index: 30;
  overflow: clip;
  color: #fff4dc;
  background: #aabdc0;
  font-family: serif;
}
.flight-world,
.flight-departure,
.flight-destination,
.flight-panorama,
.flight-cold {
  position: absolute;
  inset: 0;
  background-position: center;
  background-size: cover;
}
.flight-world {
  overflow: clip;
}
.at-bow .flight-heading, .at-bow .flight-caption, .at-bow .flight-route,
.at-bow :deep(.journey-inset) { visibility: hidden; }
.river-flight.at-bow > footer.flight-controls { border: 0; border-image: none; background: none; box-shadow: none; }
.flight-panorama {
  inset: -5% -35%;
  will-change: transform;
}
.flight-cold {
  background: #a7d6f5;
  mix-blend-mode: color;
}
.flight-departure,
.flight-destination {
  will-change: transform, opacity;
}
.flight-ridge {
  position: absolute;
  left: 0;
  bottom: -14%;
  width: 200%;
  height: 35%;
  background: linear-gradient(
    155deg,
    transparent 30%,
    #315455 31%,
    #162f34 65%
  );
  clip-path: polygon(
    0 60%,
    8% 15%,
    15% 65%,
    24% 30%,
    33% 80%,
    41% 35%,
    50% 60%,
    58% 15%,
    65% 65%,
    74% 30%,
    83% 80%,
    91% 35%,
    100% 60%,
    100% 100%,
    0 100%
  );
}
.flight-cloud {
  position: absolute;
  left: 0;
  width: 200%;
  height: 42%;
  pointer-events: none;
  background:
    radial-gradient(ellipse at 15% 60%, #f2f6eecc, transparent 38%),
    radial-gradient(ellipse at 42% 65%, #e4eee7aa, transparent 28%);
  background-size: 50% 100%;
  will-change: transform;
}
.far-cloud {
  top: 32%;
  height: 26%;
}
.near-cloud {
  bottom: -14%;
  height: 50%;
  filter: blur(8px);
}
.flight-rider {
  position: absolute;
  width: clamp(230px, 29vw, 540px);
  aspect-ratio: 1.5;
  will-change: transform;
}
.flight-sprite {
  position: absolute;
  inset: 0;
}
.flight-sprite > img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.flight-sprite > .fallback-rider {
  width: 45%;
  margin-left: 35%;
}
.flight-sprite > .upright-flight {
  width: 62%;
  margin-left: 18%;
}
.flight-aura {
  position: absolute;
  inset: 5% 8%;
  border-radius: 50%;
  background: radial-gradient(
    ellipse,
    transparent 45%,
    #e5efb52b 60%,
    transparent 72%
  );
  z-index: -1;
}
[data-flight-kind="golden"] .flight-sprite {
  animation-name: golden-breath;
  animation-duration: 4s;
}
[data-flight-kind="nascent"] .flight-sprite {
  animation-name: nascent-stride;
  animation-duration: 3.4s;
}
[data-flight-kind="nascent"] .flight-sprite.has-stride {
  animation: none;
}
.flight-sprite.balancing-sword {
  animation: none;
  transform-origin: 47% 83%;
}
.sword-rider { width: 100%; height: 100%; }
.void-stride {
  position: absolute;
  left: 50%;
  height: 100%;
  aspect-ratio: 1;
  background-size: 400% 200%;
  background-repeat: no-repeat;
}
[data-flight-kind="nascent"] .flight-aura {
  box-shadow:
    -30px 0 25px #c3b7e421,
    -55px 0 30px #c3b7e412;
}
@keyframes golden-breath {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-2px);
  }
}
@keyframes nascent-stride {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(5px, -4px);
  }
}
.flight-landed {
  position: absolute;
  height: 105%;
  width: 45%;
  object-fit: contain;
  bottom: 5%;
  left: 35%;
}
.flight-wake {
  position: absolute;
  right: 80%;
  bottom: 16%;
  width: 70%;
  height: 3px;
  background: linear-gradient(90deg, transparent, #daf8ec);
  box-shadow: 0 0 12px #e3ffee;
}
.flight-sword {
  position: absolute;
  bottom: 0;
  left: 12%;
  width: 85%;
  height: 5px;
  background: #eff7eb;
  clip-path: polygon(0 20%, 90% 0, 100% 50%, 90% 100%, 0 80%);
}
.flight-sprite {
  animation: sword-breath 2.6s ease-in-out infinite paused;
}
@keyframes sword-breath {
  0%,
  100% {
    transform: translateY(0) rotate(-1deg);
  }
  50% {
    transform: translateY(-6px) rotate(1deg);
  }
}
.river-flight .flight-heading {
  display: block;
  border: 0;
  padding: 0;
  margin: 0;
  background: none;
  position: absolute;
  top: 5%;
  left: 5%;
  z-index: 2;
  text-shadow: 0 2px 10px #0a252b;
}
.flight-heading small {
  letter-spacing: 0.25em;
  font-size: 14px;
}
.flight-heading h2 {
  font-size: clamp(22px, 2.3vw, 38px);
  font-weight: 500;
  margin: 10px 0;
}
.flight-heading h2 span {
  font-size: 0.6em;
  margin: 0 12px;
  opacity: 0.8;
}
.flight-caption {
  position: absolute;
  bottom: 19%;
  right: 5%;
  z-index: 2;
  text-align: right;
  padding: 8px 14px;
  border-radius: 3px;
  background: #102529c9;
  text-shadow:
    0 2px 8px #142f35,
    0 0 18px #142f35;
}
.scenic-walk[data-mode="walk"] .flight-caption {
  top: 23%;
  bottom: auto;
  max-width: min(25em, 86%);
  text-align: left;
}
.pavilion-route .flight-caption { max-width: min(26em, 86%); text-align: left; line-height: 1.55; }
.flight-caption.caption-left {
  left: 5%;
  right: auto;
  text-align: left;
}
.flight-caption.caption-ashore {
  max-width: min(38em, 52%);
  text-align: left;
  line-height: 1.5;
}
.flight-caption p {
  font-size: clamp(20px, 2vw, 32px);
  margin: 0 0 8px;
}
.flight-caption > span {
  font-size: 15px;
  letter-spacing: 0.1em;
}
.river-flight .flight-controls {
  border: 0;
  border-radius: 0;
  margin: 0;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: clamp(8px, calc(6vh - 28px), 24px) 5%;
  background: linear-gradient(transparent, #0b262bdd);
}
.flight-route {
  display: flex;
  align-items: center;
  gap: 18px;
  font-size: var(--scene-panel-detail, 14px);
}
.flight-track {
  width: clamp(80px, 20vw, 300px);
  height: 2px;
  background: #e2ead344;
  overflow: hidden;
}
.flight-track i {
  display: block;
  background: #f2ddb0;
  height: 100%;
  transform-origin: left;
}
.flight-controls .travel-playback-actions {
  justify-content: flex-end;
  margin-inline-start: auto;
}
.flight-controls :deep(button) {
  background: #163537d9;
  border: 1px solid #d8cba4;
  color: #fff0d0;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font: inherit;
  font-size: var(--scene-panel-text, 16px);
}
.flight-controls :deep(button:focus-visible) {
  outline: 3px solid #fff;
  outline-offset: 4px;
}
[data-mode="walk"] .flight-panorama {
  inset: 0 -16% 0 0;
  background-position: center bottom;
}
.trail-actor {
  position: absolute;
  height: min(16vw, 29vh);
  aspect-ratio: 100 / 134;
  transform: translate(-50%, -98.5%);
}
.trail-actor.youth, .flight-grounded.youth {
  transform-origin: center bottom;
  transform: translate(-50%, -100%) scale(.88);
}
[data-mode="sail"] .flight-rider {
  width: clamp(290px, 34vw, 600px);
}
.journey-walker {
  position: absolute;
  height: 100%;
  width: 100%;
  left: 0;
  bottom: 0;
  object-fit: contain;
  object-position: center bottom;
  filter: drop-shadow(1px 3px 2px #26170950);
}
.walker-shadow {
  position: absolute;
  width: 82%;
  height: 6%;
  left: 9%;
  bottom: -1%;
  border-radius: 50%;
  background: radial-gradient(ellipse, #36251888, transparent 72%);
}
.journey-vessel {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  aspect-ratio: 2;
  animation: vessel-rock 3.6s ease-in-out infinite paused;
}
.vessel-hull {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.vessel-passenger {
  position: absolute;
  height: 43%;
  width: 20%;
  left: 60%;
  bottom: 19%;
  object-fit: contain;
}
.is-moving .flight-sprite,
.is-moving .journey-vessel {
  animation-play-state: running;
}
@keyframes vessel-rock {
  0%,
  100% {
    transform: translateY(0) rotate(-1deg);
  }
  50% {
    transform: translateY(4px) rotate(1deg);
  }
}
@media (max-width: 700px) {
  .river-flight .flight-controls {
    flex-wrap: wrap;
    padding: 18px 5%;
  }
  .flight-caption {
    bottom: 25%;
  }
  .flight-rider {
    width: 240px;
  }
}
</style>

<style scoped>
.flight-grounded { position:absolute; left:var(--entry-x); top:var(--entry-y); width:calc(clamp(260px,32vh,380px) * .75); height:clamp(260px,32vh,380px); transform:translate(-50%,-100%); }
.flight-grounded img { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; object-position:center bottom; filter:drop-shadow(0 10px 8px #0008); }
.landing-shadow { position:absolute; left:25%; bottom:0; width:50%; height:10px; border-radius:50%; background:#13251dcc; filter:blur(5px); }
@media (max-width:900px) { .flight-grounded { width:143px; height:190px; } }
</style>
