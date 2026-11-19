<script setup lang="ts">
import { techniqueHint } from "./techniques/catalog";

import { monthlyWorkIncome, monthlyGatherIncome, monthlyStudy } from "./preparation-rates";
import { cultivationGain, refineCost } from "./core";
import { cultivationQuote } from "./qi-cultivation/rules";
import { explorationClosure } from "./exploration/closure";
import ExplorationClosure from "./exploration/ExplorationClosure.vue";
import { inlandViewAvailable } from "./wayfaring/inland-view";
import { dutyIncome } from "./preparation-rates";
import AuctionDestination from "./auction/AuctionDestination.vue";
import SpiritSummary from "./spirit/SpiritSummary.vue";
import type { PreparationSelection } from "./workshop/preparation";
const preparationSelection = defineModel<PreparationSelection | null>("preparationSelection", {default: null});
import StoryTravelMap from "./wayfaring/StoryTravelMap.vue";
import { useStoryTravel } from "./wayfaring/useStoryTravel";
import LearningChoices from "./LearningChoices.vue";
import GrowthPreview from "./GrowthPreview.vue";
import RecognitionPanel from "./recognition/RecognitionPanel.vue";
import { identity, currentOffice, officeName } from "./recognition/rules";
import { recognitionView } from "./recognition/view";
import TreasurePanel from "./treasures/TreasurePanel.vue";
import WorkshopPanel from "./workshop/WorkshopPanel.vue";
import type { CombatFeedback } from "./foundation-journey/feedback";
import FoundationPanel from "./foundation-journey/FoundationPanel.vue";
import ItemArt from "./presentation/ItemArt.vue";
import { familyQuestGoal } from "./expedition/progression";
import { computed, ref, watch } from "vue";
import {
  places,
  trainingError,
  encounterDescription,
  techniques,
  explorationError,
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
import ChallengeCard from "./ChallengeCard.vue";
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
  initialTab?:
    "world" | "sect" | "skills" | "queue" | "gear" | "relationship" | "arena";
  embedded?: boolean;
}>();
const emit = defineEmits<{
  act: [intent: Intent];
  runQueue: [];
  travel: [intent: Intent];
  resumeStory: [];
  equipment: [];
}>();
const storyTravel=useStoryTravel(()=>props.game,()=>props.busy || props.running,intent=>emit("act",intent));
const {route:storyTravelRoute,arrived:storyTravelArrived}=storyTravel;
const atlasMode = defineModel<"story" | "explore">("atlasMode", {
  default: "story",
});
const orderedTechniques = computed(() => (Object.keys(techniques) as (keyof typeof techniques)[])
  .sort((a,b) => {
    const score=(id:keyof typeof techniques)=>props.game.journey[techniques[id].slot]===id?2:props.game.journey.known.includes(id)?1:0;
    return score(b)-score(a);
  }).map(id=>({id,t:techniques[id]})));
const explorationClosures = computed(() => ({valley:explorationClosure(props.game,"valley"),peak:explorationClosure(props.game,"peak"),sea:explorationClosure(props.game,"sea")}));
const familyGoal = computed(() => familyQuestGoal(props.game));
const recognition = computed(() => recognitionView(props.game));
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
const mentors = {
  dan: {
    name: "温蘅",
    hall: "丹堂",
    image: "/art/characters/wenheng.webp",
    quote: "学会救人，才算读懂丹方。",
    story:
      "曾为寻找救治师父的药方远行，如今留在山门教人辨草。她记得每一位病人的名字。",
    gift: "辨草录 → 长春诀",
  },
  jian: {
    name: "季衡",
    hall: "剑院",
    image: "/characters/jiheng.png",
    quote: "守得住身后的人，再谈剑锋。",
    story:
      "年轻时只求争胜，一次护送失利后，才明白剑锋的分量。如今亲自守每一班夜路。",
    gift: "护身诀 → 听松剑经",
  },
};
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
const mapImages = {
  valley: "/scenes/apothecary.jpg",
  peak: "/scenes/mist-path.jpg",
  sea: "/characters/luchi-relic.png",
};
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
      :reveal-receipt="tab === 'gear'"
      :text="receipt.notes[0] || receipt.next"
      :receipt="receipt"
    />
    <SocialPanel
      :combat-feedback="combatFeedback"
      v-if="tab === 'relationship' || tab === 'arena'"
      :key="tab"
      :game="game"
      :mode="tab"
      @equipment="emit('equipment')"
      :busy="busy"
      :running="running"
      @act="storyTravel.act($event)"
    />
    <div v-else-if="tab === 'world'" class="world-content">
      <FoundationPanel
        :combat-feedback="combatFeedback"
        v-if="inlandViewAvailable(game) && atlasMode !== 'story'"
        :game="game"
        :busy="busy || running"
        @act="storyTravel.act($event)"
        @equipment="emit('equipment')"
      />
      <nav v-if="!inlandViewAvailable(game) || atlasMode !== 'story'" aria-label="地图路线">
        <button
          :aria-pressed="atlasMode === 'story'"
          @click="atlasMode = 'story'"
        >
          成长行路</button
        ><button
          :aria-pressed="atlasMode === 'explore'"
          @click="atlasMode = 'explore'"
        >
          道友寻亲
        </button>
      </nav>
      <p class="atlas-objective">
        <template v-if="atlasMode === 'story'"
          >主线现场 · {{ inlandViewAvailable(game) ? sites[travelLocation(game)].name : landmarkLabel(current.title) }}<br /><small>{{
            inlandViewAvailable(game) ? foundationGoal(game) : current.goal
          }}</small></template
        >
        <template v-else
          >可选旧迹 · {{ places[selectedPlace].name }}<br /><small>{{
            familyGoal
          }}</small></template
        >
      </p>
      <TravelMap v-if="inlandViewAvailable(game) && atlasMode === 'story'" :game="game" :busy="locked" @act="storyTravel.act($event)" @close="emit('resumeStory')">
        <template #navigation>
          <nav class="atlas-map-navigation" aria-label="地图路线">
            <button aria-pressed="true">成长行路</button>
            <button :disabled="locked" aria-pressed="false" @click="atlasMode = 'explore'">道友寻亲</button>
          </nav>
        </template>
      </TravelMap>
      <WorldAtlas
        v-else
        :game="game"
        :selected="selectedPlace"
        :story="atlasMode === 'story'"
        :selected-story="selectedRoute"
        @select="selectedPlace = $event"
        @select-story="selectedRoute = $event"
      />
      <section
        v-if="atlasMode === 'story' && !inlandViewAvailable(game)"
        class="route-preview"
        aria-label="主线地标详情"
      >
        <img :src="route.image" :alt="route.title + '远景'" />
        <div>
          <span class="eyebrow">{{
            route.current ? "你在此处" : "地图上的远景"
          }}</span>
          <h3>{{ route.label || landmarkLabel(route.title) }}</h3>
          <AuctionDestination :game="game" :place="route.key" />
          <p>
            {{
              route.current
                ? presences[route.title]?.detail
                : "山河并不只在纸上。沿线索走到这里，才会听见当地人的故事。"
            }}
          </p>
          <p>
            {{
              route.condition === "不在对应地点"
                ? game.adventure.mist.stage !== "dormant"
                  ? "先回到现场，返回行营后选择药圃或废驿；已查明的证据会保留。"
                  : "先回到当前现场，再沿坊市、行营、山口的连接前往。"
                : route.condition
            }}
          </p>
          <button
            v-if="route.current"
            :disabled="locked"
            @click="emit('resumeStory')"
          >
            收起地图，回到此处
          </button>
          <button
            v-else-if="route.intent"
            :disabled="locked"
            @click="emit('travel', route.intent)"
          >
            沿路前往 · {{ route.label || landmarkLabel(route.title) }}
          </button>
          <button v-else :disabled="locked" @click="emit('resumeStory')">
            回到现场，继续追寻线索
          </button>
        </div>
      </section>
      <template v-if="atlasMode === 'explore'">
        <p class="muted">
          可选寻亲：替陆迟寻找父亲，送一封家书。回春谷 → 筑基后的雾岭 →
          雾海孤灯。每次探索用时一月；先处理待决事件，伤势不超过 2。
        </p>
        <article
          v-for="(place, id) in places"
          v-show="selectedPlace === id"
          :key="id"
          class="map-card scene-map desktop-scene"
          :class="{ finished: game.journey.maps[id] === 3 }"
        >
          <SceneBackdrop
            :image="mapImages[id]"
            :title="place.name"
            eyebrow="山河见闻"
            :speaker="explorationClosures[id]?.speaker"
            :quote="explorationClosures[id]?.quote"
            :body="
              explorationClosures[id]?.body || (id === 'valley' && game.journey.maps.valley === 1
                ? '崖边有人呼救，雨水正冲淡另一侧的足迹。你先做什么？'
                : id !== 'valley' &&
                    game.journey.maps[id] === 1 &&
                    game.journey.encounters[id]
                  ? encounterDescription(
                      game,
                      game.journey.encounters[id]!.kind,
                    )
                  : place.goal)
            "
            compact
            ><SceneResponse
              text=""
              :receipt="receipt?.scene?.place === id ? receipt : null"
          /></SceneBackdrop>
          <section
            class="scene-controls"
            :aria-label="place.name + '探索操作区'"
          >
            <div class="panel-heading">
              <h3 class="controls-heading">探索与应对</h3>
              <span
                >{{ game.journey.maps[id] }} / 3 ·
                {{ place.realm ? "筑基" : "炼气" }}</span
              >
            </div>
            <ExplorationClosure v-if="explorationClosures[id]" :closure="explorationClosures[id]!" />
            <small v-else>{{ place.reward }}</small>
            <p v-if="!explorationClosures[id] && explorationError(game, id)" class="muted">
              {{ explorationError(game, id) }}
            </p>
            <ChallengeCard
              v-if="id !== 'valley' && game.journey.maps[id] === 1"
              :game="game"
              :place="id"
              :locked="locked"
              @act="storyTravel.act($event)"
            />
            <template
              v-else-if="id === 'valley' && game.journey.maps.valley === 1"
            >
              <button
                :disabled="
                  locked || !!explorationError(game, id) || game.herbs < 2
                "
                @click="
                  storyTravel.act({
                    type: 'explore',
                    place: id,
                    approach: 'rescue',
                  })
                "
              >
                先救人 · 灵草 −2 / 陆迟信任 +1
              </button>
              <button
                :disabled="locked || !!explorationError(game, id)"
                @click="
                  storyTravel.act({ type: 'explore', place: id, approach: 'trace' })
                "
              >
                先追查笔记 · 灵石 +8 / 错过见闻
              </button>
            </template>
            <button
              v-else-if="!explorationClosures[id]"
              :disabled="locked || !!explorationError(game, id)"
              @click="storyTravel.act({ type: 'explore', place: id })"
            >
              {{ game.journey.maps[id] === 0 ? "动身探访" : "继续追寻" }} · 一月
            </button>
          </section>
        </article>
      </template>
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
      class="world-content scene-controls"
      aria-label="灵器操作区"
    >
      <details><summary>随身法宝 · 出战、收回与精炼</summary>
        <TreasurePanel :game="game" :busy="busy || running" @act="storyTravel.act($event)" />
      </details>
      <WorkshopPanel v-model:selection="preparationSelection" :game="game" :busy="busy || running" @act="storyTravel.act($event)" />
    </div>
    <div v-else-if="tab === 'sect' && game.journey.branch !== 'none'" style="display: contents">
      <RecognitionPanel :game="game" :busy="locked" @act="storyTravel.act($event)" />
      <p class="muted">
        丹堂与剑院同属听松宗。师门传授与护路职责相伴，功法仍可兼修。
      </p>
      <article
        v-for="(mentor, branch) in mentors"
        :key="branch"
        v-show="
          game.journey.branch === branch
        "
        class="map-card scene-map desktop-scene"
      >
        <SceneBackdrop
          :image="
            branch === 'dan'
              ? '/scenes/apothecary.jpg'
              : '/scenes/sect-arena.png'
          "
          :title="mentor.hall"
          eyebrow="听松门 · 师承"
          :body="mentor.story"
          :portrait="mentor.image"
          :speaker="game.journey.branch === branch ? recognition.speaker : mentor.name"
          :quote="game.journey.branch === branch ? recognition.speech : mentor.quote"
          :live-speech="game.journey.branch === branch"
          compact
        />
        <div class="scene-controls" :aria-label="mentor.hall + '拜师操作区'">
          <h3 class="controls-heading">师门机缘</h3>
          <small>师承功法：{{ mentor.gift }}</small>

        </div>
      </article>
      <section
        class="scene-controls"
        aria-label="宗门事务操作区"
      >
        <h3 class="controls-heading">宗门事务与晋升</h3>
        <p>
          身份：{{ identity(game) }} · {{ officeName(game) }} · 贡献
          {{ game.journey.contribution }} · 亲历事务
          {{ game.journey.duties }} 次
        </p>
        <details :open="!currentOffice(game)"><summary>寻常师门事务</summary>
        <div class="world-actions duty-actions">
          <article><button
            :disabled="locked || !!cultivationQuote(game, 'cultivation:herbs').error"
            @click="storyTravel.act({ type: 'duty', duty: 'herbs' })"
          >
            送药济人
          </button>
          <p>赴诊一月 / 灵草 −2；辨药施治后灵石 +{{ dutyIncome(game, "herbs") }} / {{ game.foundation >= 24 ? "根基已达本项上限" : "根基 +1" }} / 贡献 +2</p>
          <small>{{ cultivationQuote(game, "cultivation:herbs").error }}</small></article>
          <article><button
            :disabled="locked || !!cultivationQuote(game, 'cultivation:watch').error"
            @click="storyTravel.act({ type: 'duty', duty: 'watch' })"
          >
            守护夜路
          </button>
          <p>赴路一月；护送全队后灵石 +{{ dutyIncome(game, "watch") }} / 贡献 +2</p>
          <small>{{ cultivationQuote(game, "cultivation:watch").error }}</small></article>
          <article><button
            :disabled="locked || !!cultivationQuote(game, 'cultivation:copy').error"
            @click="storyTravel.act({ type: 'duty', duty: 'copy' })"
          >
            整理旧卷
          </button>
          <p>入阁一月 / 灵石先付3；校勘验收后收{{ dutyIncome(game, "copy") }} / {{ game.study >= 4 ? "心得已满" : "心得 +1" }} / 贡献 +2</p>
          <small>{{ cultivationQuote(game, "cultivation:copy").error }}</small></article>
        </div>
        <p class="muted">途中需亲自处置状况；报酬在交差后结算。判断失误可能影响进度或造成伤势。</p>
        </details>
        <div
          v-if="game.journey.duties >= 3 && !game.journey.mentor"
          class="mentor-question"
        >
          <h3>执事问：你为何修行？</h3>
          <p>几次事务之后，执事终于放下手中的卷宗，认真等你的答案。</p>
          <button
            :disabled="locked"
            @click="storyTravel.act({ type: 'mentor', answer: 'care' })"
          >
            为护住身边的人</button
          ><button
            :disabled="locked"
            @click="storyTravel.act({ type: 'mentor', answer: 'seek' })"
          >
            为亲眼看看山外
          </button>
        </div>
        <p class="muted">
          {{
            promotionError(game) || "执事认可了你的亲历与心得，可以晋升外门。"
          }}
        </p>
        <button
          :disabled="locked || !!promotionError(game)"
          @click="storyTravel.act({ type: 'promote' })"
        >
          晋升外门 · 贡献 −6 / 主修功法 / 雾岭资格
        </button>
      </section>
    </div>
    <div
      v-else-if="tab === 'skills'"
      class="world-content scene-controls"
      aria-label="功法操作区"
    >
      <h3 class="controls-heading">功法研习与装配</h3>
      <SpiritSummary v-if="game.spirit.manual !== 'none' || game.spirit.jade !== 'none' || game.spirit.trauma" :game="game" :busy="busy" @act="emit('act',$event)" />
      <LearningChoices :game="game" :busy="busy" @act="storyTravel.act($event)" />
      <p>
        主修：{{
          game.journey.main ? techniques[game.journey.main].name : "未装配"
        }}
        · 辅修：{{
          game.journey.support
            ? techniques[game.journey.support].name
            : "未装配"
        }}
      </p>
      <p class="muted">
        每类同时生效一本。宗门与探索可授予功法；坊市也出售全部六本，需心得
        2，每本灵石 20。修为加成只在炼气阶段生效。下列攻守按当前交锋单位显示，炼气组试剑榜另有擂规。装配前可展开查看变化。
      </p>
      <article v-for="{t, id} in orderedTechniques" :key="id" class="technique-card">
        <div>
          <h3>
            <ItemArt :id="id" />
            {{ t.name }}
            <small>{{ t.slot === "main" ? "主修" : "辅修" }}</small>
          </h3>
          <p>{{ techniqueHint(game, id) }}</p>
          <p v-if="game.journey[t.slot] !== id">{{ game.journey.known.includes(id) ? '已习得，尚未装配' : '尚未习得；求教后须装配才生效' }}</p>
          <GrowthPreview :game="game" :request="{ kind: 'technique', id }" compact />
          <GrowthPreview v-if="game.journey.known.includes(id) && game.growth.training[id] < (game.realm ? 2 : 1)" :game="game" :request="{ kind: 'training', id }" compact />
          <p v-if="game.journey.known.includes(id)">
            研修层级：{{
              ["入门", "熟练", "通达"][game.growth.training[id]]
            }}。{{ t.slot === 'main' ? '研修可增强攻势。' : id === 'herb' ? '研修可增强护体与采药所得。' : '研修可增强护体。' }}
          </p>
          <button
            v-if="game.journey.known.includes(id)"
            :disabled="locked || !!trainingError(game, id)"
            @click="storyTravel.act({ type: 'trainTechnique', technique: id })"
          >
            研修{{ t.name }} · 灵石 12 / 灵草 2
          </button>
          <small v-if="game.journey.known.includes(id)">{{
            trainingError(game, id) ||
            "需心得 2；筑基后可研修至通达。"
          }}</small>
        </div>
        <button
          v-if="game.journey.known.includes(id)"
          :disabled="locked || game.journey[t.slot] === id"
          @click="storyTravel.act({ type: 'equip', technique: id })"
        >
          {{ game.journey[t.slot] === id ? "已装配" : "装配" }}{{ t.name }}
        </button>
        <button
          v-else
          :disabled="locked || game.study < 2 || game.stones < 20"
          @click="storyTravel.act({ type: 'learn', technique: id })"
        >
          坊市求教 · 20 灵石
        </button>
        <small v-if="!game.journey.known.includes(id)">{{ locked ? '先结束当前行程或交锋，再来求教。' : game.study < 2 ? '需心得 2，可先研读。' : game.stones < 20 ? '需灵石 20。' : '求教需心得 2；学会后可自行装配。' }}</small>
      </article>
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
          {{ queueActions[q.action] }} · 剩余 {{ q.remaining }} 次，最多 {{ q.remaining * (q.action === 'refine' ? 6 : 1) }} 月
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
  padding: 10px 14px;
  border-left: 2px solid #c3a365;
}
.route-preview {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 20px;
  align-items: center;
}
.route-preview > img {
  width: 100%;
  max-height: 320px;
  object-fit: cover;
  border-radius: 8px;
}
@media (max-width: 650px) {
  .route-preview {
    grid-template-columns: 1fr;
  }
  .route-preview > img {
    max-height: 180px;
  }
}
</style>

<style scoped>
.duty-actions { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:12px; }
.duty-actions article { min-width:0; padding:12px; border:1px solid #a48e5c66; border-radius:6px; }
.duty-actions button { width:100%; }
.duty-actions p { line-height:1.6; margin:8px 0; }
.duty-actions small { display:block; }
</style>

<style scoped>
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
