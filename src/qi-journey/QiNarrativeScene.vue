<script setup lang="ts">
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import { committedHealing } from "../presentation/committed-healing";
import { combatArts, type CombatArt } from "../combat";
import { artOptions, selectedArt } from "../scene2d/combat/art-options";
import ReverseBed from "./ReverseBed.vue";
import CombatField from "../scene2d/combat/CombatField.vue";
import { combatExchangeDuration, type CombatSnapshot } from "../scene2d/combat/sequence";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { movePurpose } from "../player-guidance";
import AdmissionChoices from "../initiation/AdmissionChoices.vue";
import { admissionReferral } from "../initiation/rules";
import { teacherAt } from "../initiation/teacher";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { State, Intent } from "../core";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import PaintedSceneTargets from "../scene2d/PaintedSceneTargets.vue";
import "./field-layout.css";
import WalkingActor from "../scene2d/WalkingActor.vue";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import { splitExchangeReport } from "../scene2d/combat/exchange-report";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import { heroArt } from "../presentation/art";
import { readiness } from "../combat/game";
import { moves, type Move } from "../expedition/content";
import { useQiBattleField } from "./battle-presentation";
import CaveAtmosphere from "./CaveAtmosphere.vue";
import {
  qiNarrativeDestinations,
  qiNarrativeQuote,
  qiNarrativeGoal,
  qiNarrativeEnemy,
  qiNarrativeRound,
  qiNarrativeTell,
  qiNarrativeArts,
  type QiNarrativeAction,
} from "./narrative";
import QiOrigin from "./QiOrigin.vue";
const props = defineProps<{ game: State; busy: boolean; inspectRoad?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: []; finishing: [active: boolean] }>();
const n = computed(() => props.game.qiJourney.narrative);
const tempo = provideBattleTempo();
const terminal = useActorPlayback<{ snapshot: CombatSnapshot; location: State["qiJourney"]["narrative"]["location"] }>();
const { field: battleField, hold } = useQiBattleField<State["qiJourney"]["narrative"]["location"]>();
const finishing = computed(() => !!terminal.frame.value);
watch(finishing, value => emit("finishing", value));
onBeforeUnmount(() => emit("finishing", false));
const shownLocation = computed(() => battleField.value ?? terminal.frame.value?.location ?? n.value.location);
const place = computed(() => shownLocation.value === 'home' ? {...qiNarrativeDestinations.home,image:'/art/initiation/tingsong-admission-court.webp'} : qiNarrativeDestinations[shownLocation.value]);
const active = ref(n.value.location === 'home'
  ? props.inspectRoad ? 'road' : props.game.journey.branch === 'none' ? 'teacher' : ''
  : '');
const sceneResponse = ref("");
const walkReady = ref(false);
const walk = useSceneApproach({
  animated: () =>
    props.game.realm === 0 &&
    props.game.social.gender === "male" &&
    walkReady.value,
  initial: { x: active.value === "teacher" ? 7 : 30, y: 84 },
});
const enemy = computed(() => qiNarrativeEnemy(props.game));
const exchangeReport = computed(() => n.value.duel?.turn
  ? splitExchangeReport(n.value.last, `${enemy.value.name}气势`)
  : null);
const bedSettled = computed(() => ["won", "processed", "applied"].includes(n.value.phase));
const caveFixture = computed(() => bedSettled.value
  ? { id: "table", label: "药性处置台", actorControl: true, x: 49, y: 34, width: 11, height: 9 }
  : { id: "bed", label: "废药床与旧阵", actorControl: true, x: 30, y: 45, width: 19, height: 12 });
const notebook = computed(() => ({ id: "notes", label: n.value.notes === "undecided" ? "额外札记" : "札记原处",
  actorControl: true, x: 62, y: 43, width: 6, height: 7 }));
const caveTargets = computed(() => bedSettled.value ? [caveFixture.value, notebook.value] : [caveFixture.value]);
const paintedCave = ref<InstanceType<typeof PaintedSceneTargets>>();
const caveStops: Record<string, [number, number]> = { bed:[41,56], table:[55,44], notes:[60,54] };
const depth = computed(() => Math.max(.46, Math.min(1, (walk.position.value.y - 15) / 69)));
const notesReading = computed(() => {
  switch (n.value.notes) {
    case "shared": return "卢雁回那一份已经抄好，你这份留着阵槽旁的批注。";
    case "left": return "札记已交给卢雁回，石台上只剩一小片压纸的碎石。";
    case "claimed": return n.value.pursuit === "yielded"
      ? "石台已经空了。那本札记后来在青嶂支路交了出去。"
      : "札记已经收进行囊，台面留着一块没沾灰的印子。";
    default: return "石台旁压着一本薄册，页边写满了阵槽的深浅。";
  }
});
const teacher = computed(() => teacherAt(props.game, "dan"));
const teacherSpeech = computed(() => {
  const { game } = props;
  const initiation = n.value.initiation;
  if (teacher.value.successor) {
    if (game.journey.branch === "none") {
      if (initiation.admission === "seeking") return admissionReferral(game);
      if (initiation.admission === "recommended") return "引荐印已经落下了。道友，请听我念一遍门规。";
      if (initiation.admission === "pledged") return "两堂都在这本册子上。道友想把名字写在哪一页？";
      return "道友，药队在棚下歇脚。您是来问路，还是要托人捎信？";
    }
    return game.journey.branch === "dan"
      ? "温执事留下的针谱就在案上。您看，末页这几行，是这几年试出来的新法子。"
      : "剑院送来的药篓都在这儿。劳您帮我看一眼，这根护绳还结实么？";
  }
  if (game.journey.branch === "none") {
    if (initiation.admission === "seeking") return admissionReferral(game);
    if (initiation.admission === "recommended") return "执事已经落了印。你先听听，入门以后要担哪些差事。";
    if (initiation.admission === "pledged") return "门册在案上。拜在哪一堂，两处的功法都能学。想好了么？";
  }
  if (n.value.phase === "applied") return "回来啦？把手伸过来，让我搭一搭脉。回来的路上，石涧那股药气还往上翻么？";
  if (game.journey.branch === "dan") return "药册带了么？哪味没认过，指给我。我这篓里兴许有。";
  if (game.journey.branch === "jian") return "你在剑院练得怎样？手若让剑磨破了，来我这儿上药。";
  if (initiation.kit === "independent") return "又来药坪了？抄本若有认不出的字，拿来我瞧瞧。";
  if (initiation.practice === "passed") return "篓子送稳了。来，手张开，绳勒疼了没有？";
  return "过来，坐这边。药案上都是碎叶，别把袖子搁上去。";
});
const caveCompanionSpeech = computed(() => {
  const cave = n.value;
  if (cave.pursuit === "yielded") return "交给段厉了？……早知道，哪怕只让我抄一页呢。药液还在，先把你的经脉护好。";
  if (cave.pursuit === "escorted") return "说好互守退路，我自然陪你走。可那一页阵槽图，你还是不肯让我抄么？";
  if (cave.pursuit === "captured" || cave.pursuit === "escaped") return "段厉没把札记抢去吧？那本书你收好。我只问一句，第三道阵槽画在哪儿？";
  if (cave.notes === "shared") return "就差晾干了。你看我抄的这道阵槽，跟原本上画的一样吧？";
  if (cave.notes === "left") return "札记我收下了。你方才怎么从药气里走出来的？我照着试试。";
  if (cave.notes === "claimed") return cave.company === "together"
    ? "我来这一趟，也是为这本书。你连一页都不让我抄？……先出去吧，绳我给你看着。"
    : "你当真要全拿走？我在洞口等了这么久，只想抄阵槽那一页。";
  if (bedSettled.value) return "阵床不颤了。我刚才忙着看脚下，没看清你在哪一槽收的气。";
  if (cave.company === "together") return cave.retreatMarked
    ? "我在绳这头。里面若连喊话都听不见，你就拽绳。"
    : "绳头搁在干地上。你进去前，我试试松紧。";
  if (cave.company === "alone") return "好，你先进去吧。我再等等，药气淡些了再去找札记。";
  return "道友也要下去？我叫卢雁回，来找一本试药札记。咱们商量商量，谁先下去，谁留在外头看绳？";
});
const points = computed(() =>
  battleResult.value
    ? []
    : n.value.location === "home"
      ? [
          { id: "teacher", kind: "person" as const, label: "药队与" + teacher.value.speaker, speaker: teacher.value.speaker, actor: teacher.value.actor, foot: {x:17,y:84}, speech: teacherSpeech.value, x: 17, y: 55 },
          { id: "home", label: "家中药囊与家书", x: 40, y: 85 },
          { id: "road", label: "石涧与青嶂支路", labelOnly: true, x: 32, y: 71 },
        ]
      : n.value.location === "cave"
        ? [
            { id: "companion", kind: "person" as const, label: "卢雁回", speaker: "卢雁回", actor: "/art/scene-people/lu-yanhui-standing-v1.webp",
              foot: {x:17,y:86}, speechAnchor: {x:18,y:28}, speech: caveCompanionSpeech.value, x: 17, y: 69 },
            ...caveTargets.value,
            { id: "exit", label: "右侧退路", labelOnly: true, x: 63, y: 54 },
          ]
        : [
            {
              id: "rival",
              kind: "person" as const,
              speaker: "段厉",
              actor: "/art/characters/raider.webp",
              foot: { x: 58, y: n.value.pursuit === "defeated" ? 72 : 86 },
              speechAnchor: n.value.pursuit === "defeated" ? { x:58, y:57 } : undefined,
              speech: n.value.pursuit === "defeated" ? "刀在地上，你还怕我跑了不成？要叫执事就去叫吧。" : "站住！我只要药床旁那本札记。你把它搁下，我就让路。",
              label:
                n.value.pursuit === "defeated" ? "弃刀的段厉" : "截路的段厉",
              x: 58,
              y: 58,
            },
            { id: "exit", label: "预留退路", labelOnly: true, x: 20, y: 73 },
          ],
);
function select(id: string) {
  if (props.busy || props.game.pending || battleResult.value) return;
  sceneResponse.value = "";
  const p = points.value.find((p) => p.id === id);
  const speaking = p && "kind" in p && p.kind === "person";
  if (!p) return;
  active.value = id;
  const floor = caveStops[id];
  if (floor && paintedCave.value) {
    walk.walkTo(paintedCave.value.floorPoint(...floor), undefined, paintedCave.value.floorPoint(p.x,p.y).x);
  } else {
    const stopX = speaking ? (id === "teacher" ? 7 : id === "rival" ? 37 : 40) : Math.min(76, Math.max(35, p.x - 10));
    walk.walkTo({ x: stopX, y: 86 }, undefined, p.x);
  }
}
let submitted: { state: State; move?: Move; art?: CombatArt } | undefined;
function act(action: QiNarrativeAction, art?:CombatArt) {
  if (props.busy || finishing.value || battleField.value || qiNarrativeQuote(props.game, action).error) return;
  walk.cancel();
  submitted = { state: props.game, move: action.startsWith("narrative:") ? action.slice(10) as Move : undefined, art };
  emit("act", { type: "qiJourney", action, ...(art ? {art} : {}) });
}
const labels: Partial<Record<QiNarrativeAction, string>> = {
  "origin:sect": "问药队与青岳宗",
  "origin:letter": "写信告知凝元经过",
  "origin:entrust": "请药队传话",
  "cave:depart": "沿药路前往石涧 · 120里",
  "cave:return": "沿退路回山下 · 已含返程",
  "cave:together": "与卢雁回互守退路",
  "cave:alone": "谢过线索，独自行险",
  "cave:prepare:medicine": "配药诱引 · 灵草2",
  "cave:prepare:body": "护体过阵 · 灵石4",
  "cave:prepare:array": "刻录阵路 · 神识8、心得2",
  "cave:mark": "系绳试路，留出退路",
  "cave:challenge": "亲自踏入逆流阵",
  "cave:process:separate": "分离燥烈药气",
  "cave:process:balance": "逐次调匀药性",
  "cave:apply": "用药液逆流调息 · 灵草2 / 一月",
  "cave:notes:share": "分抄札记，各留所得",
  "cave:notes:leave": "把札记留给卢雁回",
  "cave:notes:claim": "独占额外札记 · 段厉会拦路",
  "ambush:depart": "去青嶂支路会段厉 · 90里",
  "ambush:return": "带着札记折回山下",
  "ambush:yield": "交出额外札记，让他放行",
  "ambush:escort": "依守退路之约，结伴走正路",
  "ambush:fight": "设伏迎战 · 可败退 / 伤势+1",
  "ambush:capture": "擒送护路执事",
  "ambush:release": "收下止争回执，放其离开",
};
const preparedMethod = computed(() => {
  if (n.value.method === "medicine") return "已备好诱引药气。";
  if (n.value.method === "body") return "已备好护体灵石。";
  return "阵路已刻在石片上。";
});
const caveClosed = computed(() => props.game.qiJourney.gates >= 2 || (n.value.phase === "applied" && n.value.notes !== "undecided"));
const available = computed<QiNarrativeAction[]>(() => {
  if (battleResult.value) return [];
  switch (active.value) {
    case "teacher":
      return n.value.sectBriefed ? [] : ["origin:sect"];
    case "home":
      return n.value.homeReply === "none" ? ["origin:letter", "origin:entrust"] : [];
    case "road":
      return [
        ...(!caveClosed.value ? ["cave:depart" as const] : []),
        ...(n.value.pursuit === "warned" ? ["ambush:depart" as const] : []),
      ];
    case "companion":
      return n.value.company === "none" ? ["cave:together", "cave:alone"] : [];
    case "bed":
      if (n.value.method) return ["cave:challenge"];
      return [
        "cave:prepare:medicine",
        "cave:prepare:body",
        "cave:prepare:array",
        "cave:challenge",
      ];
    case "table":
      if (n.value.phase === "won") return ["cave:process:separate", "cave:process:balance"];
      return n.value.phase === "processed" ? ["cave:apply"] : [];
    case "notes":
      if (n.value.notes !== "undecided") return ["cave:return"];
      return ["cave:notes:share", "cave:notes:leave", "cave:notes:claim"];
    case "exit":
      return n.value.location === "cave"
        ? n.value.retreatMarked ? ["cave:return"] : ["cave:mark", "cave:return"]
        : ["ambush:return"];
    case "rival":
      return n.value.pursuit === "defeated"
        ? ["ambush:capture", "ambush:release"]
        : ["ambush:yield", "ambush:escort", "ambush:fight"];
    default:
      return [];
  }
});
const choices = computed(() =>
  available.value.map((action) => ({
    action,
    label: labels[action],
    ...qiNarrativeQuote(props.game, action),
  })),
);
const lastArt=ref<CombatArt>();
const healing = ref<number>();
function combatMove(id:string){const a=selectedArt(qiNarrativeArts(props.game),id);if(a)act(`narrative:${a.move}`,a.id);else if(id in moves)act(`narrative:${id as Move}`);}
function combatSnapshot(game: State): CombatSnapshot | null {
  const { duel, location } = game.qiJourney.narrative;
  if (!duel) return null;
  const foe = qiNarrativeEnemy(game);
  return {
    id: `qi-narrative-${location}`, turn: duel.turn, player: duel.hp, enemy: duel.enemy,
    enemyMax: duel.maxEnemy ?? foe.hp, enemyName: foe.name,
    tell: foe.pattern[duel.turn % foe.pattern.length],
    enemyImage: location === "branch" ? "/art/characters/raider.webp" : undefined,
    effect: duel.effect,
  };
}
const combat = computed(() => terminal.frame.value?.snapshot ?? combatSnapshot(props.game));
const autoBattle = computed(() => {
  const duel = n.value.duel;
  if (!duel || !combat.value) return;
  return autoBattleContext(props.game, combat.value.id, duel.effect, combat.value.tell === 'guard');
});
const battleResult = computed(() => !!combat.value || !!battleField.value);
watch(() => props.game, (after, before) => {
  const request = submitted?.state === before ? submitted : undefined;
  submitted = undefined;
  terminal.stop();
  lastArt.value = request?.art;
  const entered = after.qiJourney.narrative;
  const left = before.qiJourney.narrative;
  if (request && entered.location === "cave" && left.location === "cave" &&
      !left.duel && !entered.duel && left.last !== entered.last) sceneResponse.value = entered.last;
  if (entered.location === "home" && left.location === "home") {
    sceneResponse.value = request && (entered.sectBriefed !== left.sectBriefed || entered.homeReply !== left.homeReply)
      ? entered.last : "";
  }
  const round = request?.move && (!entered.duel || before.herbs > after.herbs)
    ? qiNarrativeRound(before, request.move, request.art) : null;
  healing.value = committedHealing(round, entered.duel, before.herbs - after.herbs);
  if (!request || entered.duel) return;
  const previous = combatSnapshot(before);
  if (!previous) return;
  hold(before.qiJourney.narrative.location);
  if (!request.move) return;
  if (!round || round.outcome === "ongoing") return;
  const snapshot = { ...previous, effect: request.move, turn: round.battle.turn, player: round.battle.hp, enemy: round.battle.enemy };
  if (tempo.rate.value) terminal.play([{
    value: { snapshot, location: before.qiJourney.narrative.location },
    durationMs: combatExchangeDuration(snapshot, before.realm, request.art) / tempo.rate.value,
  }]);
});
const combatOptions = computed(() =>
  [...Object.entries(moves).map(([id, label]) => {
    const p = qiNarrativeRound(props.game, id as Move);
    return {
      id,
      forecast: p ?? undefined,
      label,
      disabled: props.busy,
      detail: `${movePurpose[id]} 耗草 ${p?.herbs ?? 0}`, preview: `伤害 ${p?.damage} · 承伤 ${p?.incoming} · 回气 ${p?.healing} · 耗草 ${p?.herbs}`,
    };
  }), ...artOptions(qiNarrativeArts(props.game),id=>qiNarrativeRound(props.game,combatArts[id].move,id))],
);
watch(
  () => n.value.location,
  () => {
    active.value = "";
    sceneResponse.value = "";
    walk.reset({ x: 30, y: 84 });
  },
);
const continuation = computed(() => {
  if (battleResult.value || props.game.pending || props.game.status !== "alive") return "";
  const { location, phase, pursuit } = n.value;
  if (location === "cave" && (phase === "won" || phase === "processed")) return "table";
  if (location === "branch" && pursuit === "defeated") return "rival";
  return "";
});
watch(continuation, (hotspot) => {
  if (hotspot) active.value = hotspot;
}, { immediate: true, flush: "post" });
watch(
  () => props.busy || !!props.game.pending || props.game.status !== "alive",
  (locked) => {
    if (locked) walk.cancel();
  },
);
</script>
<template>
  <NarrativeStage
    class="cave-stage"
    :class="{'disarmed-rival': n.location === 'branch' && n.pursuit === 'defeated'}"
    :show-inspector="!(active === 'companion' && n.company !== 'none' && !sceneResponse)"
    :compact-inspector="shownLocation === 'cave'"
    :data-place="shownLocation"
    :stage-key="`qi-narrative-${shownLocation}`"
    :image="place.image"
    :title="place.name"
    :goal="battleField ? '' : qiNarrativeGoal(game)"
    :hotspots="points"
    :active="active"
    :battle="battleResult"
    :battle-inspector="false"
    @select="select"
    @close="
      active = '';
      sceneResponse = '';
      walk.cancel();
    "
  >
    <template v-if="n.location === 'home' && !battleResult" #heading-actions>
      <button type="button" @click="emit('close')">回到山下街口</button>
    </template>
    <template v-if="n.location === 'home'" #prop-home>
      <span class="prop-art family-pouch"><img src="/art/initiation/ferry-herb-pouch.webp" alt="" /><img src="/art/items/family-letter.webp" alt="" /></span>
    </template>
    <template #world>
      <CaveAtmosphere v-if="shownLocation === 'cave' && !battleResult" :phase="n.phase" />
      <PaintedSceneTargets v-if="shownLocation === 'cave' && !battleResult" ref="paintedCave" :points="caveTargets" :active="active" @select="select">
        <template #bed><ReverseBed /></template>
        <template #notes><img v-if="n.notes === 'undecided'" class="cave-notebook" src="/art/items/manual-herb.webp" alt="" />
          <i v-else class="paper-weight" aria-hidden="true"></i></template>
      </PaintedSceneTargets>
      <CombatField :equipment="game" :realm="game.realm" :snapshot="combat" :art="lastArt" :healing="healing" :hero="heroArt(game)" :hero-name="game.name" :array-target="shownLocation === 'cave'" @skip="terminal.stop">
        <template #enemy><ReverseBed v-if="shownLocation === 'cave'" :tell="combat?.tell" /></template>
      </CombatField>
      <WalkingActor v-if="!combat"
        :style="{ '--cave-depth': shownLocation === 'cave' ? depth : 1 }"
        :character="heroArt(game)"
        :label="game.name"
        :position="walk.position.value"
        :moving="walk.moving.value"
        :frame="walk.frame.value"
        :facing="walk.facing.value"
        :pose="
          'idle'
        "
        @ready="walkReady = $event"
      />
      <div
        v-if="
          n.location === 'cave' && ['processed', 'applied'].includes(n.phase)
        "
        class="mixture"
        role="status"
      >
        {{
          n.phase === "applied"
            ? "药液已入脉 · 杂气平复"
            : n.mixture === "separated"
              ? "清液已分出 · 待试用"
              : "药性已调匀 · 待试用"
        }}
      </div>
      <CombatBar :battle="n.duel ?? undefined"
        :auto-battle="autoBattle"
        v-if="n.duel"
        :turn="n.duel.turn"
        :player="n.duel.hp"
        :player-max="readiness(game).hp"
        :enemy="n.duel.enemy"
        :enemy-max="enemy.hp"
        :enemy-name="enemy.name"
        :tell="qiNarrativeTell(game)"
        :last-exchange="exchangeReport?.rest"
        :options="combatOptions"
        :busy="busy"
        :retreat-disabled="busy"
        retreat-label="沿退路撤回 · 补给不退"
        @move="combatMove"
        @retreat="act(n.location === 'cave' ? 'cave:return' : 'ambush:return')"
      >
        <template #result><p v-if="exchangeReport?.lead" class="narrative-exchange" role="status">{{ exchangeReport.lead }}</p></template>
      </CombatBar>
    </template>
    <template #notes
      ><p v-if="n.location === 'cave'">
        石涧的旧药床荒了多年，几股药气还缠在阵槽里。卢雁回打听的是前人留下的试药札记。药气太冲时，可以护住经脉，也可以循阵槽辨清来路。
      </p>
      <p>{{ n.last }}</p></template
    >
    <QiOrigin
      v-if="active === 'home'"
      :game="game"
      :busy="busy"
      @act="emit('act', $event)"
    />
    <p v-if="sceneResponse" role="status" class="cave-response">{{ sceneResponse }}</p>
    <p v-else-if="active === 'home' && n.homeReply !== 'none'">{{ n.homeReply === "letter" ? "凝元的家书已经交给船工。" : "押船人已答应替你捎一句平安。" }}</p>
    <AdmissionChoices v-if="active === 'teacher' && game.journey.branch === 'none'" :game="game" :busy="busy" @act="emit('act',$event)" />
    <p v-if="active === 'rival' && n.pursuit !== 'defeated'">段厉 · 炼气后期。<template v-if="game.qiJourney.gates >= 2">你已凝元，交出札记也无碍。</template><template v-else>交出札记便不能再借它增伤。{{ n.phase === "applied" ? "已练成的护脉法保留。" : "回石涧还能接着练护脉法。" }}</template>现在折返，他还会守在这里。</p>
    <p v-if="!sceneResponse && active === 'notes'">{{ notesReading }}</p>
    <p v-if="!sceneResponse && active === 'notes' && n.notes === 'undecided'">
      {{ n.phase === "applied" ? "护脉法已经练成。" : "分完札记也能去药性处置台练护脉法。练成后，札记才能派上用场。" }}凝元内府中，分抄札记可让伤害 +1，独占整本则 +2，但段厉会在青嶂支路拦路索要。
      <template v-if="n.company === 'together'">你与卢雁回约好互守退路，遇上段厉时可结伴绕行。</template>
    </p>
    <template v-if="active === 'bed'">
      <p v-if="n.method && !sceneResponse">{{ preparedMethod }}</p>
      <p v-if="n.method && !n.retreatMarked">去右侧干地系好绳，再回来试阵。</p>
      <p v-else>逆流如炼气后期。气势耗尽会受伤一层；主动撤回可保留整备。</p>
    </template>
    <p v-if="active === 'road'">
      <template v-if="n.pursuit === 'warned'">段厉守在青嶂支路，点名要你手里的札记。</template>
      <template v-if="game.qiJourney.gates >= 2">你已凝元，无须再去石涧试药。</template>
      <template v-else-if="n.phase === 'applied'">护脉法已练成。{{ n.notes === 'undecided' ? '石台上还有一本试药札记。' : '药窟一行已了。' }}</template>
      <template v-else-if="bedSettled">旧阵已稳，回药性处置台{{ n.phase === 'won' ? '调药' : '试药' }}即可。</template>
      <template v-else>石涧旧药床还有逆流。稳住旧阵，再用药液护脉，进内府时便能多一层护甲。札记可另带回。</template>
    </p>
    <p v-if="(active === 'road' && !caveClosed && n.phase !== 'applied') || active === 'bed'">
      <template v-if="active === 'road'">调息一月，须留两株灵草。<template v-if="!n.method">若配药诱引，行前另用两株。</template></template>
      <template v-else>试药须留两株灵草。</template>
      <template v-if="!bedSettled && game.journey.main === 'spring'">长春诀守势回气也会耗草。</template>
      <template v-if="active === 'road'">缺草可回山采药，已做的准备仍在。</template>
      <template v-else>打完缺草可回山再采。</template>
    </p>
    <p v-if="active === 'table' && !(n.phase === 'applied' && sceneResponse)">
      {{ n.phase === 'applied'
        ? "药法已试过，凝元内府交锋护甲 +1。"
        : "药液调好后，用两株灵草调息一月，恢复至多一层伤势，并为凝元内府交锋添一层护甲。" }}
    </p>
    <details v-if="n.last && !sceneResponse && active !== 'road' && (active !== 'teacher' || n.sectBriefed) && !(active === 'notes' && n.notes !== 'undecided')"><summary>此前行旅记录</summary><p>{{ n.last }}</p></details>
    <div class="cave-actions">
      <button
        v-for="choice in choices"
        :key="choice.action"
        :disabled="busy || !!choice.error"
        @click="act(choice.action)"
      >
        <strong>{{ choice.label }}</strong
        ><small>{{
          choice.error ||
          (choice.months
            ? `耗时${choice.months}月；到期来信会先中断`
            : "现场行动，不另扣年月")
        }}</small>
      </button>
    </div>
  </NarrativeStage>
</template>
<style scoped>
.narrative-exchange { margin: 0 0 6px; color: #eee0be; }
.cave-stage :deep(.battle-inspector) {
  display: none;
}
.family-pouch { display:block; position:relative; width:clamp(46px,6vw,82px); }
.family-pouch img { display:block; width:100%; }
.family-pouch img + img { position:absolute; width:43%; right:-11%; bottom:4%; transform:rotate(12deg) scaleY(.76); }
.cave-notebook { display:block; width:100%; height:100%; object-fit:contain; transform:rotate(-9deg) scaleY(.65); filter:drop-shadow(1px 2px 1px #242017aa); }
.cave-stage .walking-actor { transform:translate(-50%,-100%) scale(var(--cave-depth)); transform-origin:center bottom; }
.cave-stage[data-place="cave"].in-combat { --cave-battle-floor: max(49%, 318px); }
.cave-stage[data-place="cave"].in-combat :deep(:is(.combat-player, .combat-enemy)) {
  bottom: var(--cave-battle-floor);
  height: min(33%, 200px);
}
.cave-stage[data-place="cave"].in-combat :deep(.combat-bar) {
  max-height: calc(var(--cave-battle-floor) - 2% - 8px);
}
@media (max-width: 900px) {
  .cave-stage[data-place="cave"].in-combat { --cave-battle-floor: max(55%, 348px); }
}
@media (max-width: 700px) {
  .cave-stage[data-place="cave"] :deep(.scene-actor[data-hotspot="companion"]) { translate: -5vw 0; }
}
.paper-weight { display:block; margin:auto; width:42%; height:27%; border-radius:65% 40% 35% 30%; background:linear-gradient(155deg,#a29e89,#615e51 58%,#44433a); box-shadow:1px 2px 2px #2b281c88; }
@media (min-width: 901px) {
  .cave-stage[data-place="home"] :deep(.narrative-heading) {
    top: 84px;
  }
  .cave-stage[data-place="cave"] :deep(.narrative-inspector:not(.narrative-notes, .battle-inspector, .conversation-dock)) {
    width: min(360px, 29%);
  }
}
.cave-actions {
  display: grid;
  grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));
  gap: 8px;
}
.cave-actions button {
  padding: 12px;
  text-align: left;
  border: 1px solid #ab9564;
  background: #284c3e;
  color: #f6e8c9;
  cursor: pointer;
}
.cave-actions button:disabled {
  background: #35433d;
  color: #d0d3c7;
  cursor: not-allowed;
}
.cave-actions small {
  display: block;
  margin-top: 5px;
  line-height: 1.5;
}
.cave-stage p {
  line-height: 1.7;
}
.cave-stage :deep(.painted-targets [data-hotspot="bed"] .reverse-bed) {
  position:absolute; bottom:0; width:87%; left:6%;
}
.cave-stage[data-place="cave"] :deep(.combat-enemy .reverse-bed) {
  width:min(100%,380px);
  margin-bottom:7%;
}
.mixture {
  position: absolute;
  left: 44%;
  top: 65%;
  padding: 10px;
  background: #18382ddd;
  color: #f6e8c9;
  border: 1px solid #b5a16d;
}
.cave-stage:not(.disarmed-rival) :deep(.scene-actor[data-hotspot="rival"] .hotspot-actor) {
  transform:scaleX(-1);
}
.disarmed-rival :deep(.scene-actor[data-hotspot="rival"]) {
  width:clamp(70px,7vw,104px);
  height:clamp(80px,8vw,118px);
  overflow:hidden;
  border:2px solid #aa9466;
  border-radius:5px;
  background:linear-gradient(145deg,#5e5646,#252a23);
  box-shadow:0 2px 6px #14181199;
  pointer-events:auto;
}
.disarmed-rival :deep(.scene-actor[data-hotspot="rival"] .hotspot-actor) {
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  object-fit:cover;
  object-position:center top;
  transform:scale(2.15);
  transform-origin:52% top;
}
</style>
