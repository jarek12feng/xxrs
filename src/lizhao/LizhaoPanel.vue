<script setup lang="ts">
import { lizhaoDialogue, hanDialogue, pursuitAftermath } from "./dialogue";
import { lizhaoSetbackFeedback } from './setback-feedback';
import { useCombatPresentation } from "../scene2d/combat/use-combat-presentation";
import EquipmentCast from "../scene2d/combat/EquipmentCast.vue";
import { battleImplement, battleImplementImage } from "../scene2d/combat/battle-implement";
import { useBattleSettlement } from "../scene2d/combat/battle-settlement";
import type { CombatSnapshot } from "../scene2d/combat/sequence";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import type { Move } from "../combat";
import { opponentFlip } from "../scene2d/combat/facing";
import { mortalWarning } from "../mortality";
import {revisitView} from "../world-revisits/projection";
import RevisitPanel from "../world-revisits/RevisitPanel.vue";
import AssayPanel from "./AssayPanel.vue";
import ArtifactScene from "../artifact-growth/ArtifactScene.vue";

import { computed, onBeforeUnmount, ref, shallowRef, watch } from "vue";
import type { State, Intent } from "../core";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { characterArt, characterFlip, heroArt } from "../presentation/art";
import { foundationPower } from "../foundation-journey/combat";
import { lizhaoOptions } from "./view";
import {
  lizhaoGoal,
  lizhaoQuote,
  lizhaoExchange,
  lizhaoFoe,
  lizhaoTell,
  type LizhaoAction,
} from "./rules";
import { lizhaoMoves } from "./state";
import { lizhaoRound, type LizhaoEncounter } from "./combat";
const props = defineProps<{ game: State; busy: boolean }>();
const artifactOpen = ref(!!props.game.itemGrowth.golden.duel);
const emit = defineEmits<{ act: [intent: Intent]; finishing: [active: boolean] }>();
const l = computed(() => props.game.lizhao),
  selected = ref("");
type Close = { snapshot: CombatSnapshot; kind: LizhaoEncounter; location: State["lizhao"]["location"] };
const { holding } = useBattleSettlement("story");
const retained = shallowRef<Close | null>(null);
const terminal = useActorPlayback<Close>();
const finishing = computed(() => !!terminal.frame.value);
const shown = computed(() => terminal.frame.value ?? (holding.value ? retained.value : null));
const held = computed(() => !!shown.value);
watch(finishing, active => emit("finishing", active));
watch(holding, active => { if (!active) retained.value = null; });
onBeforeUnmount(() => emit("finishing", false));
const visibleLocation = computed(() => shown.value?.location ?? l.value.location);
const visibleOpponent = computed(() => shown.value?.kind ?? l.value.duel?.kind);
const discerned = ref(false);
let submitted: { state: State; move: Move } | undefined;
function battleSnapshot(game: State): CombatSnapshot | null {
  const duel = game.lizhao.duel;
  return duel ? {
    id: `lizhao-${duel.kind}`, turn: duel.turn, player: duel.hp, enemy: duel.enemy,
    enemyName: lizhaoFoe(duel.kind).name, effect: duel.effect,
  } : null;
}
watch(() => props.game, (after, before) => {
  const request = submitted;
  submitted = undefined;
  terminal.stop();
  retained.value = null;
  const previous = before.lizhao.duel;
  discerned.value = request?.state === before && request.move === "discern" &&
    !!lizhaoExchange(before, request.move)?.correct;
  if (!previous || after.lizhao.duel) return;
  const snapshot = battleSnapshot(before)!;
  const close = { snapshot, kind: previous.kind, location: before.lizhao.location };
  retained.value = close;
  if (request?.state !== before) return;
  const { move } = request;
  const round = lizhaoRound(before, move);
  if (!round) return;
  const { turn, hp, enemy } = round.battle;
  const ending = { ...close, snapshot: { ...snapshot, turn, player: hp, enemy, effect: move } };
  retained.value = ending;
  terminal.play([{ value: ending, durationMs: 960 }]);
});
const rows = computed(() => lizhaoOptions(props.game));
const setback = computed(() => lizhaoSetbackFeedback(props.game));
const harborOutcome = computed(() => l.value.location === 'harbor' ? pursuitAftermath(l.value) : undefined);
const title = computed(
  () =>
    ({
      away: "外海古渡",
      harbor: "离照港",
      outer: "离照外层 · 分潮石道",
      inner: "离照内层 · 定性药池",
      chamber: "离照旧丹室",
      bay: "伏潮湾",
    })[visibleLocation.value],
);
const image = computed(
  () =>
    ({
      away: "/art/outer-sea/ferry.webp",
      harbor: "/art/world-story/golden/tide-dike-council.webp",
      outer: "/art/outer-sea/ruins.webp",
      inner: "/art/outer-sea/inner.webp",
      chamber: "/art/world-story/lizhao/chamber.webp",
      bay: "/art/review-fixes/fuchao-bay.webp",
    })[visibleLocation.value],
);
const points = computed(() => {
  const positions: Record<string, [number, number]> =
    l.value.location === "chamber"
      ? { furnace: [70, 36], exit: [15, 35] }
      : l.value.location === "bay"
        ? { opponent: [58, 66], exit: [12, 43] }
        : l.value.location === "harbor"
          ? {
              friends: [48, 57],
              supplies: [21, 73],
              path: [60, 49],
              exit: [14, 43],
            }
          : l.value.location === "inner"
            ? { path: [53, 48], furnace: [67, 49], exit: [15, 65] }
            : { path: [58, 46], exit: [15, 70] };
  return [
    { id: "friends", kind: "person" as const, label: "药船修士与分药台", speaker: "药船修士", actor: "/art/scene-people/lizhao-apothecary-v1.webp", foot: {x:48,y:81}, speechTurns: setback.value?.speech ?? lizhaoDialogue(l.value), x: 46, y: 70 },
    { id: "supplies", label: "药囊与静养处", x: 26, y: 67 },
    { id: "path", label: "前方道路", x: 58, y: 46 },
    { id: "furnace", label: "分药槽与旧丹炉", x: 64, y: 55 },
    { id: "opponent", kind: hanDialogue(l.value).length ? "person" as const : undefined, speaker: "韩砺舟", label: "韩砺舟 · 人族修士", speechTurns: hanDialogue(l.value), x: 64, y: 69 },
    { id: "exit", label: "归港航路", x: 12, y: 76 },
  ].map((p) => ({
    ...p,
    x: positions[p.id]?.[0] ?? p.x,
    y: positions[p.id]?.[1] ?? p.y,
  }));
});
const combat = useCombatPresentation(() => artifactOpen.value || props.game.itemGrowth.golden.duel
  ? null : shown.value?.snapshot ?? battleSnapshot(props.game));
const combatEffect = computed(() => ['strike','impact'].includes(combat.beat.value?.phase ?? '') ? combat.beat.value?.snapshot.effect : '');
const implement = computed(() => {
  const effect = combat.beat.value?.snapshot.effect;
  if (effect === "strike" || effect === "guard" || effect === "discern")
    return battleImplement(props.game, effect, discerned.value);
});
const awaitingDecision = computed(() => !held.value && l.value.location === 'bay' && l.value.pursuit === 'defeated');
const foeArt = computed(() =>
  visibleOpponent.value === "han" || visibleLocation.value === "bay"
    ? "/art/review-fixes/han-lizhou.webp"
    : characterArt(
        "golem",
        combat.beat.value?.phase === "impact" && combat.beat.value.enemyLost
          ? "hurt"
          : combat.beat.value?.phase === "strike"
            ? "attack"
            : "idle",
      ),
);
const revisit = computed(()=>l.value.location==='harbor' ? revisitView(props.game,'lizhao') : null);
const hotspots = computed(() =>
  visibleOpponent.value
    ? []
    : [...points.value.filter((p) => (p.id === 'friends' && l.value.location === 'harbor') || (p.id === 'furnace' && l.value.location === 'chamber') || rows.value.some((r) => r.object === p.id)), ...(revisit.value?[{id:'revisit',label:revisit.value.title,x:55,y:66}]:[])],
);
const visible = computed(() =>
  rows.value.filter((r) => r.object === selected.value),
);
watch(
  () => l.value.location,
  () => (selected.value = ""),
);
watch(
  () => rows.value.map((r) => r.object).join(","),
  () => {
    if (selected.value!=='revisit' && !(selected.value === 'friends' && l.value.location === 'harbor') && !(selected.value === 'furnace' && l.value.location === 'chamber') && !rows.value.some((r) => r.object === selected.value))
      selected.value = "";
  },
);
function send(action: LizhaoAction) {
  if (props.busy || held.value || lizhaoQuote(props.game, action).error) return;
  submitted = action.kind === "move" ? { state: props.game, move: action.move } : undefined;
  emit("act", { type: "lizhao", action });
}
const combatOptions = computed(() =>
  lizhaoMoves.map((move) => {
    const p = lizhaoExchange(props.game, move);
    return {
      id: move,
      label: l.value.duel?.kind === "han" ? { guard: "接刀稳守", strike: "趁隙反击", discern: "辨步截路" }[move] : { guard: "守势护丹", strike: "破枢反击", discern: "辨影排毒" }[
        move
      ],
      detail: p
        ? `伤害 ${p.damage} / 承伤 ${p.incoming} / 回气 ${p.healing} / 灵草 ${p.herbs}${l.value.duel?.kind === "han" ? "" : ` / 积毒 ${p.toxin}`}`
        : "",
      warning: p && l.value.duel && l.value.duel.kind !== "outer" ? mortalWarning(l.value.duel, p, 18, p.toxin >= 100) : "",
      disabled: !!lizhaoQuote(props.game, { kind: "move", move }).error,
    };
  }),
);
function move(id: string) {
  const m = lizhaoMoves.find((v) => v === id);
  if (m) send({ kind: "move", move: m });
}
const hero = computed(() =>
  characterArt(
    heroArt(props.game.social.gender, props.game.realm),
    combat.pose.value,
  ),
);
</script>
<template>
  <ArtifactScene v-if="artifactOpen || game.itemGrowth.golden.duel" :game="game" :busy="busy" @act="emit('act',$event)" @close="artifactOpen=false" @finishing="emit('finishing', $event)"/>
  <NarrativeStage v-else
    class="lizhao-stage"
    :class="{'pool-battle':visibleOpponent === 'inner'}"
    compact-inspector
    :image="image"
    :title="title"
    :goal="held ? '' : lizhaoGoal(game)"
    :stage-key="`lizhao-${visibleLocation}`"
    :hotspots="hotspots"
    :active="selected"
    :battle="!!visibleOpponent"
    :battle-inspector="false"
    @select="selected = $event"
    @close="selected = ''"
  >
    <template #world>
      <img class="lizhao-hero" decoding="sync" :src="hero" :style="{ transform: `scaleX(${characterFlip(heroArt(game.social.gender, game.realm), combat.pose.value, 1)})` }" :alt="game.name" />
      <div
        v-if="visibleOpponent === 'outer'"
        class="tide-array"
        :class="combatEffect"
        role="img"
        aria-label="分潮禁阵的三重潮纹"
      >
        <i></i><i></i><i></i><span>分潮阵眼</span>
      </div>
      <figure
        v-else-if="visibleOpponent || visibleLocation === 'bay'"
        class="lizhao-enemy"
        :class="[combatEffect, { surrendered: awaitingDecision }]"
      >
        <img
          :src="foeArt"
          :style="{ transform: `scaleX(${opponentFlip(foeArt)})` }"
          :alt="visibleOpponent ? lizhaoFoe(visibleOpponent).name : awaitingDecision ? '韩砺舟已收刀，在礁边等你发落' : '韩砺舟持刀守在礁前'"
        />
        <figcaption>
          {{ visibleOpponent ? lizhaoFoe(visibleOpponent).name : awaitingDecision ? "韩砺舟 · 已收刀" : "韩砺舟" }}
        </figcaption>
      </figure>
      <div
        v-if="combatEffect && !implement"
        :key="`effect-${combat.beat.value?.snapshot.turn}`"
        class="lizhao-exchange"
        :class="combatEffect"
        aria-hidden="true"
      ></div>
      <EquipmentCast
        v-if="implement && combat.beat.value"
        class="lizhao-implement"
        :tool="implement"
        :image="battleImplementImage(implement, game)"
        :phase="combat.beat.value.phase"
        ordinary
      />
      <figure v-if="!held && harborOutcome" class="harbor-outcome">
        <img :src="harborOutcome.prop" alt="" />
        <figcaption>{{ harborOutcome.marker }}</figcaption>
      </figure>
      <span v-if="!held && l.outerCleared && l.location === 'outer'" class="settled-cue"
        >分潮石道已开</span
      >
      <span v-if="!held && l.cleared && l.location === 'inner'" class="settled-cue"
        >药株已封瓶 · 旧丹室可通行</span
      >
      <span
        v-if="l.recipeVerified && l.location === 'chamber'"
        class="settled-cue"
        >分潮、定性药理已验证</span
      >
      <CombatBar :battle="l.duel ?? undefined"
        v-if="l.duel"
        :turn="l.duel.turn"
        :player="l.duel.hp"
        :player-max="
          foundationPower(game).hp + (l.route === 'cooperate' ? 16 : 0)
        "
        :enemy="l.duel.enemy"
        :enemy-max="lizhaoFoe(l.duel.kind).hp"
        :enemy-name="lizhaoFoe(l.duel.kind).name"
        :tell="lizhaoTell(game)"
        :options="combatOptions"
        :busy="busy"
        retreat-label="撤回港口 · 不加伤、不丢材料"
        @move="move"
        @retreat="send({ kind: 'withdraw' })"
      >
        <template #result>
          <details v-if="l.duel.kind === 'inner' && l.duel.turn" class="pool-last-round">
            <summary>上一合 · {{ l.last.split('。')[0] }}</summary>
            <p>{{ l.last.slice(l.last.indexOf('。') + 1) }}</p>
          </details>
        </template>
        <template #preparation
          ><p>
            <span v-if="l.duel.kind !== 'inner'" class="combat-receipt" role="status">{{ l.last }}</span>
            <template v-if="l.duel.kind === 'han'">气势耗尽会陨落，可在出招前撤回。</template>
            <template v-else>积毒 {{ l.duel.toxin }} / 100 ·
            {{ l.duel.kind === "outer" ? "外层败退伤势 +2，材料与已开道路保留。" : "气势耗尽或积毒100会陨落，同归于尽亦然；可出招前主动撤离。" }}
            辨影排毒开路、守势蓄力，趁开口反击。十八合仍能自持则伤退。</template>
          </p></template
        >
      </CombatBar>
    </template>
    <template #status
      ><small
        >定性辅药 {{ l.reagent }} 份 ·
        {{ l.recipeVerified ? "丹方已验证" : "丹方待验证" }}</small
      ></template
    >
    <template #notes
      ><p>
        离照洞天用于分离潮毒、稳定药性。药瓶中的辅药用于化婴丹；首通后的港口轮取每次仍需年月、工钱与排毒药。
      </p></template
    >
    <p v-if="l.duel">{{ l.last }}</p>
    <template v-else-if="!held"
      >
      <aside v-if="setback && l.location==='harbor' && (selected==='friends'||selected==='supplies')" aria-label="离照返港恢复" class="setback-note"><strong>{{setback.title}}</strong><p>{{setback.detail}}</p></aside>
      <RevisitPanel v-if="l.location==='harbor' && selected==='revisit'" :game="game" site="lizhao" :busy="busy" @act="emit('act',$event)"/>
      <AssayPanel v-if="l.location==='chamber' && selected==='furnace'" :assay="l.assay" :verified="l.recipeVerified" />
      <button v-if="l.location==='harbor' && (selected==='friends'||selected==='supplies')" @click="artifactOpen=true">旧器谱与器室侧路 · 法宝温养</button>
      <div v-for="row in visible" :key="row.id" class="lizhao-choice">
        <button :disabled="busy || !row.available" @click="send(row.action)">
          {{ row.label.split(" · ")[0] }}</button
        >
        <small v-if="row.label.includes(' · ')" class="action-detail">{{ row.label.split(' · ').slice(1).join(' · ') }}</small>
        <small class="action-cost">{{ [row.months ? `${row.months}月` : '不耗年月', row.quote.stones ? `灵石 ${row.quote.stones}` : '', row.quote.herbs ? `灵草 ${row.quote.herbs}` : ''].filter(Boolean).join(' · ') }}</small>
        <p v-if="row.error">{{ row.error }}</p>
      </div><details v-if="l.last" class="past-response"><summary>回看刚才的经过</summary><p>{{ l.last }}</p></details></template
    >
  </NarrativeStage>
</template>
<style scoped>
.lizhao-stage { anchor-scope: --caster, --foe; }
.setback-note { border-left: 3px solid #baaa7b; padding: 8px 12px; margin: 8px 0; background: #cbb77e12; }
.action-detail, .action-cost { display: block; margin: 4px 0; }
.past-response summary { cursor: pointer; }
.combat-receipt {
  display: block;
  margin-bottom: 4px;
}
.lizhao-hero {
  anchor-name: --caster;
  position: absolute;
  left: 23%;
  bottom: 15%;
  height: 45%;
  width: 19%;
  object-fit: contain;
  object-position: center bottom;
  filter: drop-shadow(0 12px 10px #0009);
}
.lizhao-enemy {
  anchor-name: --foe;
  position: absolute;
  left: 49%;
  bottom: 28%;
  width: 26%;
  height: 46%;
  margin: 0;
  text-align: center;
  filter: drop-shadow(0 12px 10px #0009);
}
.lizhao-enemy img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom;
}
.lizhao-enemy.surrendered { transform: translate(6%, 3%) scale(.95); }
.lizhao-enemy figcaption {
  position: absolute;
  bottom: 0;
  left: 15%;
  right: 15%;
  padding: 5px;
  background: #182e27df;
  color: #f3dfb4;
  font-size: 13px;
}
.lizhao-enemy.strike {
  animation: foe-recoil 0.65s ease-out;
}
.lizhao-enemy.guard,
.lizhao-enemy.discern {
  animation: foe-advance 0.65s ease-out;
}
.tide-array {
  anchor-name: --foe;
  position: absolute;
  left: 49%;
  bottom: 30%;
  width: 26%;
  height: 40%;
  color: #abd8d6;
}
.tide-array i {
  position: absolute;
  inset: 10%;
  border: 5px double currentColor;
  border-radius: 50%;
  transform: rotateX(30deg);
  box-shadow:
    0 0 22px #a7ddd666,
    inset 0 0 25px #a7ddd644;
}
.tide-array i + i {
  inset: 24%;
  transform: rotate(25deg);
  border-radius: 20%;
}
.tide-array i + i + i {
  inset: 36%;
  transform: rotate(45deg);
  border-radius: 10%;
}
.tide-array span {
  position: absolute;
  bottom: 0;
  width: 100%;
  text-align: center;
  background: #182e27df;
  padding: 5px;
  font-size: 13px;
}
.tide-array.discern {
  color: #dcca84;
}
.tide-array.strike {
  animation: foe-recoil 0.65s ease-out;
}
.lizhao-exchange {
  position: absolute;
  left: 30%;
  bottom: 35%;
  width: 33%;
  height: 25%;
  border-top: 3px solid #ebd299;
  transform: rotate(-15deg);
  animation: exchange-fade 0.7s both;
  filter: drop-shadow(0 0 8px #eed69b);
}
.lizhao-exchange.guard {
  left: 25%;
  width: 17%;
  height: 32%;
  border: 3px double #b1e7d0;
  border-radius: 50%;
  transform: none;
}
.lizhao-exchange.discern {
  border-top-style: dashed;
  border-color: #b6dfe5;
}
.lizhao-stage.in-combat .lizhao-hero {
  bottom: 28%;
}
.lizhao-implement { --cast-left: 32.5%; --cast-right: 38%; --cast-top: 28%; --cast-bottom: 28%; --held-tool-y: 43%; }
.lizhao-stage :deep(.combat-bar p) {
  font-size: 12px;
  line-height: 1.5;
  margin: 6px 0;
}
@keyframes foe-recoil {
  35% {
    transform: translateX(12px);
    filter: brightness(1.4);
  }
  100% {
    transform: none;
  }
}
@keyframes foe-advance {
  40% {
    transform: translateX(-12px);
  }
  100% {
    transform: none;
  }
}
@keyframes exchange-fade {
  0% {
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .lizhao-enemy,
  .tide-array,
  .lizhao-exchange {
    animation: none !important;
  }
  .lizhao-exchange {
    display: none;
  }
}
.harbor-outcome { position: absolute; left: 15%; top: 39%; margin: 0; pointer-events: none; text-align: center; }
.harbor-outcome img { display: block; width: clamp(40px, 5vw, 76px); margin: auto; }
.harbor-outcome figcaption { background: #16261de6; color: #fff2c9; padding: 3px 7px; font-size: .8rem; }
.settled-cue {
  position: absolute;
  left: 34%;
  top: 43%;
  padding: 10px 18px;
  background: #163d2be6;
  border: 1px solid #bba363;
  color: #fff2c9;
}
.lizhao-choice {
  display: grid;
  gap: 5px;
  margin-bottom: 16px;
}
.lizhao-choice p {
  margin: 0;
}
.lizhao-choice button {
  text-align: left;
}
.lizhao-choice small {
  font-size: 12px;
}
@media (min-width: 901px) and (max-height: 800px) {
  .lizhao-stage.in-combat .lizhao-hero,
  .lizhao-stage.in-combat .lizhao-enemy {
    bottom: 34%;
    height: 42%;
  }
  .lizhao-implement { --cast-top: 24%; --cast-bottom: 34%; }
}
@media (max-width: 900px) {
  .lizhao-hero {
    height: 34%;
    bottom: 29%;
    left: 14%;
  }
  .lizhao-enemy {
    bottom: 47%;
    left: 48%;
    font-size: 13px;
  }
  .lizhao-implement { --cast-left: 23.5%; }
  .settled-cue {
    left: 20%;
    top: 44%;
    font-size: 12px;
  }
}
@media (min-width: 1100px) {
  .pool-battle :deep(.combat-bar) { left: 52%; right: 2%; bottom: 4%; max-height: 75%; overflow-y: auto; }
  .pool-battle :deep(.combat-commands) { grid-template-columns: repeat(2, minmax(0,1fr)); }
  .pool-battle .lizhao-hero { left: 7%; bottom: 14%; height: 44%; }
  .pool-battle .lizhao-enemy { left: 28%; bottom: 14%; width: 20%; height: 44%; }
  .pool-battle .lizhao-exchange { left: 18%; width: 22%; }
  .pool-battle .lizhao-implement { --cast-left: 16.5%; --cast-right: 62%; }
}
.pool-last-round summary { cursor: pointer; color:#e2c991; }
</style>
