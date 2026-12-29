<script setup lang="ts">
import { useTravelCompletion } from "./useTravelCompletion";
import { canLeaveNow, departureWarning } from "./departure";
import { innRoad } from "../foundation-journey/inn-roads";
import TravelJourneyScene from "./TravelJourneyScene.vue";
import SwordFlightLesson from "./SwordFlightLesson.vue";
import { travelScenery } from "./travel-scenery";
import { useMapWalkingAudio } from "./travel-audio";
import AuctionDestination from "../auction/AuctionDestination.vue";
import {auctionVenueAt} from "../auction/map";
import {auctionVenues} from "../auction";
import AuctionTiming from "../auction/AuctionTiming.vue";
import "./travel-stage.css";
import { travelPlaybackDuration } from "./playback";
import { knowsInland } from "./discovery";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import type { State, Intent } from "../world";
import type { TravelDestination } from "./routes";
import { characterArt, heroArt, heroFlightAppearance } from "../presentation/art";
import RouteCanvas from "../presentation/movement/RouteCanvas.vue";
import { useMapFocus } from "../presentation/movement/useMapFocus";
import { travelWalkSheet } from "../presentation/movement/appearance";
import PathTraveler from "../presentation/movement/PathTraveler.vue";
import { sites, roads, type TravelMode } from "./routes";
import { preferredTravelMode, travelQuote, studyError, travelLocation } from "./rules";
import { formatLifeMonths } from "../progression";
const props = defineProps<{
  game: State;
  busy: boolean;
  destination?: TravelDestination;
  quoted?: boolean;
}>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const { root, keyboard } = useMapFocus(() => {
  if (!props.busy) emit("close");
});
const visibleSites = computed(() => Object.fromEntries(Object.entries(sites).filter(([id]) => knowsInland(props.game,id as TravelDestination))) as Partial<typeof sites>);
const mapSites = computed(() => Object.entries(visibleSites.value).map(([id, site]) => ({ id, ...site!, subtitle: auctionVenueAt(id) ? auctionVenues[auctionVenueAt(id)!].name : undefined })));
const mapEdges = computed(() => roads.filter(([a,b]) => visibleSites.value[a] && visibleSites.value[b]).map(([a, b]) => [a, b] as const));
const selected = ref<TravelDestination>(
  props.game.wayfaring.trip?.to ?? props.destination ?? "ferry",
);
const mode = ref<TravelMode>(
  preferredTravelMode(props.game),
);
const flightTitle = computed(() => heroFlightAppearance(heroArt(props.game), props.game.realm).title);
const quote = computed(() =>
  travelQuote(props.game, selected.value, mode.value),
);
const departure = ref<(ReturnType<typeof travelQuote> & { firstFlight: boolean }) | null>(null);
const studying = ref(false);
const { finished, complete } = useTravelCompletion(() => props.busy, () => emit("close"));
const arrived = ref(false),
  playing = computed(() => arrived.value && !finished.value),
  paused = ref(false);
const traveler = ref<InstanceType<typeof PathTraveler> | null>(null);
const shown = computed(() =>
  arrived.value && departure.value ? departure.value : quote.value,
);
const scenery = computed(() => {
  const scene = travelScenery({
    domain: "inland",
    ...shown.value,
    fromName: sites[shown.value.from].name,
    toName: sites[shown.value.to].name,
    context: {
      ferryOutcome: props.game.foundationJourney.ferryOutcome,
      ferryMeeting: props.game.foundationJourney.heroine.meeting,
    },
  });
  if (arrived.value && departure.value?.firstFlight && props.game.wayfaring.swordFlight === 'learned') {
    scene.arrivalNote = [scene.arrivalNote, '第一次驾剑远行完成 · 御剑术已掌握。'].filter(Boolean).join(' ');
  }
  return scene;
});
useMapWalkingAudio(() => arrived.value && scenery.value.mode === "walk", () => scenery.value.terrain);
const points = computed(() => shown.value.path.map((id) => sites[id]));
const pathLabel = computed(() =>
  quote.value.path.map((id) => sites[id].name).join(" → "),
);
const progress = computed(() =>
  arrived.value
    ? departure.value?.months
      ? 1 - departure.value.remaining / departure.value.months
      : 0
    : props.game.wayfaring.trip
      ? 1 -
        props.game.wayfaring.trip.remaining / props.game.wayfaring.trip.total
      : 0,
);
const warning = computed(() => departureWarning(props.game, quote.value.remaining));
// Only a fresh click on a priced sign may submit. A subsequent state change,
// opening the atlas, or restoring an interrupted journey cannot trigger travel.
onMounted(() => {
  if (props.quoted && props.destination && selected.value === props.destination &&
      !quote.value.error && canLeaveNow(props.game, quote.value.remaining)) depart();
});
function depart() {
  if (props.busy || quote.value.error) return;
  departure.value = { ...quote.value, firstFlight: mode.value === 'flight' && props.game.wayfaring.swordFlight === 'practiced' };
  if (selected.value === "pact" || selected.value === "stele") {
    emit("act", {type:"wayfaring",action:{kind:"visit",site:selected.value === "pact" ? "zhaoxuan" : "brokenStele",mode:mode.value}});
    return;
  }
  emit("act", {
    type: "foundationJourney",
    action: { kind: "travel", destination: selected.value, mode: mode.value },
  });
}
function select(id: TravelDestination) {
  if (knowsInland(props.game,id) && !props.busy && !props.game.wayfaring.trip && !arrived.value)
    selected.value = id;
}
watch(
  () => props.game,
  (next, old) => {
    if (next === old || !departure.value) return;
    if (
      !next.wayfaring.trip &&
      travelLocation(next) === departure.value.to &&
      travelLocation(old) !== travelLocation(next)
    ) {
      arrived.value = true;
      void nextTick(() => root.value?.focus({ preventScroll: true }));
    }
  },
);
function pause() {
  paused.value = !paused.value;
  traveler.value?.pause();
}
async function closeLesson() {
  studying.value = false;
  if (props.game.wayfaring.swordFlight !== 'none') mode.value = preferredTravelMode(props.game);
  await nextTick();
  root.value?.focus({ preventScroll: true });
}
</script>
<template>
  <SwordFlightLesson v-if="studying" class="map-flight-lesson" :game="game" :busy="busy" return-label="回路图 · 查看行路方式"
    @act="emit('act', $event)" @close="closeLesson" />
  <section
    v-else
    ref="root"
    class="travel-map"
    tabindex="-1"
    aria-label="青玄内陆旅行地图"
    @keydown="keyboard"
  >
    <TravelJourneyScene v-if="arrived && scenery.mode !== 'walk'" :game="game" :scenery="scenery" :start-progress="progress"
      :route-points="points" :from-name="sites[shown.from].name" :to-name="sites[shown.to].name"
      :first-sword-flight="departure?.firstFlight"
      @finished="complete" @close="complete" />
    <template v-else>
    <header>
      <div>
        <small>青玄界 · 听松与内陆药路</small>
        <h2>{{ arrived ? playing ? "沿路前行" : "行程已抵达" : "展开行路图" }}</h2>
      </div>
      <slot v-if="!arrived" name="navigation" />
      <button v-if="!arrived" :disabled="busy" @click="emit('close')">
        收起地图
      </button>
    </header>
    <div class="travel-layout">
      <RouteCanvas
        :sites="mapSites"
        :edges="mapEdges"
        :path="shown.path"
        :selected="selected"
        :current="game.foundationJourney.location"
        :disabled="busy || !!game.wayfaring.trip || arrived"
        selectable
        title="青玄内陆 · 听松药路"
        :flight="shown.mode === 'flight'"
        @select="select($event as TravelDestination)"
      >
        <PathTraveler
          ref="traveler"
          :points="points"
          :image="characterArt(heroArt(game))"
          :character="heroArt(game)"
          :realm="game.realm"
          :walk-sheet="travelWalkSheet(game)"
          :mode="shown.mode === 'flight' ? 'flight' : 'walk'"
          :duration="travelPlaybackDuration(shown.distance, shown.mode, game.realm)"
          :playing="playing"
          :progress="progress"
          @finished="complete"
        />
      </RouteCanvas>
      <aside>
        <template v-if="arrived">
          <h3>{{ sites[shown.from].name }} → {{ sites[shown.to].name }}</h3>
          <p v-if="playing" role="status">正从{{ sites[shown.from].name }}沿路前往{{ sites[shown.to].name }}。</p>
          <p v-else>{{ game.wayfaring.last }}</p>
          <p v-if="scenery.scenicWalk">{{ scenery.verse }}</p>
        </template>
        <template v-else>
          <p class="where">
            <template v-if="game.wayfaring.trip">途中暂歇 · 已从{{ sites[game.wayfaring.trip.from].name }}动身，正往{{ sites[game.wayfaring.trip.to].name }}去</template>
            <template v-else>所在地点 · {{ sites[travelLocation(game)].name }}</template>
          </p>
          <label
            >目的地<select
              v-model="selected"
              :disabled="busy || !!game.wayfaring.trip"
            >
              <option v-for="(site, id) in visibleSites" :key="id" :value="id">
                {{ site!.name }}
              </option>
            </select></label
          >
          <label
            >行路方式<select
              v-model="mode"
              :disabled="busy || !!game.wayfaring.trip"
            >
              <option value="land">沿陆路</option>
              <option
                value="flight"
                :disabled="game.wayfaring.swordFlight === 'none'"
              >
                {{ flightTitle }}{{
                  game.wayfaring.swordFlight === "practiced" ? "试行" : ""
                }}
              </option>
            </select></label
          >
          <small v-if="game.wayfaring.swordFlight === 'none'">御剑尚未习得，可回行前居研习；当前可沿陆路前往。</small>
          <h3>{{ sites[quote.from].name }} → {{ sites[selected].name }}</h3>
          <p v-if="quote.from === 'inn' && innRoad(selected)" class="inn-direction" aria-live="polite">{{ innRoad(selected)?.direction }}</p>
          <details><summary>途经地点与行速</summary><p>{{ pathLabel }}</p><p>路程 {{ quote.distance }} 里 · 行速 {{ quote.speed }} 里／月</p><p>若有要事，会在途中停下。</p></details>
          <p v-if="quote.remaining">
            预计抵达年龄
            {{ formatLifeMonths(game.age + quote.remaining) }} · 余寿
            {{
              formatLifeMonths(
                Math.max(0, game.limit - game.age - quote.remaining),
              )
            }}
          </p>
          <AuctionDestination :game="game" :place="selected" :months="arrived ? 0 : quote.error ? undefined : quote.remaining" />
          <AuctionTiming v-if="!arrived" :game="game" :months="quote.remaining" />
          <div
            v-if="
              game.realm >= 1 && travelLocation(game) === 'home' && !game.wayfaring.trip && game.wayfaring.swordFlight === 'none'
            "
            class="flight-study"
          >
            <button
              :disabled="busy || !!studyError(game)"
              @click="studying = true"
            >
              去行前居试剑坡 · 学御剑
            </button><small v-if="studyError(game)">{{ studyError(game) }}</small>
          </div>
          <details
            v-else-if="game.realm >= 1 && travelLocation(game) === 'home' && !game.wayfaring.trip"
            class="flight-study"
          >
            <summary>行前居 · 御剑札记</summary>
            <p>{{ game.wayfaring.swordFlight === "practiced" ? "起落已稳，可选御剑试行。" : "御剑术已掌握。" }}</p>
          </details>
          <p class="quiet">
            外海古渡在更远的海上，须先越过穿云壁，循航路前往。
          </p>
        </template>
      </aside>
    </div>
    <footer aria-label="行程操作">
      <div v-if="!arrived" class="travel-actions">
        <div class="travel-quote-summary">
          <strong>{{ sites[selected].name }} · {{ game.wayfaring.trip ? "剩余" : "耗时" }} {{ formatLifeMonths(quote.remaining) }}</strong>
          <span>不耗灵石与灵草</span>
          <p v-if="quote.error" role="status" class="travel-quote-error">{{ quote.error }}</p>
          <p v-else-if="warning" role="status" class="travel-quote-error">{{ warning }}</p>
        </div>
        <button v-if="game.wayfaring.trip" :disabled="busy || !!game.pending || game.status !== 'alive'"
          @click="emit('act', { type: 'wayfaring', action: { kind: 'cancel' } })">
          放弃此行 · 已用年月不退，不另扣撤回时间
        </button>
        <span v-if="busy" role="status">正在启程…</span>
        <button v-else
          class="depart"
          :disabled="busy || !!quote.error"
          @click="depart"
        >
          {{ game.wayfaring.trip ? "继续剩余路程" : "动身前往" }}
        </button>
      </div>
      <div v-else class="travel-playback-actions">
        <button v-if="playing" @click="pause">{{ paused ? "继续演出" : "暂停演出" }}</button>
        <button @click="complete">跳过演出</button>
      </div>
    </footer>
    </template>
  </section>
</template>
<style scoped>
.travel-map {
  color: #eadfc5;
  background: #0d2522;
  padding: 20px;
  border: 1px solid #6c8165;
  border-radius: 14px;
}
.travel-map header {
  height: auto;
  min-height: 0;
  padding: 0;
  margin: 0 0 12px;
  border: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
}
.travel-map h2 {
  margin: 6px 0 18px;
}
.travel-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(290px, 24vw, 360px);
  gap: 24px;
  align-items: start;
}
.travel-layout svg {
  width: 100%;
  height: auto;
  align-self: center;
  aspect-ratio: 1000 / 540;
}
.travel-layout aside {
  max-height: calc(100dvh - 210px);
  overflow-y: auto;
  scrollbar-gutter: stable;
  padding: 14px;
  background: #152f29;
  border-radius: 10px;
}
.travel-map label {
  display: block;
  margin: 12px 0;
}
.travel-map select {
  display: block;
  width: 100%;
  padding: 8px;
  background: #203d32;
  color: #f6e9c9;
  font: inherit;
}
.travel-map button {
  background: #294d3d;
  color: #f5e9c9;
  border: 1px solid #ac9565;
  padding: 10px 14px;
  margin: 4px;
  cursor: pointer;
}
.travel-map button:disabled {
  opacity: 0.5;
  cursor: default;
}
.travel-map p {
  line-height: 1.6;
  margin: 10px 0;
}
.flight-study summary {
  cursor: pointer;
  padding: 12px 0;
}
.flight-study {
  border-top: 1px solid #64765a;
  margin-top: 18px;
}
.quiet {
  font-size: var(--scene-panel-detail, 14px);
  color: #bac5b5;
}
.travel-map button:focus-visible,
.travel-map select:focus-visible {
  outline: 3px solid #f2d794;
  outline-offset: 3px;
}
.travel-map .depart {
  width: auto;
  flex-shrink: 0;
  background: #4c6040;
  font-size: var(--scene-panel-text, 16px);
  font-weight: 700;
}
.travel-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.travel-map footer {
  border: 0;
  margin-top: 16px;
  color: #c2cdbb;
}
.travel-map {
  min-width: 0;
  outline: none;
}
@media (min-width: 1100px) {
  .travel-layout {
    align-items: center;
  }
  .travel-layout aside {
    padding: 16px 20px;
  }
}
@media (min-width: 851px) and (max-height: 800px) {
  .travel-map {
    padding: 12px;
  }
  .travel-map header h2 {
    font-size: 22px;
    margin: 4px 0 10px;
  }
  .travel-map p {
    margin: 6px 0;
  }
  .travel-map h3 {
    font-size: 16px;
    margin: 8px 0;
  }
  .travel-map label {
    margin: 6px 0;
  }
  .travel-map .flight-study summary {
    cursor: pointer;
    padding: 12px 0;
  }
  .flight-study {
    margin-top: 10px;
  }
  .travel-map footer {
    border: 0;
    margin-top: 8px;
  }
}
@media (max-width: 850px) {
  .travel-layout aside {
    max-height: none;
    overflow: visible;
  }
  .travel-layout {
    grid-template-columns: 1fr;
  }
  .travel-layout svg {
    min-height: 0;
  }
  .travel-map {
    padding: 10px;
  }
}
</style>

<style scoped>
.travel-map button { word-break:normal; }
.travel-map .depart { white-space:nowrap; flex-shrink:0; }
.travel-map aside small { display:block; line-height:1.6; }
</style>
