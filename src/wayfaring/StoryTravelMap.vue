<script setup lang="ts">
import { pausedDeparture } from "../expedition/content";
import { pavilionRoad } from "../scene2d/pavilion-road";
import TravelJourneyScene from "./TravelJourneyScene.vue";
import TingsongGate from "../initiation/TingsongGate.vue";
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
import { useCinema } from "../presentation/cinema";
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
const roundTripStop = computed(() => {
  const stop = props.route.roundTripVia ?? (props.route.domain === "service" ? "site" : undefined);
  return stop ? name(stop) : "";
});
const nascentJourney = computed(() => props.route.domain === "nascentJourney" ? props.game.nascentJourney : undefined);
const retryEscort = computed(() => props.route.domain === "escort" && props.route.to === "site"
  && !props.arrived && pausedDeparture(props.game.expedition.last));
// The response to Lu Chi can spend stones separately from the unopened escort.
const medicinePaid = ref(0);
watch(() => props.game, (next, before) => {
  if (!retryEscort.value) medicinePaid.value = 0;
  else if (before.pending?.kind === "meeting" && !next.pending)
    medicinePaid.value = Math.max(0, before.stones - next.stones);
});
const continuing = computed(() => props.game.wayfaring.passage || props.game.wayfaring.trip || nascentJourney.value?.travel);
const valleyWalk = computed(() => {
  const { domain, mode, to, intent } = props.route;
  if (domain !== "qi" || mode !== "walk" || to !== "site" || intent.type !== "qiJourney") return;
  if (intent.action.startsWith("prep:medicine:") && !props.game.qiJourney.gates) return "trial";
  if (intent.action.startsWith("enter:") && !props.game.qiJourney.gates) return "spring";
});
const scenery = computed(() => {
  const base = travelScenery({
    context: {
      ferryOutcome: props.game.foundationJourney.ferryOutcome,
      ferryMeeting: props.game.foundationJourney.heroine.meeting,
      gender: props.game.social.gender ?? undefined,
      companionshipStage: props.game.companionship.stage,
      goldenDirection: props.game.goldenStory.direction,
      cloudStepReturn: props.route.intent.type === "outerSea" && props.route.intent.action.kind === "homeBySteps",
      seaCleared: props.game.outerSea.cleared,
      conclaveDepth: props.game.conclave.depth,
      nascentBank: nascentJourney.value?.voyage.bank,
    },
    ...props.route, fromName: name(props.route.from), toName: name(props.route.to),
    viaName: roundTripStop.value || props.route.sites.find(site => site.id === "site")?.name,
  });
  if (props.route.intent.type === "road" && props.route.intent.action === "scoutPass") {
    base.departureNote = "从前，药篓擦着石壁才过得去。今日，你一提剑便越过了崖头。";
    base.cruise = "剑光引路";
    base.verse = "从上方望去，三道石刻恰好连成一弯。你把剑光压低，山下的脚夫跟着拐进背风处。";
    base.arrivalNote = "最后一担药落了地。石阵里有两道影子，只有一道压住了刻痕。";
  }
  if (valleyWalk.value) {
    const trial = valleyWalk.value === "trial";
    base.scenicWalk = true;
    base.cruise = trial ? "沿采药小径入谷" : "溯溪寻泉";
    base.verse = trial ? "山路渐窄。你把药篓往肩上提了提，竹林里也跟着响了一声。" : "沿着湿滑的溪石往上走，水声渐响，石缝间露出几道新鲜的爪痕。";
    base.arrivalNote = trial ? "一只灵貂伏在竹梢，鼻尖朝着你的药篓动了动。" : "泉水从岩缝里涌出来。一头岩獾堵在了小径当中。";
  }
  if (nascentJourney.value?.note) base.arrivalNote = nascentJourney.value.note;
  if (props.arrived && props.route.domain === "lizhao" && base.disembark)
    base.arrivalNote = props.game.lizhao.last;
  if (props.arrived && props.route.firstSwordFlight && props.game.wayfaring.swordFlight === "learned")
    base.arrivalNote = [base.arrivalNote, "第一次驾剑远行完成 · 御剑术已掌握。"].filter(Boolean).join(" ");
  return { ...base, ...familyJourney.value };
});
const narrativeReturn = computed(() => props.arrived && props.route.domain === "qiNarrative" &&
  props.route.to === "home" && props.game.qiJourney.narrative.location === "home");
const walkingNote = computed(() => {
  if (narrativeReturn.value) return props.game.qiJourney.narrative.last;
  if (props.route.intent.type === "road" && props.route.intent.action === "scoutPass") return "";
  if (followingChart.value) {
    return props.game.adventure.road.ally
      ? "郁青走在你身旁。到了岔口，他伸手一指，正是图上两峰相夹的地方。"
      : "你沿着图上的墨点往前走。隔着一层薄雾，那两道山脊渐渐对上了。";
  }
  if (toPavilion.value) return pavilionRoad(props.game.adventure.road.solution).verse;
  if (familyJourney.value) return familyJourney.value.verse;
  return scenery.value.scenicWalk ? scenery.value.verse : "";
});
const firstAscent = computed(() => props.arrived && props.route.domain === "opening" &&
  props.route.from === "ferry" && props.route.to === "apothecary");
const scenic = computed(() => scenery.value.mode !== "walk" || !!valleyWalk.value);
const showCinema = useCinema();
const wallShown = ref(false);
watch(() => props.arrived, arrived => {
  if (!arrived) { wallShown.value = false; return; }
  const { domain, to, mode } = props.route;
  if (domain !== "golden" || to !== "wall" || !props.game.goldenCore.farShore) return;
  // The journey and its costs have been saved. Only the arrival controls remain.
  wallShown.value = !!showCinema?.({kind: "cloudWall", bySteps: mode === "walk"}, () => {
    void nextTick(() => root.value?.focus({ preventScroll: true }));
  });
  if (wallShown.value) finished.value = true;
}, { immediate: true });
const landingHandoff = computed(() => scenic.value && (!!valleyWalk.value || props.route.firstSwordFlight || !!scenery.value.sound ||
  props.route.domain === "lizhao" && !!scenery.value.disembark));
useMapWalkingAudio(() => props.arrived && !firstAscent.value && !scenic.value && !wallShown.value, () => scenery.value.terrain);
// A scheduled event can take over at the last month before the field trial.
const interrupted = ref(false);
watch(() => props.game.pending, pending => {
  if (pending?.kind === "departure" && props.route.domain === "qi" && !props.arrived)
    interrupted.value = true;
});
const remaining = computed(
  () => (nascentJourney.value ? nascentJourney.value.travel?.remaining : props.route.domain === "inland"
    ? props.game.wayfaring.trip?.remaining : props.game.wayfaring.passage?.remaining) ?? props.route.months,
);
const seaReport = computed(() => !props.arrived && props.route.domain === "sea" && props.game.wayfaring.passage
  ? props.game.outerSea.last : "");
const progress = computed(() =>
  props.arrived || nascentJourney.value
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
  if (props.arrived && (props.route.domain === "service" ||
      (!narrativeReturn.value && !landingHandoff.value && !props.route.months && !props.route.stones && !props.route.herbs)))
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
    <TingsongGate v-if="firstAscent" @enter="emit('close')" />
    <TravelJourneyScene v-else-if="arrived && scenic" :key="`${route.domain}:${route.from}:${route.to}`" :game="game" :scenery="scenery" :start-progress="wallShown ? 1 : route.startProgress" :first-sword-flight="route.firstSwordFlight" :route-points="points" :from-name="name(route.from)" :to-name="name(route.to)" :via-name="roundTripStop || undefined" :close-label="landingHandoff ? '跳过演出 · 查看抵达' : undefined" @finished="complete" @close="emit('close')">
      <template v-if="landingHandoff" #arrival-actions><button @click="emit('close')">步入{{ name(route.to) }}</button></template>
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
          :image="characterArt(heroArt(game))"
          :character="heroArt(game)"
          :realm="game.realm"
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
        <p v-if="retryEscort" class="passage-report" role="status">
          {{ game.expedition.last }}<template v-if="medicinePaid">另为陆迟买药，花去灵石 {{ formatStones(medicinePaid) }}。</template>
        </p>
        <AuctionTiming v-if="!arrived" :game="game" :months="remaining" />
        <AuctionDestination :compact="firstDescent" v-if="route.domain==='road' || route.domain==='inland' || route.domain==='sea'" :game="game" :place="route.to" :months="arrived ? 0 : remaining" />
        <p v-if="route.path.length > 2" class="route-line">{{ route.path.map(name).join(" → ") }}</p>
        <p>
          <template v-if="route.distance">路程 {{ route.distance.toLocaleString() }} 里 · </template>
          {{
            route.mode === "sail"
              ? "循潮行舟"
              : route.mode === "flight"
                ? heroFlightAppearance(heroArt(game), game.realm).title
                : "沿路行走"
          }}
        </p>
        <template v-if="!arrived">
          <p v-if="remaining">
            预计抵达年龄 {{ formatLifeMonths(game.age + remaining) }}<br />余寿
            {{
              formatLifeMonths(Math.max(0, game.limit - game.age - remaining))
            }}
          </p>
          <p v-if="!seaReport && !retryEscort && route.note">{{ route.note }}</p>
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
        </template>
        <template v-else>
          <p role="status">
            {{ finished ? "已抵达，可进入现场。" : firstDescent ? "顺着旧图上的河湾下山，草药的苦香渐渐混进茶烟里。" : "正在前往目的地。" }}
          </p>
          <p v-if="walkingNote">{{ walkingNote }}</p>
          <p v-if="finished && nascentJourney?.note">{{ nascentJourney.note }}</p>
        </template>
      </aside>
    </div>
    <footer aria-label="行程操作">
      <div v-if="!arrived" class="travel-actions">
        <div class="travel-quote-summary">
          <strong>{{ remaining ? (continuing ? "剩余 " : retryEscort ? "再耗 " : "耗时 ") + formatLifeMonths(remaining) : "不另扣年月" }}</strong>
          <span v-if="route.stones || route.herbs">
            <template v-if="route.stones">灵石 {{ formatStones(route.stones) }}</template><template v-if="route.stones && route.herbs"> · </template><template v-if="route.herbs">灵草 {{ route.herbs }}</template>（抵达时结算）
          </span>
          <span v-else>不耗灵石与灵草</span>
          <p v-if="route.error" role="status" class="travel-quote-error">{{ route.error }}</p>
        </div>
        <button v-if="game.wayfaring.passage || game.wayfaring.trip" :disabled="busy || !!game.pending || game.status !== 'alive'" @click="emit('cancel')">放弃此行 · 已耗年月不退</button>
        <button
          class="depart"
          :disabled="busy || !!route.error"
          @click="emit('depart')"
        >
          {{ continuing ? "继续剩余行程" : retryEscort ? "重新动身" : interrupted ? "继续历练 · 动身前往" : route.departureLabel ?? "动身前往" }}
        </button>
      </div>
      <div v-else class="travel-playback-actions">
        <button v-if="!finished" @click="pause">{{ paused ? "继续演出" : "暂停演出" }}</button>
        <button v-if="route.domain === 'service'" @click="emit('close')">跳过演出 · 查看交差</button>
        <button v-else @click="emit('close')">进入{{ name(route.to) }}</button>
      </div>
    </footer>
    </template>
  </section>
</template>
<style scoped>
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
  font-size: var(--scene-panel-text, 16px);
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
  font-size: var(--scene-panel-text, 16px);
  font-weight: 700;
}
.story-travel footer {
  margin: 14px 0 0;
  border: 0;
  color: #c3ceb7;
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
