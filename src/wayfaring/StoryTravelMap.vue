<script setup lang="ts">
import PassAftermath from "../scene2d/PassAftermath.vue";
import { pavilionRoad } from "../scene2d/pavilion-road";
import RoadChartOnJourney from "./RoadChartOnJourney.vue";
import TravelJourneyScene from "./TravelJourneyScene.vue";
import { travelScenery } from "./travel-scenery";
import { useMapWalkingAudio } from "./travel-audio";
import AuctionDestination from "../auction/AuctionDestination.vue";
import AuctionTiming from "../auction/AuctionTiming.vue";
import "./travel-stage.css";
import { travelPlaybackDuration } from "./playback";
import { computed, nextTick, ref, watch } from "vue";
import type { State } from "../world";
import type { StoryRoute } from "./story-routes";
import { characterArt, heroArt, heroFlightAppearance } from "../presentation/art";
import { formatLifeMonths } from "../progression";
import { formatStones } from "../economy";
import PathTraveler from "../presentation/movement/PathTraveler.vue";
import RouteCanvas from "../presentation/movement/RouteCanvas.vue";
import { travelWalkSheet } from "../presentation/movement/appearance";
import { useMapFocus } from "../presentation/movement/useMapFocus";
const props = defineProps<{
  game: State;
  route: StoryRoute;
  busy: boolean;
  arrived: boolean;
}>();
const emit = defineEmits<{ depart: []; close: []; cancel: [] }>();
const { root, keyboard } = useMapFocus(() => {
  if (!props.busy) emit("close");
});
watch(
  () => props.arrived,
  () => {
    void nextTick(() => root.value?.focus({ preventScroll: true }));
  },
);
const actor = ref<InstanceType<typeof PathTraveler> | null>(null),
  paused = ref(false),
  finished = ref(false);
const points = computed(() =>
  props.route.path.map((id) => props.route.sites.find((p) => p.id === id)!),
);
const edges = computed(() =>
  props.route.path.slice(1).map((id, i) => [props.route.path[i]!, id] as const),
);
const name = (id: string) =>
  props.route.sites.find((p) => p.id === id)?.name ?? id;
const firstDescent = computed(() => props.route.domain === "road" && props.route.from === "home" && props.route.to === "market" && !props.game.adventure.road.met);
const followingChart = computed(() => props.route.domain === "road" && props.route.from === "market" && props.route.to === "pass" && props.game.adventure.road.map);
const toPavilion = computed(() => props.route.domain === "road" && props.route.from === "beyond" && props.route.to === "lookout");
const familyJourney = computed(() => {
  switch (props.route.domain) {
    case "valley": return { cruise:"谷口药道", verse:props.game.adventure.mist.revisited
      ? "拓纸折进衣襟。坡下两道车辙渐渐变窄，到一丛湿草前，只剩挑担人的脚印。"
      : "车辙到坡下便断了。担绳磨过的树皮上，还沾着细细的草屑。" };
    case "peak": return { cruise:"雾岭山脚", verse:props.game.journey.approach === "rescue"
      ? "照着采药人指过的方向翻上山梁，果然在石背后找到了避风的小道。"
      : props.game.journey.approach === "trace" ? "旧笔记上的墨晕开了一角。隔着山雾比对两道岭脊，缺的那一弯便对上了。"
      : "药篓上拓下的几道刻痕，对得上山脊转折的方向。" };
    case "oldSea": return { cruise:"旧渡外的潮口", verse:"你按航图将船头偏过暗礁。白浪背后，一点灯火忽明忽暗，始终守在原处。" };
  }
});
const walkingRoad = computed(() => followingChart.value || toPavilion.value);
const openedRoute = computed(() => {
  const solution = props.game.adventure.road.solution;
  return toPavilion.value && solution !== "legacy" && solution !== "none" ? solution : undefined;
});
const roundTripStop = computed(() => props.route.roundTripVia ? name(props.route.roundTripVia) : "");
const scenery = computed(() => {
  const base = travelScenery({
    context: {
      ferryOutcome: props.game.foundationJourney.ferryOutcome,
      ferryMeeting: props.game.foundationJourney.heroine.meeting,
      gender: props.game.social.gender ?? undefined,
      companionshipStage: props.game.companionship.stage,
      goldenDirection: props.game.goldenStory.direction,
      seaCleared: props.game.outerSea.cleared,
    },
    ...props.route, fromName: name(props.route.from), toName: name(props.route.to),
    viaName: roundTripStop.value || props.route.sites.find(site => site.id === "site")?.name,
  });
  if (props.arrived && props.route.domain === "lizhao" && base.disembark)
    base.arrivalNote = props.game.lizhao.last;
  if (props.arrived && props.route.firstSwordFlight && props.game.wayfaring.swordFlight === "learned")
    base.arrivalNote = [base.arrivalNote, "第一次驾剑远行完成 · 御剑术已掌握。"].filter(Boolean).join(" ");
  if (familyJourney.value) return { ...base, ...familyJourney.value };
  if (toPavilion.value) {
    const { cruise, verse } = pavilionRoad(props.game.adventure.road.solution);
    return { ...base, panorama: base.departure, cruise, verse };
  }
  if (!followingChart.value) return base;
  return { ...base, panorama: "/art/foundation-journey/journey-fork.webp", cruise: "行营外的岔口",
    verse: props.game.adventure.road.ally
      ? "郁青走在你身旁。到了岔口，他伸手一指，正是图上两峰相夹的地方。"
      : "你沿着图上的墨点往前走。隔着一层薄雾，那两道山脊渐渐对上了。",
  };
});
const scenic = computed(() => scenery.value.mode !== "walk" || walkingRoad.value || !!familyJourney.value || !!scenery.value.scenicWalk);
const landingHandoff = computed(() => props.route.firstSwordFlight || !!scenery.value.sound ||
  props.route.domain === "lizhao" && !!scenery.value.disembark);
useMapWalkingAudio(() => props.arrived && !scenic.value, () => scenery.value.terrain);
const remaining = computed(
  () => (props.route.domain === "inland" ? props.game.wayfaring.trip?.remaining : props.game.wayfaring.passage?.remaining) ?? props.route.months,
);
const seaReport = computed(() => !props.arrived && props.route.domain === "sea" && props.game.wayfaring.passage
  ? props.game.outerSea.last : "");
const progress = computed(() =>
  props.arrived
    ? props.route.startProgress
    : props.route.domain === "inland" && props.game.wayfaring.trip
      ? 1 - props.game.wayfaring.trip.remaining / props.game.wayfaring.trip.total
    : props.game.wayfaring.passage
      ? 1 -
        props.game.wayfaring.passage.remaining /
          props.game.wayfaring.passage.total
      : 0,
);
function complete() {
  finished.value = true;
  // Closing is presentation only; the destination was saved before playback began.
  if (props.arrived && !landingHandoff.value && !props.route.months && !props.route.stones && !props.route.herbs)
    void nextTick(() => { if (!props.busy) emit("close"); });
}
function pause() {
  paused.value = !paused.value;
  actor.value?.pause();
}
</script>
<template>
  <section
    ref="root"
    tabindex="-1"
    class="story-travel"
    aria-label="地区旅行地图"
    @keydown="keyboard"
  >
    <TravelJourneyScene :class="{ 'charted-pass': walkingRoad, 'pavilion-walk': toPavilion }" v-if="arrived && scenic" :key="`${route.domain}:${route.from}:${route.to}`" :game="game" :scenery="scenery" :start-progress="route.startProgress" :first-sword-flight="route.firstSwordFlight" :route-points="points" :from-name="name(route.from)" :to-name="name(route.to)" :via-name="roundTripStop || undefined" :close-label="landingHandoff ? '跳过演出 · 查看抵达' : undefined" @finished="complete" @close="emit('close')">
      <template v-if="landingHandoff" #arrival-actions><button @click="emit('close')">步入{{ name(route.to) }}</button></template>
      <template v-if="followingChart" #route-note="{ phase }"><RoadChartOnJourney :phase="phase" /></template>
      <template v-if="openedRoute" #roadside="{ progress }">
        <PassAftermath :route="openedRoute" stage="beyond" :style="{ opacity: Math.min(1, Math.max(0, (.82 - progress) / .2)) }" />
      </template>
      <template v-if="followingChart && game.adventure.road.ally" #walking-companion>
        <img class="road-travel-companion" :src="characterArt('yuqing')" alt="" />
      </template>
    </TravelJourneyScene>
    <template v-else>
    <header>
      <div>
        <small>{{ route.title }}</small>
        <h2>{{ name(route.from) }} {{ roundTripStop ? "往返" : "→" }} {{ roundTripStop || name(route.to) }}</h2>
      </div>
      <button v-if="!arrived" :disabled="busy" @click="emit('close')">
        返回现场
      </button>
    </header>
    <div class="travel-body">
      <RouteCanvas
        :sites="route.sites"
        :edges="edges"
        :path="route.path"
        :current="arrived ? route.to : route.from"
        :hidden-marker="roundTripStop ? (arrived ? route.from : route.to) : undefined"
        :title="route.title"
        :theme="route.mode === 'sail' ? 'sea' : 'land'"
        :flight="route.mode === 'flight'"
        :distance-shown="route.distance > 0"
      >
        <PathTraveler
          ref="actor"
          :points="points"
          :image="characterArt(heroArt(game.social.gender, game.realm))"
          :character="heroArt(game.social.gender, game.realm)"
          :walk-sheet="travelWalkSheet(game)"
          :mode="route.mode"
          :playing="arrived && !finished"
          :progress="progress"
          :duration="travelPlaybackDuration(route.distance, route.mode, game.realm)"
          @finished="complete"
        />
      </RouteCanvas>
      <aside>
        <p v-if="seaReport" class="passage-report" role="status">{{ seaReport }}</p>
        <AuctionTiming v-if="!arrived" :game="game" :months="remaining" />
        <AuctionDestination :compact="firstDescent" v-if="route.domain==='road' || route.domain==='inland' || route.domain==='sea'" :game="game" :place="route.to" :months="arrived ? 0 : remaining" />
        <p class="route-line">{{ route.path.map(name).join(" → ") }}</p>
        <p>
          <template v-if="route.distance">路程 {{ route.distance.toLocaleString() }} 里 · </template>
          {{
            route.mode === "sail"
              ? "循潮行舟"
              : route.mode === "flight"
                ? heroFlightAppearance(heroArt(game.social.gender, game.realm)).title
                : "沿路行走"
          }}
        </p>
        <template v-if="!arrived">
          <p>
            本次{{ (game.wayfaring.passage || game.wayfaring.trip) ? "剩余" : "耗时" }}
            <strong>{{
              remaining ? formatLifeMonths(remaining) : "不另扣年月"
            }}</strong>
          </p>
          <p v-if="route.stones || route.herbs">
            <template v-if="route.stones">灵石 {{ formatStones(route.stones) }}</template><template v-if="route.stones && route.herbs"> · </template><template v-if="route.herbs">灵草 {{ route.herbs }}</template>（抵达时结算）
          </p>
          <p>
            预计抵达年龄 {{ formatLifeMonths(game.age + remaining) }}<br />余寿
            {{
              formatLifeMonths(Math.max(0, game.limit - game.age - remaining))
            }}
          </p>
          <p v-if="!seaReport">{{ route.note }}</p>
          <p
            v-if="
              route.domain === 'sea' &&
              game.outerSea.notice !== null &&
              !game.outerSea.reminded &&
              game.month + remaining >= game.outerSea.notice + 600
            "
            role="status"
          >
            途中将到诸宗会期，收到来信时暂停，剩余航程保留。
          </p>
          <p v-if="route.error" role="status">{{ route.error }}</p>

          <button
            v-if="!seaReport && (game.wayfaring.passage || game.wayfaring.trip)"
            :disabled="busy || !!game.pending || game.status !== 'alive'"
            @click="emit('cancel')"
          >
            放弃此行 · 已耗年月不退
          </button>
        </template>
        <template v-else>
          <p role="status">
            {{ firstDescent ? (finished ? "石阶尽头就是坊市。茶棚边有人摊开了一张图。" : "顺着旧图上的河湾下山，草药的苦香渐渐混进茶烟里。") : finished ? "已抵达，可进入现场。" : "正在前往目的地。" }}
          </p>
          <div class="travel-playback-actions">
            <button v-if="!finished" @click="pause">
              {{ paused ? "继续演出" : "暂停演出" }}
            </button>
            <button @click="emit('close')">进入{{ name(route.to) }}</button>
          </div>
        </template>
      </aside>
    </div>
    <footer>
      <div v-if="!arrived" class="travel-actions">
        <span
          >{{ name(route.to) }} ·
          {{ remaining ? formatLifeMonths(remaining) : "不另扣年月"
          }}<small v-if="route.error"> · {{ route.error }}</small></span
        >
        <button v-if="seaReport" :disabled="busy || !!game.pending || game.status !== 'alive'" @click="emit('cancel')">放弃此行 · 已耗年月不退</button>
        <button
          class="depart"
          :disabled="busy || !!route.error"
          @click="emit('depart')"
        >
          {{ (game.wayfaring.passage || game.wayfaring.trip) ? "继续剩余行程" : "动身前往" }}
        </button>
      </div>
      <span>Esc 返回现场</span>
    </footer>
    </template>
  </section>
</template>
<style scoped>
.pavilion-walk :deep(.root-path),.pavilion-walk :deep(.open-pass),.pavilion-walk :deep(.restored-array){left:20%;bottom:20%;width:clamp(105px,16vw,235px);height:clamp(72px,17vh,150px)}
.pavilion-walk :deep(.open-pass){left:12%;width:clamp(125px,17vw,235px);height:auto;aspect-ratio:1.65}
@media(max-width:700px){.pavilion-walk :deep(.pass-aftermath > div){left:7%;bottom:18%}}
.pavilion-walk :deep(.flight-departure),.pavilion-walk :deep(.flight-panorama){background-position:center bottom}
.charted-pass :deep(.flight-rider){margin-top:5vh}
@media(max-width:700px){.charted-pass :deep(.flight-caption){bottom:42%;left:5%;right:5%;text-align:left}}
.road-travel-companion{position:absolute;left:0;bottom:1%;transform:translateX(-28%);height:92%;width:52%;object-fit:contain;object-position:center bottom;filter:drop-shadow(1px 4px 3px #19221d66)}

.story-travel {
  background: #0d2522;
  color: #f0e5ca;
  padding: clamp(14px, 2vw, 28px);
  border: 1px solid #8b9975;
  border-radius: 12px;
  min-width: 0;
  outline: none;
  box-sizing: border-box;
}
.story-travel header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: auto;
  min-height: 0;
  gap: 20px;
  padding: 0;
  margin: 0 0 18px;
  border: 0;
}
h2 {
  font-size: clamp(20px, 1.6vw, 28px);
  margin: 6px 0;
}
p {
  font-size: 15px;
  line-height: 1.7;
  margin: 12px 0;
}
.travel-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(290px, 24vw, 360px);
  gap: 24px;
  align-items: center;
}
aside {
  background: #17382f;
  padding: 20px;
  max-height: calc(100dvh - 230px);
  overflow: auto;
  scrollbar-gutter: stable;
  border-radius: 8px;
}
button {
  background: #294d3d;
  color: #f5e9c9;
  border: 1px solid #ac9565;
  padding: 10px 14px;
  margin: 4px;
  cursor: pointer;
  white-space: normal;
}
button:disabled {
  opacity: 0.5;
  cursor: default;
}
button:focus-visible {
  outline: 3px solid #f2d794;
  outline-offset: 3px;
}
.passage-report { border-left: 2px solid #bc995f; padding-left: 10px; color: #f3dba7; }
.travel-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.depart {
  width: auto;
  flex-shrink: 0;
  font-size: 16px;
  font-weight: 700;
}
.story-travel footer {
  padding: 0;
  margin: 14px 0 0;
  border: 0;
  color: #c3ceb7;
  font-size: 13px;
}
@media (max-width: 850px) {
  .travel-body {
    grid-template-columns: 1fr;
  }
  aside {
    max-height: none;
  }
  .story-travel {
    padding: 12px;
  }
}
</style>
