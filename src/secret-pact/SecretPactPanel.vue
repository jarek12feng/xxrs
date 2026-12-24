<script setup lang="ts">
import RivalFrames from "../scene2d/combat/RivalFrames.vue";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { actorAppearance, heroArt, type Pose } from "../presentation/art";
import { opponentFlip } from "../scene2d/combat/facing";
import WalkingActor from "../scene2d/WalkingActor.vue";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import { pactCompany } from "./pact-company";
import { pactSparAtInn, pactSparUnlocked } from "./sparring";
import PracticeSign from "./PracticeSign.vue";
import HeChongSparActor from "./HeChongSparActor.vue";
import type { TravelDestination } from "../wayfaring/routes";
import { isFlowArt, isFlowMove } from "./flow-arts";
import { flowCue, pactDestinationError } from "./revision";
import PaintedSceneTargets from "../scene2d/PaintedSceneTargets.vue";
import FieldWritingTable from "../scene2d/FieldWritingTable.vue";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { useBattleSettlement } from "../scene2d/combat/battle-settlement";
import type { State, Intent } from "../core";
import { destinations } from "../foundation-journey/content";
import { buyMaterialError, materialPrice } from "../economy/realm";
import { pactPackingCount } from "./values";
import { entranceCurrent } from "./entrance-current";
import type { PactAction } from "./rules";
import { pactView } from "./view";
import type { SecretPact } from "./state";
import { journeyActionError } from "../foundation-journey/progression";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; finishing: [active: boolean]; travel: [destination: TravelDestination] }>();
const view = computed(() => pactView(props.game));
// `last` is shared with roadside stories. Only show receipts produced while
// this scene is open; the persisted stage supplies the reload-safe guidance.
const receipt = ref("");
watch(() => props.game.secretPact.last, value => { receipt.value = value; });
const current = computed(() => entranceCurrent(props.game.secretPact));
const fightError = computed(() =>
  journeyActionError(props.game, { kind: "battle", battle: "pactRival" }),
);
const selected = ref("");
const active = computed({
  get: () => props.game.secretPact.hazard ? "terms" : selected.value,
  set: (value: string) => { selected.value = value; },
});
const packingCount = computed(() => pactPackingCount(props.game));
watch(
  () =>
    `${props.game.secretPact.stage}:${props.game.secretPact.trial}:${!!props.game.secretPact.hazard}`,
  () => {
    active.value = props.game.secretPact.hazard ? "terms" : "";
  },
);
const inside = computed(() => props.game.secretPact.site === "zhaoxuan");
const atInn = computed(() => props.game.secretPact.site === "brokenStele");
const friendly = computed(() => pactSparAtInn(props.game.secretPact));
const showSparRoute = computed(() => !atInn.value && !props.game.secretPact.hazard &&
  pactSparUnlocked(props.game.secretPact) && !props.game.secretPact.sparred);
const roadDestination = computed<TravelDestination>(() => {
  if (atInn.value) return "inn";
  if (!inside.value) return "pact";
  return props.game.secretPact.trial === "complete" ? "home" : "frontier";
});
const activityTitle = computed(() => {
  if (!props.game.secretPact.hazard) return;
  if (atInn.value) return friendly.value ? "贺崇 · 拆三招" : "断碑驿比剑";
  return current.value ? "照玄阵门" : "循归绳出府";
});
let flowAction: PactAction | undefined;
function act(action: PactAction) {
  flowAction = action;
  emit("act", {type:"secretPact", action});
}
const exchange = useActorPlayback<{pose: Pose; pushed: boolean; counter: boolean; move: PactAction}>();
const finishing = computed(() => !props.game.secretPact.hazard && !!exchange.frame.value);
const { holding: holdingSettlement } = useBattleSettlement("story");
const canSelect = computed(() => !props.game.secretPact.hazard && !finishing.value && !holdingSettlement.value);
const closingTrial = ref<SecretPact["trial"]>();
const shownTrial = computed(() =>
  (finishing.value || holdingSettlement.value) && closingTrial.value || props.game.secretPact.trial,
);
watch(finishing, active => emit("finishing", active));
onBeforeUnmount(() => emit("finishing", false));
const flowResult = ref("");
const sparStance = computed(() => {
  const pact = props.game.secretPact;
  if (pact.hazard) return "ready";
  if (pact.sparred) return "finished";
  if (flowResult.value) return "rest";
  return active.value === "terms" ? "ready" : "practice";
});
const yardAtRest = computed(() => friendly.value && sparStance.value === "rest");
const fieldText = computed(() => yardAtRest.value ? "贺崇收剑站在砖线外，给你让出半步。" : view.value.next);
const goal = computed(() => current.value?.text ?? fieldText.value.split("。")[0] + "。");
watch(() => props.game.secretPact, (now, before) => {
  const action = flowAction;
  flowAction = undefined;
  exchange.stop();
  closingTrial.value = undefined;
  flowResult.value = "";
  if (!before.hazard || now.site !== before.site) return;
  if (!now.hazard) {
    flowResult.value = now.last;
    closingTrial.value = before.trial;
  }
  if (now.hazard && now.hazard.turn !== before.hazard.turn + 1) return;
  if (!action || !isFlowMove(action)) return;
  const pushed = now.settled || (now.sparred && !before.sparred) ||
    now.trial !== before.trial || !!now.hazard && now.hazard.progress > before.hazard.progress;
  const pose = pushed ? (action === "breakFlow" ? "attack" : "guard") : "hurt";
  const counter = !pushed && pactSparAtInn(before) && before.hazard.progress === 2;
  exchange.play([{value:{pose,pushed,counter,move:action},durationMs:450}]);
});
const currentCue = computed(() => flowCue(props.game));
const flowMove = computed(() => {
  const cue = currentCue.value;
  return exchange.frame.value?.move ?? (cue ? cue.expected : undefined);
});
const hero = computed(() => actorAppearance(heroArt(props.game),
  exchange.frame.value?.pose ?? (props.game.secretPact.hazard ? "guard" : "idle"), 1));
const opponent = computed(() => props.game.secretPact.manual ? "/art/review-fixes/duty-envoy.webp" : "/art/secret-pact/he-chong-combat.webp");
const company = computed(() => pactCompany(props.game.secretPact));
const outerGate = computed(() => inside.value && !["division", "escape", "stabilize"].includes(shownTrial.value) && props.game.secretPact.stage !== "betrayed");
const division = computed(() => inside.value && props.game.secretPact.trial === "division" && props.game.secretPact.stage === "inside");
const stoneTable = computed(() => division.value || (inside.value && props.game.secretPact.stage === "betrayed"));
const onCompany = computed(() => company.value.some(person => person.id === active.value));
const fieldElement = ref<HTMLElement>();
const walkReady = ref(false);
const startingFoot = () => stoneTable.value ? {x:35,y:91} : {x:16,y:88};
const approach = useSceneApproach({animated:() => walkReady.value && props.game.social.gender === "male", initial:startingFoot()});
const {position, moving, frame, facing} = approach;
const termsLabel = computed(() => {
  const pact = props.game.secretPact;
  if (atInn.value) return friendly.value ? "贺崇" : "院中旧约";
  if (!inside.value) return company.value.length ? "石门拓图" : "照玄来信";
  if (pact.trial === "complete") return "石阶上的旧约";
  return pact.stage === "promised" ? "石门拓图" : "封简石台";
});
const writtenTerms = computed(() => !atInn.value && !stoneTable.value && !props.game.secretPact.hazard);
const jadeTable = computed(() => ({ id:"terms", label:termsLabel.value, x:50, y:68, width:24, height:10 }));
const chamberExit = { id:"leave", label:"府门与归路", x:53, y:44, width:16, height:14 };
const hotspots = computed(() => [
  ...company.value,
  { id: "terms", label: termsLabel.value, x: friendly.value ? 36 : stoneTable.value ? 50 : 49, y: friendly.value ? 79 : writtenTerms.value ? 86 : 63,
    kind: friendly.value ? "person" as const : undefined, actorControl: friendly.value || stoneTable.value, labelOnly: company.value.length > 0 },
  ...(!friendly.value && (!inside.value || props.game.secretPact.stage === "promised")
    ? [{ id: "preparation", label: atInn.value ? "应战药包" : "阵图与退路",
      labelOnly: company.value.length > 0, x: company.value.length ? 17 : 25, y: 70 }]
    : []),
  { id: "leave", actorControl:stoneTable.value, label: atInn.value ? "驿道与归路" : "府门与归路", labelOnly: friendly.value || company.value.length > 0,
    x: company.value.length ? 88 : 78, y: 62 },
]);
const actionObject = (action: string) =>
  action === "leave"
    ? "leave"
    : ["enterAnchor", "enterLight"].includes(action) || (atInn.value && action === "preparePursuit")
      ? "preparation"
      : "terms";
const discussion = computed(() => {
  if (active.value === "ye-zhao" && props.game.secretPact.stage === "promised") return "preparation";
  return onCompany.value ? "terms" : active.value;
});
const showZhaoxuanRoute = computed(() => props.game.secretPact.trial !== "complete" && (
  (!inside.value && active.value === "leave") ||
  (active.value === "terms" && !inside.value && !atInn.value && props.game.secretPact.stage === "promised")
));
const zhaoxuanRouteError = computed(() => pactDestinationError(props.game, "zhaoxuan"));
function selectObject(id: string) {
  if (props.game.secretPact.hazard || props.busy) return;
  if (!company.value.length) { active.value = id; return; }
  const point = hotspots.value.find(spot => spot.id === id);
  if (!point) return;
  active.value = "";
  const open = async () => {
    active.value = id;
    await nextTick();
    if (active.value === id && window.matchMedia?.("(max-width: 700px)").matches)
      fieldElement.value?.querySelector(".npc-speech, .narrative-inspector")?.scrollIntoView?.({block:"center"});
  };
  const speaking = "kind" in point && point.kind === "person";
  if (speaking) void open();
  const atStoneTable = id === "terms" && stoneTable.value;
  const besideSpeaker = stoneTable.value && speaking ? (point.x < 50 ? 1 : -1) : (point.x < 50 ? -1 : 1);
  const step = atStoneTable ? {x:35,y:93} : {x:Math.max(9, Math.min(91, point.x + besideSpeaker * 17)), y:89};
  approach.walkTo(step, speaking ? undefined : open, atStoneTable ? jadeTable.value.x : point.x);
}
function closeObject() { approach.cancel(); active.value = ""; }
watch(() => props.game.secretPact.site, () => approach.reset(startingFoot()));
watch(() => props.game.secretPact.stage, () => approach.cancel());
const shownActions = computed(() => view.value.actions.filter(option =>
  actionObject(option.action) === discussion.value ||
  (discussion.value === "terms" && (division.value || props.game.secretPact.stage === "betrayed") && option.action === "leave")
));
</script>
<template>
  <section v-if="view.visible" ref="fieldElement" class="secret-pact" aria-label="照玄之约">
    <NarrativeStage
      compact-inspector
      :image="
        game.secretPact.site === 'brokenStele'
          ? '/art/world-story/foundation/broken-stele-inn.webp'
          : inside
            ? (outerGate ? '/art/secret-pact/zhaoxuan-outer-gate-v1.webp' : '/art/secret-pact/zhaoxuan-chamber.webp')
            : '/art/foundation-journey/' +
              destinations[game.foundationJourney.location].image +
              '.webp'
      "
      :class="{'pact-company': company.length > 0, 'pact-conversation': onCompany, crossing: current, 'yard-hit': exchange.frame.value?.pushed, 'yard-counter': exchange.frame.value?.counter}"
      :activity-title="activityTitle"
      :title="
        game.secretPact.site === 'brokenStele'
          ? friendly ? '断碑驿 · 贺崇' : '断碑驿对质'
          : inside
            ? '照玄遗府'
            : '同行与交接'
      "
      :goal="goal"
      :body="fieldText"
      :stage-key="
        game.secretPact.site + game.secretPact.trial + game.secretPact.stage
      "
      :hotspots="canSelect ? hotspots : []"
      :active="active"
      :battle="!!game.secretPact.hazard"
      @select="selectObject"
      @close="closeObject"
    >
      <template v-if="$slots['heading-actions']" #heading-actions>
        <slot name="heading-actions" />
      </template>
      <template v-if="writtenTerms" #prop-terms>
        <FieldWritingTable :image="termsLabel === '石门拓图' ? '/art/items/route-map.webp' : '/art/items/family-letter.webp'" />
      </template>
      <template #world="{ choose }">
        <PaintedSceneTargets v-if="stoneTable && canSelect" :points="[jadeTable, chamberExit]" :aspect="3/2" :active="active" @select="choose" />
        <template v-if="atInn">
          <img class="yard-actor yard-hero" :src="hero.src" alt="主角" :style="{transform: hero.flipX ? 'scaleX(-1)' : undefined}" />
          <button v-if="friendly && canSelect" type="button" class="yard-actor yard-opponent spar-control"
            data-hotspot="terms" aria-label="贺崇" :aria-pressed="active === 'terms'" :disabled="busy" @click="choose('terms')">
            <HeChongSparActor :stance="sparStance"/>
            <span class="spar-name">贺崇</span>
          </button>
          <div v-else-if="friendly || !game.secretPact.settled || exchange.frame.value" class="yard-actor yard-opponent duelist">
            <HeChongSparActor v-if="friendly" :stance="sparStance" />
            <img v-else :src="opponent" :alt="game.secretPact.manual ? '护路修士' : '贺崇'" :style="{transform: 'scaleX(' + opponentFlip(opponent) + ')'}" />
            <RivalFrames :name="!friendly && game.secretPact.manual ? '护路修士' : '贺崇'" :phase="exchange.frame.value ? 'brief' : undefined" />
          </div>
          <PracticeSign v-if="!exchange.frame.value && currentCue && 'art' in currentCue" :art="currentCue.art" />
        </template>
        <WalkingActor v-else class="pact-traveler" :character="heroArt(game)" :label="game.name" :position="position" :moving="moving" :frame="frame" :facing="facing" :pose="exchange.frame.value?.pose" @ready="walkReady=$event" />
        <div v-if="inside && flowMove" class="gate-flow" :data-move="flowMove" :data-exchange="exchange.frame.value ? exchange.frame.value.pushed ? 'through' : 'hurt' : undefined" :class="{tethered:game.secretPact.preparation === 'anchor'}" aria-hidden="true">
          <i class="line"></i><i class="trail"></i><i class="pin"></i>
        </div>
      </template>
      <template #notes><p v-if="receipt">{{ receipt }}</p></template>
      <template #status
        ><span>{{
          game.secretPact.manual ? "照玄护脉法已得" : view.relationship
        }}</span>
        <small v-if="flowResult && !active" class="scene-recent" role="status">{{ flowResult }}</small></template
      >
      <p v-if="friendly && discussion === 'terms' && !game.secretPact.hazard">{{ fieldText }}</p>
      <template v-if="discussion === 'terms' && game.secretPact.hazard">
        <p v-if="view.next">{{ view.next }}</p>
        <p v-if="receipt && (!current || game.secretPact.hazard.turn)" role="status">{{ receipt }}</p>
      </template>
      <button
        v-if="showZhaoxuanRoute"
        :disabled="busy || !!zhaoxuanRouteError"
        @click="emit('travel', 'pact')"
      >
        查看赴照玄路程<small v-if="zhaoxuanRouteError">{{ zhaoxuanRouteError }}</small>
      </button>
      <button
        v-if="showSparRoute && (discussion === 'terms' || active === 'leave')"
        :disabled="busy || !!pactDestinationError(game, 'brokenStele')"
        @click="emit('travel', 'stele')"
      >
        看去断碑驿找贺崇的路程
      </button>
      <template v-if="active === 'leave'">
        <button
          v-if="!atInn && game.secretPact.pursuit === 'notified'"
          :disabled="busy || !!pactDestinationError(game, 'brokenStele')"
          @click="emit('travel', 'stele')"
        >
          查看断碑驿路程<small>{{
            pactDestinationError(game, "brokenStele")
          }}</small>
        </button>
        <button
          v-if="!game.secretPact.hazard && game.secretPact.trial !== 'division'"
          :disabled="busy"
          @click="emit('travel', roadDestination)"
        >
          展开行旅地图 · 选择去向
        </button>
      </template>
      <div class="pact-actions" :class="{ 'pact-division-actions': division && discussion === 'terms' && !packingCount }">
        <template v-if="packingCount && discussion === 'terms'">
          <p>囊中放不下这笔灵石。叶照守着玉简，等你腾出位置再分。</p>
          <button v-if="!buyMaterialError(game, 1, packingCount)" :disabled="busy"
            @click="emit('act', { type: 'buyMaterials', tier: 1, count: packingCount })">
            向贺崇买灵蕴草<small>灵石 −{{ packingCount * materialPrice(1) }}，灵蕴草 +{{ packingCount }}；就地结账。</small>
          </button>
          <button :disabled="busy" @click="emit('travel', 'frontier')">
            回古道整顿行囊<small>往返按路程耗月；回来仍可分宝，无须重过阵门。</small>
          </button>
        </template>
        <button
          v-for="option in shownActions"
          :key="option.action"
          :class="{ 'pact-art': isFlowArt(option.action) }"
          :disabled="busy || !option.available"
          @click="act(option.action)"
        >
          {{ option.label }}<small>{{ option.detail }}</small
          ><small v-if="option.error">{{ option.action === 'yield' && packingCount ? '须先腾出灵石的位置，再收补偿。' : option.error }}</small>
        </button>
        <button
          v-if="view.fight && discussion === 'terms'"
          :disabled="busy || !!fightError"
          @click="
            emit('act', {
              type: 'foundationJourney',
              action: { kind: 'battle', battle: 'pactRival' },
            })
          "
        >
          {{
            game.secretPact.stage === "betrayed"
              ? "与贺崇争夺玉简"
              : "追索玉简"
          }}<small
            >一月，不耗灵石；败退伤势
            +2，主动撤退不增伤。既有主材与其他传承保留。</small
          ><small>{{ fightError }}</small>
        </button>
      </div>
      <template v-if="discussion === 'terms' && !game.secretPact.hazard">
        <div v-if="division" class="inscription">
          <small>玉简底款</small>
          <strong>一人受诀，简随脉解。</strong>
          <p>筑基交锋中，{{ view.manualEffect }}</p>
        </div>
        <p v-else-if="!friendly && !onCompany && fieldText">{{ fieldText }}</p>
        <details v-if="division && receipt" class="division-receipt">
          <summary>回想方才开门的经过</summary><p>{{ receipt }}</p>
        </details>
        <p v-else-if="receipt" role="status">{{ receipt }}</p>
        <p v-if="game.secretPact.manual">
          <img
            class="jade"
            src="/art/secret-pact/zhaoxuan-jade-slip.webp"
            alt="照玄玉简"
            loading="lazy"
          />
          已得照玄护脉法：筑基交锋中，{{ view.manualEffect }}
        </p>
      </template>
      <p v-if="atInn && active === 'preparation'">{{ game.secretPact.settled ? '旧约已了，院中不再比剑。' : game.secretPact.pursuitPrepared ? '应战药包已备，失招时少受10点冲击。' : '院中比剑，可先花两株灵草备药，失招承伤由45降到35。' }}</p>
      <template
        v-else-if="discussion === 'preparation' || (discussion === 'terms' && view.fight)"
      >
        <details class="pact-readiness">
          <summary>查看对手与退路</summary>
          <p>
            贺崇 · 筑基中期：气势 {{ view.rival.hp }}，攻势
            {{ view.rival.attack }}。你：气势 {{ view.power.hp }}，攻势
            {{ view.power.damage }}，护持 {{ view.power.armor }}。
          </p>
          <p>
            入府不等于得宝。胜负还看功法与临阵应对；败退伤势
            +2，已用月份与补给不退。
          </p>
          <ul>
            <li v-for="hint in view.preparation" :key="hint">{{ hint }}</li>
          </ul>
        </details>
      </template>
      <p v-if="active === 'leave'">{{ fieldText }}</p>
    </NarrativeStage>
  </section>
</template>
<style scoped>
.yard-actor { position:absolute; bottom:21%; height:39%; width:18%; object-fit:contain; object-position:bottom; filter:drop-shadow(0 5px 3px #30271e66); }
.yard-hero { left:7%; }
.yard-opponent > img {width:100%;height:100%;object-fit:contain;object-position:bottom;}
.yard-opponent { left:27%; transition:translate 150ms ease-out; }
.spar-control { padding:0; margin:0; border:0; border-radius:0; background:transparent; box-shadow:none; pointer-events:auto; cursor:pointer; }
.spar-control .spar-partner { display:block; height:100%; width:100%; }
.spar-control:is(:hover,:focus-visible) { background:transparent; filter:drop-shadow(0 0 3px #efda96); }
.spar-name { visibility:hidden; position:absolute; left:50%; bottom:0; transform:translateX(-50%); padding:2px 7px; color:#fff0c7; background:#112921ed; pointer-events:none; }
.spar-control:is(:hover,:focus-visible) .spar-name { visibility:visible; }
.yard-hit .yard-opponent { translate:10% 0; }
.yard-counter .yard-opponent { translate:-14% 0; }
@media (prefers-reduced-motion:reduce) { .yard-opponent { transition:none; } }

.inscription {padding:9px 14px;border-left:3px solid #9eaa83;background:#2e4438;color:#ede7d3;}
.inscription small {color:#c0c7aa;}
.inscription strong {font-family:serif;letter-spacing:.11em;}
.inscription p {margin:3px 0;font-size:.88em;}
.pact-company :deep(.narrative-world) { container-type:inline-size; }
.pact-company :deep(.scene-actor) { width:clamp(56px,14cqw,145px); height:clamp(106px,31cqw,245px); grid-template-rows:minmax(0,1fr); }
.pact-company :deep(.scene-actor .hotspot-actor) { width:100%; max-height:100%; }
.pact-company .pact-traveler { width:clamp(63px,17cqw,160px); height:clamp(117px,33cqw,250px); }
.pact-traveler {z-index:1;width:175px;height:270px;}
.secret-pact :deep(.hotspot-actor[alt="叶照"]) {transform:scaleX(-1);}
.pact-conversation :deep(.inspector-status) {display:none;}
.pact-conversation :deep(.inspector-actions) {display:flex;flex-direction:column;}
.pact-conversation :is(.pact-readiness,.division-receipt) {order:2;}
.pact-readiness summary {cursor:pointer;padding:7px 0;color:inherit;}
.jade {
  width: 48px;
  height: 48px;
  object-fit: contain;
  vertical-align: middle;
}
@media (max-width:900px) { .pact-traveler { width:140px; height:200px; } }
@media (min-width:901px) {
  .secret-pact .narrative-stage.compact-inspector.inspecting:not(.in-combat):has(.pact-division-actions) :deep(.narrative-inspector:not(.conversation-dock)) {
    max-height: 62dvh;
  }
  .pact-actions.pact-division-actions {
    display:grid;
    grid-template-columns:repeat(2,minmax(0,1fr));
  }
  .pact-division-actions button { padding:7px 9px; }
  .pact-conversation .pact-actions.pact-division-actions button {
    padding: 6px 9px;
    line-height: 1.35;
  }
  .pact-conversation .pact-division-actions small { margin-top: 3px; line-height: 1.35; }
}
.secret-pact {
  height: 100%;
  min-height: 0;
  margin: 0;
  padding: 0;
  line-height: 1.7;
}
.pact-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.pact-actions button {
  flex: 1 1 220px;
  min-width: 0;
  min-height: 44px;
  white-space: normal;
  text-align: left;
  background: #243a3c;
  color: #f4e8d0;
  border: 1px solid #9a866d;
  border-radius: 6px;
  padding: 10px 12px;
}
button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}
button:focus-visible {
  outline: 2px solid #e9c990;
  outline-offset: 2px;
}
small {
  display: block;
  margin-top: 5px;
}
</style>

<style scoped>
.scene-recent {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-top: 8px;
  color: #dfd4b9;
  font-size: 12px;
  line-height: 1.6;
}
</style>

<style scoped>
.gate-flow{position:absolute;pointer-events:none;left:23%;bottom:40%;width:26%;height:14%;transform:rotate(-6deg)}
.gate-flow .line,.gate-flow .trail{position:absolute;inset:8% 0 18%;border-bottom:3px solid #9a876a;border-radius:0 0 45% 65%;filter:drop-shadow(0 1px 2px #352617)}
.gate-flow .trail{inset:10% -2% 2% 16%;border-bottom:2px dashed #d6ccb0;opacity:.9;transform:rotate(11deg)}
.gate-flow.tethered .line,.gate-flow[data-move="breakFlow"] .line{inset:65% 0 28%;transform:rotate(-9deg);border-radius:12%}
.gate-flow.tethered .pin{position:absolute;left:1%;bottom:0;width:5px;height:27px;background:linear-gradient(90deg,#3e372f,#beac87,#4f473c);transform:rotate(14deg)}
.gate-flow[data-exchange="through"] .trail{animation:flow-through .45s ease-out both}
.gate-flow[data-exchange="hurt"] .trail{animation:flow-rebound .45s ease-out both}
@keyframes flow-through{from{translate:-12% 4%;opacity:1}to{translate:14% -6%;opacity:0}}
@keyframes flow-rebound{0%,100%{translate:0 0}45%{translate:-18% 13%;opacity:.5}}
@media(prefers-reduced-motion:reduce){.gate-flow .trail{animation:none}}
.crossing .pact-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.crossing .pact-actions button{padding:7px 10px}
.pact-actions button.pact-art{grid-column:1/-1;flex-basis:100%;border-color:#c8a76a}
@media(min-width:901px){
  .secret-pact .narrative-stage.crossing.compact-inspector :deep(.narrative-inspector.battle-inspector){
    top:auto;
    bottom:22px;
    max-height:calc(100% - 108px);
  }
  .crossing .pact-actions button {display:grid;align-content:center;gap:3px}
  .crossing .pact-actions small {margin:0;line-height:1.35}
  @media(max-height:680px){
    .crossing .pact-actions {gap:5px}
    .crossing .pact-actions button {padding:5px 9px}
    .crossing :deep(.inspector-status p) {margin-block:5px}
  }
}
</style>
