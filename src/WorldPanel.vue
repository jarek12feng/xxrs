<script setup lang="ts">
import { materialNames, materialStock, type MaterialTier } from "./economy/realm";
import { activityName } from "./realm-work";
import TechniqueShelf from "./techniques/TechniqueShelf.vue";

import { monthlyWorkIncome, monthlyGatherIncome, monthlyStudy } from "./preparation-rates";
import { cultivationGain, refineCost } from "./core";
import SectDuties from './initiation/SectDuties.vue';
import FamilySearchScene from "./exploration/FamilySearchScene.vue";
import { inlandViewAvailable } from "./wayfaring/inland-view";
import AuctionDestination from "./auction/AuctionDestination.vue";
import SpiritSummary from "./spirit/SpiritSummary.vue";
import type { PreparationSelection } from "./workshop/preparation";
const preparationSelection = defineModel<PreparationSelection | null>("preparationSelection", {default: null});
import StoryTravelMap from "./wayfaring/StoryTravelMap.vue";
import { useStoryTravel } from "./wayfaring/useStoryTravel";
import LearningChoices from "./LearningChoices.vue";
import MentorCourt from './initiation/MentorCourt.vue';
import RecognitionPanel from "./recognition/RecognitionPanel.vue";
import { recognitionView } from "./recognition/view";
import { currentOffice, eligibleOffice } from "./recognition/rules";
import TreasurePanel from "./treasures/TreasurePanel.vue";
import WorkshopPanel from "./workshop/WorkshopPanel.vue";
import type { CombatFeedback } from "./foundation-journey/feedback";
import { familyQuestGoal, familyQuestPlace } from "./expedition/progression";
import { computed, ref, watch } from "vue";
import {
  places,
  promotionError,
  queueActions,
  actionError,
  preparationError,
  type State,
  type Place,
  type Intent,
  type QueueAction,
} from "./core";
import {
  currentLandmark,
  routeNodes,
  presences,
  landmarkLabel,
} from "./landmarks";
import WorldAtlas from "./WorldAtlas.vue";
import TravelMap from "./wayfaring/TravelMap.vue";
import { sites } from "./wayfaring/routes";
import { travelLocation } from "./wayfaring/rules";
import { foundationGoal } from "./foundation-journey/progression";
const selectedPlace = defineModel<Place>("selectedPlace", {
  default: "valley",
});
import SocialPanel from "./SocialPanel.vue";
import SceneBackdrop from "./SceneBackdrop.vue";
import SceneResponse from "./SceneResponse.vue";
import type { ActionReceipt } from "./action-feedback";
const props = defineProps<{
  game: State;
  combatFeedback?: CombatFeedback | null;
  busy: boolean;
  running: boolean;
  receipt?: ActionReceipt | null;
  initialCart?: boolean;
  initialRace?: boolean;
  initialTab?:
    "world" | "sect" | "skills" | "queue" | "gear" | "relationship" | "arena";
  embedded?: boolean;
}>();
const emit = defineEmits<{
  act: [intent: Intent];
  runQueue: [];
  travel: [intent: Intent];
  resumeStory: [];
  familyDossier: [];
  foundation: [];
  equipment: [];
  finishing: [active: boolean];
}>();
const storyTravel=useStoryTravel(()=>props.game,()=>props.busy || props.running,intent=>emit("act",intent));
const {route:storyTravelRoute,arrived:storyTravelArrived}=storyTravel;
const atlasMode = defineModel<"story" | "explore">("atlasMode", {
  default: "story",
});
const familyAtlas = ref<HTMLDetailsElement>();
const showFamilyAtlas = ref(false);
function openFamilySearch() {
  if (atlasMode.value === "explore") return;
  selectedPlace.value = familyQuestPlace(props.game);
  atlasMode.value = "explore";
}
function selectFamilySite(place: Place) {
  selectedPlace.value = place;
  if (familyAtlas.value) {
    familyAtlas.value.open = false;
    familyAtlas.value.querySelector("summary")?.focus();
  }
}
const familyGoal = computed(() => familyQuestGoal(props.game));
const recognition = computed(() => recognitionView(props.game));
const returnedForCart = ref(false);
watch(() => props.game.outerSea.location, (location, from) => {
  returnedForCart.value = tab.value === "sect" && from === "ferry" && location === "home";
});
const showRoadFirst = computed(() => returnedForCart.value ||
  (props.game.realm < 2 && (currentOffice(props.game) > 0 || eligibleOffice(props.game) > 0)));
const current = computed(() => currentLandmark(props.game));
const nodes = computed(() => routeNodes(props.game));
const currentRouteKey = computed(() => nodes.value.find((n) => n.current)!.key);
const selectedRoute = ref(currentRouteKey.value);
watch(currentRouteKey, (key) => {
  selectedRoute.value = key;
});
const route = computed(
  () =>
    nodes.value.find((n) => n.key === selectedRoute.value) ??
    nodes.value.find((n) => n.current)!,
);
const tab = ref<
  "world" | "sect" | "skills" | "queue" | "gear" | "relationship" | "arena"
>(props.initialTab || "world");
watch(
  () => !!props.game.social.arena.duel || !!props.game.foundationJourney.duel,
  (active) => {
    if (active) tab.value = "arena";
  },
  { immediate: true },
);
const job = ref<QueueAction>("gather"),
  repeat = ref(3);
const locked = computed(
  () =>
    props.busy ||
    props.running ||
    props.game.status !== "alive" ||
    !!props.game.pending ||
    !!props.game.social.scene ||
    !!props.game.social.arena.duel ||
    !!props.game.foundationJourney.duel,
);
const queueError = computed(() => {
  const q = props.game.journey.queue[0];
  return !q
    ? "先添加修行安排"
    : q.action === "refine"
      ? preparationError(props.game, "refine")
      : actionError(props.game, q.action);
});
const enqueueError = computed(() => locked.value ? "先结束当前操作或处理眼前的事。" : props.game.journey.queue.length >= 8 ? "最多安排 8 项，请先执行或清空。" : !Number.isInteger(repeat.value) || repeat.value < 1 || repeat.value > 12 ? "次数须为 1–12 的整数。" : "");
const selectedQueueError = computed(() => job.value === 'refine' ? preparationError(props.game,'refine') : actionError(props.game,job.value));
const queueEffect = computed(() => {
  const s=props.game;
  switch(job.value) {
    case 'cultivate': return `按当前状态每月修为约 +${Number(cultivationGain(s).toFixed(2))}，达到当前上限即停。`;
    case 'work': return `每月灵石 +${monthlyWorkIncome(s)}。`;
    case 'gather': return `每月灵草 +${monthlyGatherIncome(s)}；已开放的本境灵材另按当月结算。`;
    case 'study': return `每月心得最多 +${monthlyStudy(s.wisdom)}，达到上限后不再增加。`;
    case 'meditate': return '每月神识最多 +1，受当前境界上限限制。';
    case 'train': return `每月剑意 +1；${s.journey.support === 'guard' ? '护身诀免除历练伤势。' : '每四重剑意会增加伤势，需留意养伤。'}`;
    case 'rest': return '每月伤势 −1，伤愈即停，剩余次数不会强行执行。';
    case 'refine': { const c=refineCost(s); return `每次需灵草 ${c.herbs}、灵石 ${c.stones}；温养六月后仍须亲手掌火，完成才得筑基丹。`; }
  }
});
const rooms = {
  gear: {
    title: "丹炉与器坊",
    image: "/scenes/apothecary.jpg",
    body: "炉火映着瓶身与剑纹。你把一路遇过的风瘴记在旁边，决定这一回要为哪一种险境准备。",
  },
  skills: {
    title: "藏经小阁",
    image: "/scenes/moon-terrace.png",
    body: "灯下翻过一页丹经，又听见院外的练剑声。学过的法门很多，真正带上旅途的，却要由你选择。",
  },
  queue: {
    title: "洞府长夜",
    image: "/scenes/moon-terrace.png",
    body: "你将接下来的修行写成笺札，放在灯旁。若有故人来访，便先停下手中的事，听他把话说完。",
  },
};
const room = computed(() =>
  tab.value === "gear" || tab.value === "skills" || tab.value === "queue"
    ? rooms[tab.value]
    : null,
);

</script>

<template>
  <section class="world-panel" :class="{ 'desktop-room': !!room }">
    <StoryTravelMap v-if="storyTravelRoute" :game="game" :route="storyTravelRoute" :busy="busy || running" :arrived="storyTravelArrived" @depart="storyTravel.depart" @close="storyTravel.close" @cancel="storyTravel.cancel" />
    <div v-show="!storyTravelRoute" :inert="!!storyTravelRoute" style="display: contents">
    <div v-if="!embedded" class="panel-heading">
      <h2>山外有天地</h2>
      <span class="muted">修行成长 · 山河与故人</span>
    </div>
    <nav v-if="!embedded" aria-label="山外诸事">
      <button :class="{ active: tab === 'world' }" @click="tab = 'world'">
        山河见闻
      </button>
      <button
        :class="{ active: tab === 'relationship' }"
        @click="tab = 'relationship'"
      >
        人物缘分
      </button>
      <button :class="{ active: tab === 'arena' }" @click="tab = 'arena'">
        听松擂台
      </button>
      <button v-if="game.journey.branch !== 'none'" :class="{ active: tab === 'sect' }" @click="tab = 'sect'">
        宗门师承
      </button>
      <button :class="{ active: tab === 'skills' }" @click="tab = 'skills'">
        功法装配
      </button>
      <button :class="{ active: tab === 'gear' }" @click="tab = 'gear'">
        灵器准备
      </button>
      <button :class="{ active: tab === 'queue' }" @click="tab = 'queue'">
        修行安排
      </button>
    </nav>
    <SceneBackdrop
      v-if="room && !embedded"
      :key="tab"
      :image="room.image"
      :title="room.title"
      :body="room.body"
      eyebrow="听松山居 · 行前准备"
      compact
    />
    <SceneResponse
      v-if="receipt && !receipt.scene && !receipt.spotlight"
      :reveal-receipt="tab === 'gear' || tab === 'skills'"
      :text="receipt.notes[0] || receipt.next"
      :receipt="receipt"
    />
    <SocialPanel
      :combat-feedback="combatFeedback"
      v-if="tab === 'relationship' || tab === 'arena'"
      :key="tab"
      :game="game"
      :mode="tab"
      :initial-cart="initialCart"
      :initial-race="initialRace"
      @equipment="emit('equipment')"
      @finishing="emit('finishing', $event)"
      :busy="busy"
      :running="running"
      @act="storyTravel.act($event)"
    />
    <div v-else-if="tab === 'world'" class="world-content" :class="{ 'family-route': atlasMode === 'explore' }">
      <nav v-if="!inlandViewAvailable(game) || atlasMode !== 'story'" aria-label="地图路线">
        <button
          :aria-pressed="atlasMode === 'story'"
          @click="atlasMode = 'story'"
        >
          成长行路</button
        ><button
          :aria-pressed="atlasMode === 'explore'"
          @click="openFamilySearch"
        >
          道友寻亲
        </button>
      </nav>
      <p v-if="atlasMode === 'story'" class="atlas-objective">
        主线现场 · {{ inlandViewAvailable(game) ? sites[travelLocation(game)].name : landmarkLabel(current.title) }}<br />
        <small>{{ inlandViewAvailable(game) ? foundationGoal(game) : current.goal }}</small>
      </p>
      <TravelMap v-if="inlandViewAvailable(game) && atlasMode === 'story'" :game="game" :busy="locked" @act="storyTravel.act($event)" @close="emit('resumeStory')">
        <template #navigation>
          <nav class="atlas-map-navigation" aria-label="地图路线">
            <button aria-pressed="true">成长行路</button>
            <button :disabled="locked" aria-pressed="false" @click="openFamilySearch">道友寻亲</button>
          </nav>
        </template>
      </TravelMap>
      <div v-else-if="atlasMode === 'story'" class="story-atlas-layout">
        <section class="route-preview" aria-label="主线地标详情">
          <label class="route-select">
            查看地标
            <select v-model="selectedRoute">
              <option v-for="node in nodes" :key="node.key" :value="node.key">{{ node.label || landmarkLabel(node.title) }}</option>
            </select>
          </label>
          <p v-if="route.current" class="route-summary">你在此处</p>
          <p v-else-if="route.condition" class="route-summary">
            {{
              route.condition === "不在对应地点"
                ? game.adventure.mist.stage !== "dormant"
                  ? "回行营后可前往药圃或废驿，已查明的证据会保留。"
                  : "先回到现场，再沿相连的道路前往。"
                : route.condition
            }}
          </p>
          <button v-if="route.intent && !route.current" :disabled="locked" @click="emit('travel', route.intent)">
            沿路前往 · {{ route.label || landmarkLabel(route.title) }}
          </button>
          <button v-else :disabled="locked" @click="emit('resumeStory')">
            {{ route.current ? "收起地图，回到此处" : "回到现场，继续追寻线索" }}
          </button>
          <AuctionDestination :game="game" :place="route.key" />
          <details>
            <summary>查看地标远景</summary>
            <img :src="route.image" :alt="route.title + '远景'" loading="lazy" />
            <p v-if="route.current && presences[route.title]?.detail">{{ presences[route.title]?.detail }}</p>
          </details>
        </section>
        <WorldAtlas :game="game" :selected="selectedPlace" story :selected-story="selectedRoute"
          @select-story="selectedRoute = $event" />
      </div>
      <details v-else ref="familyAtlas" class="family-atlas" @toggle="showFamilyAtlas = !!familyAtlas?.open">
        <summary>{{ showFamilyAtlas ? "收起" : "摊开" }}寻亲舆图 · {{ places[selectedPlace].name }}</summary>
        <p v-if="showFamilyAtlas">{{ familyGoal }}</p>
        <WorldAtlas v-if="showFamilyAtlas" :game="game" :selected="selectedPlace" @select="selectFamilySite" />
      </details>
      <FamilySearchScene v-if="atlasMode === 'explore'" :game="game" :place="selectedPlace" :locked="locked" :receipt="receipt"
        @act="storyTravel.act($event)" @select="selectedPlace=$event" @dossier="emit('familyDossier')" @foundation="emit('foundation')" @finishing="emit('finishing', $event)" />
      <details v-if="game.journey.settled" class="retirement">
        <summary>回顾本卷</summary>
        <p>查看这段行旅的成果与未竟之事，之后可以继续当前角色的修行。</p>
        <button :disabled="locked" @click="storyTravel.act({ type: 'retire' })">
          查看修行履历
        </button>
      </details>
    </div>
    <div
      v-else-if="tab === 'gear'"
      class="world-content workshop-content"
      aria-label="灵器操作区"
    >
      <WorkshopPanel v-model:selection="preparationSelection" :game="game" :busy="busy || running" @act="storyTravel.act($event)" />
      <details><summary>随身法宝 · 出战、收回与精炼</summary>
        <TreasurePanel :game="game" :busy="busy || running" @act="storyTravel.act($event)" />
      </details>
    </div>
    <div v-else-if="tab === 'sect' && game.journey.branch !== 'none'" style="display: contents">
      <article class="map-card scene-map desktop-scene">
        <p v-if="recognition.letter" class="notice">听松宗传书 · {{ recognition.speaker }}<br />{{ recognition.letter }}</p>
        <MentorCourt v-else :game="game" :successor="recognition.successor" :speaker="recognition.speaker" :speech="recognition.speech" :salutation="recognition.salutation" />
        <RecognitionPanel v-if="showRoadFirst" :game="game" :busy="locked" @act="storyTravel.act($event)" />
        <SectDuties v-else-if="!recognition.letter" :game="game" :locked="locked" @act="storyTravel.act($event)" />
      </article>
      <SectDuties v-if="showRoadFirst" :game="game" :locked="locked" @act="storyTravel.act($event)" />
      <RecognitionPanel v-else :game="game" :busy="locked" @act="storyTravel.act($event)" @home="storyTravel.open" />
      <details class="scene-controls" aria-label="外门晋升" :open="game.realm < 2">
        <summary>{{ game.realm >= 2 ? '旧日师承与外门名册' : '外门晋升' }}</summary>
        <h3 class="controls-heading">{{ game.realm >= 2 ? '旧卷补录' : '外门授业' }}</h3>
        <p v-if="game.realm >= 2">旧籍仍收在藏阁。补录可取{{ game.journey.branch === 'jian' ? '听松剑经' : '长春诀' }}旧本和雾岭通行令。已习者参校至熟练，已熟练则退还研修灵石 12。</p>
        <p v-else>入门传{{ game.journey.branch === 'jian' ? '护身诀' : '辨草录' }}，晋升外门授{{ game.journey.branch === 'jian' ? '听松剑经' : '长春诀' }}。已有该主修则指点至熟练，已熟练者另领研修灵石 12。</p>
        <div
          v-if="game.journey.duties >= 3 && !game.journey.mentor"
          class="mentor-question"
        >
          <h3>{{ game.realm >= 2 ? '留给后辈的话' : '执事问：你为何修行？' }}</h3>
          <p v-if="game.realm >= 2">新弟子的字挤在页脚。「前辈当年上山，为的是什么？」旁边留着一行空白。</p>
          <p v-else>几次事务之后，执事终于放下手中的卷宗，认真等你的答案。</p>
          <button
            :disabled="locked || (game.realm >= 2 && materialStock(game,game.realm as MaterialTier) > 1e9 - 4)"
            @click="storyTravel.act({ type: 'mentor', answer: 'care' })"
          >
            为护住身边的人 · {{ game.realm >= 2 ? materialNames[game.realm] : "灵草" }} 4 株</button
          ><button
            :disabled="locked"
            @click="storyTravel.act({ type: 'mentor', answer: 'seek' })"
          >
            为亲眼看看山外 · {{game.study >= 4 ? "心得已满" : "心得 +1"}}
          </button>
        </div>
        <p class="muted">
          {{
            promotionError(game) || (game.realm >= 2 ? "名册上还缺你当年的落款。" : "执事认可了你的亲历与心得，可以晋升外门。")
          }}
        </p>
        <button
          :disabled="locked || !!promotionError(game)"
          @click="storyTravel.act({ type: 'promote' })"
        >
          {{ game.realm >= 2 ? "补录旧籍" : "晋升外门" }} · 贡献 −6 / 主修功法 / 雾岭资格
        </button>
      </details>
    </div>
    <div
      v-else-if="tab === 'skills'"
      class="world-content skills-panel"
      aria-label="功法操作区"
    >
      <LearningChoices :game="game" :busy="busy" @act="storyTravel.act($event)" />
      <TechniqueShelf :game="game" :locked="locked" @act="storyTravel.act($event)" />
      <SpiritSummary v-if="game.spirit.manual !== 'none' || game.spirit.jade !== 'none' || game.spirit.trauma" :game="game" :busy="busy" @act="emit('act',$event)" />
      <details class="skills-reference">
        <summary>查看装配与研修规则</summary>
        <p>主修与辅修各生效一本。宗门与探索也可授予功法；研修所需心得会保留。</p>
        <p>功法对吐纳的助益随境界而变。交锋时的攻守按当前境界折算，炼气组试剑榜另有擂规。</p>
      </details>
    </div>
    <div
      v-else
      class="world-content scene-controls"
      aria-label="修行安排操作区"
    >
      <h3 class="controls-heading">安排接下来的修行</h3>
      <p class="muted">
        加入安排不扣资源或月份；执行时逐次结算。离开此地、遇事、达到上限或材料不足时暂停，突破仍须亲自决定。
      </p>
      <div class="queue-form">
        <label
          >行动<select v-model="job">
            <option
              v-for="(label, action) in queueActions"
              :key="action"
              :value="action"
            >
              {{ label }}
            </option>
          </select></label
        ><label
          >次数<input
            v-model.number="repeat"
            type="number"
            min="1"
            max="12" /></label
        ><button
:disabled="!!enqueueError"
          @click="storyTravel.act({ type: 'enqueue', action: job, repeat })"
        >
          加入安排
        </button>
      </div>
      <div class="queue-quote" aria-label="本项安排说明">
        <p>{{ queueEffect }}</p>
        <p v-if="!enqueueError">每次 {{ job === 'refine' ? 6 : 1 }} 月；本项最多 {{ repeat * (job === 'refine' ? 6 : 1) }} 月，暂停会提前结束。{{ job === 'refine' ? '' : '不额外消耗灵石或灵草。' }}</p>
        <small v-if="selectedQueueError">当前不能执行：{{ selectedQueueError }}。可先列入安排，满足条件后再执行。</small>
        <small v-if="enqueueError">{{ enqueueError }}</small>
        <p>耗时会计入寿元；遇到需处理的事件、约期或寿尽会停止。</p>
      </div>
      <ol v-if="game.journey.queue.length">
        <li v-for="(q, i) in game.journey.queue" :key="i">
          {{ activityName(game.realm,q.action,queueActions[q.action]) }} · 剩余 {{ q.remaining }} 次，最多 {{ q.remaining * (q.action === 'refine' ? 6 : 1) }} 月
        </li>
      </ol>
      <p v-if="queueError" class="muted">{{ queueError }}</p>
      <div class="queue-controls"><button :disabled="locked || !!queueError" @click="emit('runQueue')">
        执行安排</button
      ><button
        :disabled="busy || !game.journey.queue.length"
        @click="storyTravel.act({ type: 'clearQueue' })"
      >
        清空安排
      </button></div>
    </div>
    </div>
  </section>
</template>

<style>
.atlas-map-navigation { display:flex; flex-wrap:wrap; gap:8px; }
.atlas-objective {
  padding: 7px 10px;
  margin: 8px 0 10px;
  border-left: 2px solid #c3a365;
  font-size: var(--scene-panel-text, 16px);
}
.atlas-objective small { font-size: var(--scene-panel-detail, 14px); }
.story-atlas-layout {
  display: grid;
  gap: 14px;
  align-items: start;
}
.route-preview {
  min-width: 0;
  padding: 12px 14px;
  background: #142e27;
  border: 1px solid #a38e64;
  border-radius: 8px;
  font-size: var(--scene-panel-text, 16px);
}
.route-select { display: grid; gap: 4px; margin-bottom: 12px; font-size: var(--scene-panel-detail, 14px); }
.route-select select {
  width: 100%;
  min-height: 38px;
  padding: 6px 8px;
  font: inherit;
  color: #f6e9c9;
  background: #203d32;
  border: 1px solid #a38e64;
}
.route-preview > .route-summary { margin: 4px 0 8px; }
.modal[data-panel="world"] .route-preview > button { white-space: normal; min-height: 44px; margin: 0; font-size: var(--scene-panel-text, 16px); }
.route-preview details { margin-top: 10px; }
.route-preview summary { cursor: pointer; }
.route-preview img {
  width: 100%;
  max-height: 180px;
  margin-top: 8px;
  object-fit: cover;
}
@media (min-width: 901px) {
  .modal[data-panel="world"]:has(.story-atlas-layout) > .panel-heading { height: auto; min-height: 0; padding: 4px 0; margin-bottom: 8px; }
  .modal[data-panel="world"]:has(.story-atlas-layout) > .panel-heading h2 { margin: 0; }
  .world-content:has(> .story-atlas-layout) {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 8px 18px;
    align-items: center;
  }
  .world-content:has(> .story-atlas-layout) > :is(nav, .atlas-objective) { padding-block: 0; margin: 0; }
  .story-atlas-layout {
    grid-column: 1 / -1;
    grid-template-columns: minmax(0, 1fr) clamp(260px, 26%, 340px);
  }
  .story-atlas-layout > .world-atlas { grid-area: 1 / 1; min-width: 0; }
  .story-atlas-layout > .route-preview { grid-area: 1 / 2; }
}
</style>



<style scoped>
.skills-panel { font-size: var(--scene-panel-text, 16px); }
.skills-reference { margin-block: 12px; }
.skills-reference > summary { cursor: pointer; }
.family-route { display:grid; grid-template-columns:auto 1fr; align-items:center; gap:0 10px; }
.family-route > nav { grid-column:1; margin:0; }
.family-route > .family-atlas { grid-column:2; }
.family-route > .family-atlas[open], .family-route > :not(nav,.family-atlas) { grid-column:1 / -1; }
@media(max-width:640px){.family-route { display:block; }}
.family-atlas summary { cursor:pointer; width:fit-content; padding:8px 12px; color:#dfcfa5; }
.family-atlas[open] { margin-bottom:10px; }
.queue-form { display:grid; grid-template-columns:minmax(160px,1fr) 90px auto; align-items:end; gap:12px; margin:16px 0; }
.queue-form > label { display:grid; grid-template-rows:auto 42px; gap:6px; margin:0; min-width:0; }
.queue-form select, .queue-form input { box-sizing:border-box; width:100%; height:42px; min-width:0; margin:0; padding:8px; border:1px solid #8e8062; border-radius:5px; color:#f1e4c6; background:#17262b; }
.queue-form > button { margin:0; min-height:42px; white-space:nowrap; }
.queue-controls { display:flex; flex-wrap:wrap; gap:10px; margin-top:12px; }
.queue-controls button { white-space:nowrap; margin:0; }
.queue-quote { margin:14px 0; padding:12px; border-left:2px solid #a48e5c; }
.queue-quote p { margin:6px 0; line-height:1.7; }
.queue-quote small { display:block; line-height:1.7; }
@media(max-width:600px) { .queue-form { grid-template-columns:minmax(0,1fr) 80px; } .queue-form > button { grid-column:1/-1; } }
</style>
