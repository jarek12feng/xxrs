<script setup lang="ts">
import { combatArts, type CombatArt } from "../combat";
import { artOptions, selectedArt } from "../scene2d/combat/art-options";
import CombatField from "../scene2d/combat/CombatField.vue";
import { combatExchangeDuration, type CombatSnapshot } from "../scene2d/combat/sequence";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { movePurpose } from "../player-guidance";
import AdmissionChoices from "../initiation/AdmissionChoices.vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { State, Intent } from "../core";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import WalkingActor from "../scene2d/WalkingActor.vue";
import CombatBar from "../scene2d/combat/CombatBar.vue";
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
  qiNarrativePreview,
  qiNarrativeRound,
  qiNarrativeTell,
  qiNarrativeArts,
  type QiNarrativeAction,
} from "./narrative";
import QiOrigin from "./QiOrigin.vue";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: []; finishing: [active: boolean] }>();
const n = computed(() => props.game.qiJourney.narrative);
const terminal = useActorPlayback<{ snapshot: CombatSnapshot; location: State["qiJourney"]["narrative"]["location"] }>();
const { field: battleField, hold } = useQiBattleField<State["qiJourney"]["narrative"]["location"]>();
const finishing = computed(() => !!terminal.frame.value);
watch(finishing, value => emit("finishing", value));
onBeforeUnmount(() => emit("finishing", false));
const shownLocation = computed(() => battleField.value ?? terminal.frame.value?.location ?? n.value.location);
const place = computed(() => shownLocation.value === 'home' ? {...qiNarrativeDestinations.home,image:'/art/initiation/tingsong-admission-court.webp'} : qiNarrativeDestinations[shownLocation.value]);
const active = ref(n.value.location === 'home' && props.game.journey.branch === 'none' ? 'teacher' : '');
const walkReady = ref(false);
const walk = useSceneApproach({
  animated: () =>
    props.game.realm === 0 &&
    props.game.social.gender === "male" &&
    walkReady.value,
  initial: { x: 30, y: 84 },
});
const enemy = computed(() => qiNarrativeEnemy(props.game));
const points = computed(() =>
  battleResult.value
    ? []
    : n.value.location === "home"
      ? [
          { id: "teacher", kind: "person" as const, label: "药队与温蘅", speaker: "温蘅", actor: "/art/characters/wenheng.webp", foot: {x:17,y:84}, speechTurns: ["药案边还有位置，过来坐。今日行气，可有哪一处不顺？", "辨药也好，护路也好，别只记我说的话。自己试过，不明白的再来问。"], x: 17, y: 55 },
          { id: "home", label: "家中药囊与家书", x: 43, y: 75 },
          { id: "road", label: "石涧与青嶂支路", x: 75, y: 65 },
        ]
      : n.value.location === "cave"
        ? [
            { id: "companion", kind: "person" as const, label: "卢雁回的约定", speaker: "卢雁回", actor: "/art/scene-people/lu-yanhui-standing-v1.webp", foot: {x:17,y:86}, speechTurns: ["我寻的是洞里的实测札记。你若也要进去，咱们先把话说在前头。", "谁守退路，札记怎么分，都得说清。到了险处，再争这些就迟了。"], x: 17, y: 69 },
            { id: "bed", label: "废药床与旧阵", x: 43, y: 51 },
            { id: "table", label: "药性处置台", x: 56, y: 54 },
            { id: "notes", label: "额外札记", x: 69, y: 48 },
            { id: "exit", label: "右侧退路", x: 85, y: 65 },
          ]
        : [
            {
              id: "rival",
              kind: "person" as const,
              speaker: "段厉",
              actor: "/art/characters/raider.webp",
              foot: { x: 58, y: n.value.pursuit === "defeated" ? 72 : 86 },
              speechAnchor: n.value.pursuit === "defeated" ? { x:58, y:57 } : undefined,
              speech: n.value.pursuit === "defeated" ? "刀已放下。你要问什么，就问。" : "站住。把药床旁那本札记留下，你学了什么方子，我不管。",
              label:
                n.value.pursuit === "defeated" ? "弃刀的段厉" : "截路的段厉",
              x: 58,
              y: 58,
            },
            { id: "exit", label: "预留退路", x: 20, y: 73 },
          ],
);
function select(id: string) {
  if (props.busy || props.game.pending || battleResult.value) return;
  const p = points.value.find((p) => p.id === id);
  const speaking = p && "kind" in p && p.kind === "person";
  active.value = speaking ? id : "";
  walk.walkTo({ x: Math.min(75, Math.max(25, p?.x ?? 35)), y: 84 }, speaking ? undefined : () => {
    active.value = id;
  });
}
let submitted: { state: State; move?: Move; art?: CombatArt } | undefined;
function act(action: QiNarrativeAction, art?:CombatArt) {
  if (props.busy || finishing.value || battleField.value || qiNarrativeQuote(props.game, action).error) return;
  walk.cancel();
  submitted = { state: props.game, move: action.startsWith("narrative:") ? action.slice(10) as Move : undefined, art };
  emit("act", { type: "qiJourney", action, ...(art ? {art} : {}) });
}
const labels: Partial<Record<QiNarrativeAction, string>> = {
  "origin:sect": "问药队与听松宗",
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
  "cave:notes:leave": "留下札记，只带核心所学",
  "cave:notes:claim": "独占额外札记 · 将引出截夺风险",
  "ambush:depart": "前往青嶂支路处置风险 · 90里",
  "ambush:return": "沿退路脱身 · 本次争端止于此",
  "ambush:yield": "放下额外札记，保留核心所学",
  "ambush:escort": "依守退路之约，结伴走正路",
  "ambush:fight": "设伏迎战 · 可败退 / 伤势+1",
  "ambush:capture": "擒送护路执事",
  "ambush:release": "收下止争回执，放其离开",
};
const available = computed<QiNarrativeAction[]>(() => {
  if (battleResult.value) return [];
  switch (active.value) {
    case "teacher":
      return ["origin:sect"];
    case "home":
      return ["origin:letter", "origin:entrust"];
    case "road":
      return n.value.pursuit === "warned"
        ? ["cave:depart", "ambush:depart"]
        : ["cave:depart"];
    case "companion":
      return ["cave:together", "cave:alone"];
    case "bed":
      return [
        "cave:prepare:medicine",
        "cave:prepare:body",
        "cave:prepare:array",
        "cave:challenge",
      ];
    case "table":
      return ["cave:process:separate", "cave:process:balance", "cave:apply"];
    case "notes":
      if (n.value.notes !== "undecided") return ["cave:return"];
      return ["cave:notes:share", "cave:notes:leave", "cave:notes:claim"];
    case "exit":
      return n.value.location === "cave"
        ? ["cave:mark", "cave:return"]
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
const battleResult = computed(() => !!combat.value || !!battleField.value);
watch(() => props.game, (after, before) => {
  const request = submitted?.state === before ? submitted : undefined;
  submitted = undefined;
  terminal.stop();
  lastArt.value = request?.art;
  if (!request || after.qiJourney.narrative.duel) return;
  const previous = combatSnapshot(before);
  if (!previous) return;
  hold(before.qiJourney.narrative.location);
  if (!request.move) return;
  const round = qiNarrativeRound(before, request.move, request.art);
  if (!round || round.outcome === "ongoing") return;
  const snapshot = { ...previous, effect: request.move, turn: round.battle.turn, player: round.battle.hp, enemy: round.battle.enemy };
  terminal.play([{
    value: { snapshot, location: before.qiJourney.narrative.location },
    durationMs: combatExchangeDuration(snapshot, before.realm, request.art),
  }]);
});
const combatOptions = computed(() =>
  [...Object.entries(moves).map(([id, label]) => {
    const p = qiNarrativePreview(props.game, id as Move);
    return {
      id,
      label,
      disabled: props.busy,
      detail: `${movePurpose[id]} 耗草 ${p?.herbs ?? 0}`, preview: `伤害 ${p?.damage} · 承伤 ${p?.incoming} · 回气 ${p?.healing} · 耗草 ${p?.herbs}`,
    };
  }), ...artOptions(qiNarrativeArts(props.game),id=>qiNarrativePreview(props.game,combatArts[id].move,id))],
);
watch(
  () => n.value.location,
  () => {
    active.value = "";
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
    :data-place="shownLocation"
    :stage-key="`qi-narrative-${shownLocation}`"
    :image="place.image"
    :title="place.name"
    :goal="
      battleField ? '' : n.location === 'home'
        ? '问清山门与药路，再为自己的凝元前路做准备。'
        : qiNarrativeGoal(game)
    "
    :hotspots="points"
    :active="active"
    :battle="battleResult"
    :battle-inspector="false"
    @select="select"
    @close="
      active = '';
      walk.cancel();
    "
  >
    <template v-if="n.location === 'home' && !battleResult" #heading-actions>
      <button type="button" @click="emit('close')">回到山下街口</button>
    </template>
    <template #world>
      <CaveAtmosphere v-if="shownLocation === 'cave' && !battleResult" :phase="n.phase" />
      <CombatField :equipment="game" :realm="game.realm" :snapshot="combat" :art="lastArt" :hero="heroArt(game.social.gender,game.realm)" :hero-name="game.name" @skip="terminal.stop" />
      <WalkingActor v-if="!combat"
        :character="heroArt(game.social.gender, game.realm)"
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
        v-if="n.duel"
        :turn="n.duel.turn"
        :player="n.duel.hp"
        :player-max="readiness(game).hp"
        :enemy="n.duel.enemy"
        :enemy-max="enemy.hp"
        :enemy-name="enemy.name"
        :tell="qiNarrativeTell(game)"
        :options="combatOptions"
        :busy="busy"
        :retreat-disabled="busy"
        retreat-label="沿退路撤回 · 补给不退"
        @move="combatMove"
        @retreat="act(n.location === 'cave' ? 'cave:return' : 'ambush:return')"
      />
    </template>
    <template #notes
      ><p>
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
    <AdmissionChoices v-if="active === 'teacher'" :game="game" :busy="busy" @act="emit('act',$event)" />
    <p v-if="active === 'rival'">段厉 · 炼气后期，只索额外札记。</p>
    <p v-if="active === 'teacher' && game.journey.branch !== 'none'">
      药棚下正按运送去向分药。你已在师门受录，仍可自行选择药路上的历练与合作。
    </p>
    <p v-if="active === 'notes' && n.notes !== 'undecided'">{{ n.last }}</p>
    <p v-else-if="active === 'notes'">
      这里只分额外观察札记，不影响核心药法。分抄可让凝元内府伤害+1，保留完整札记则+2，交出札记会失去额外加成。独占会拒绝卢雁回的分抄要求，并招来段厉索取；之前结伴的守退路约定仍保留，但她不会替你打斗。
    </p>
    <p v-if="active === 'bed'">
      阵内逆流强度相当于炼气后期，气势耗尽会受伤一层；主动沿退路返回不新增伤势。准备保留，可整备后重试。
    </p>
    <p v-if="active === 'road'">药窟逆流强度相当于炼气后期。凝元前可来此多备一层护甲与札记加成；修为不足时可先修行，已做准备会保留。</p>
    <p v-if="active === 'road' || active === 'bed'">
      入窟前另留两株灵草：过阵并处理药性后，还须用它们调息一月，才算完成这次历练。若选配药诱引，连同行前两株共需四株；长春诀战中回气的用草另计。缺草可先回山采药，已做的准备与实测成果保留。
    </p>
    <p v-if="active === 'table'">
      先取得亲身实测，再处理药性。调息用两株灵草、一月检验，恢复至多一层伤势，并让后续凝元内府交锋护甲+1。
    </p>
    <details v-if="n.last && active !== 'teacher' && active !== 'road' && !(active === 'notes' && n.notes !== 'undecided')"><summary>此前行旅记录</summary><p>{{ n.last }}</p></details>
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
.cave-stage :deep(.battle-inspector) {
  display: none;
}
.cave-actions {
  display: grid;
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
/* Keep the array, its name, received hit and outgoing cast on the same target. */
.cave-stage[data-place="cave"] :deep(.combat-enemy::before) {
  content:""; position:absolute; left:8%; right:8%; top:23%; bottom:16%;
  border:4px double #c0e6b9; border-radius:47% 31% 42% 35%;
  background:repeating-radial-gradient(ellipse at center,#8ba89115 0 18%,#e0e8ae99 19%,transparent 21% 31%);
  transform:rotate(-16deg); box-shadow:0 0 10px #bdd6bb99;
}
.cave-stage[data-place="cave"] :deep(.enemy-hit .combat-enemy::before) {
  transform:rotate(-27deg) scale(.84); filter:brightness(1.22);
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
