<script setup lang="ts">
import { craneIntent } from "./star-recovery";
import { duelCast } from "../combat/duel";
import { heroCast } from "../scene2d/combat/hero-forms";
import TechniqueTrace from "../scene2d/combat/TechniqueTrace.vue";
import { cordCost } from "./hearing/record";
import { returnBeat, returnLine } from "./star-return";
import StarTide from "./StarTide.vue";
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import { isChainArt, moves, orderReason, type CombatArt, type Move, type SpiritOrder } from "../combat";
import { gameArts } from "../combat/game";
import { artImplement } from "../scene2d/combat/artifact-effects";
import AutoDuel from "../scene2d/combat/AutoDuel.vue";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import { provideBattleTempo, useBattleTempo } from "../scene2d/combat/battle-tempo";
import type { CombatOption } from "../scene2d/combat/CombatBar.vue";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { characterArt, characterFlip, heroArt, heroBattlePose } from "../presentation/art";
import SpiritOrderPicker from "../scene2d/combat/SpiritOrderPicker.vue";
import EquipmentCast from "../scene2d/combat/EquipmentCast.vue";
import { battleImplement, battleImplementImage } from "../scene2d/combat/battle-implement";
import BattleSettlement from '../scene2d/combat/BattleSettlement.vue';
import { splitExchangeReport } from '../scene2d/combat/exchange-report';
import type { journeyBattleReceipt } from './battle-aftermath';
import {
  starArtContext,
  starTell,
  starExchange,
  starError,
  needsEye,
  litEye,
  type StarAction,
  type StarFight,
} from "./star-recovery";
const props = defineProps<{ game: State; busy: boolean; finish?: { fight: StarFight; move?: Move; art?: CombatArt; target?: StarAction["target"] }; outcome?: ReturnType<typeof journeyBattleReceipt> }>();
const emit = defineEmits<{
  act: [{ type: "nascentJourney"; action: StarAction }];
  continue: [];
}>();
const activeFight = computed(() => props.game.nascentJourney.starRecovery?.fight);
const fight = computed(() => activeFight.value ?? props.finish!.fight);
const crane = computed(() => craneIntent(fight.value));
const committed = ref<ReturnType<typeof craneIntent>>();
const target = ref<"near" | "far">();
const catchLine = ref(false);
const line = computed(() => returnLine(props.game, fight.value));
const reversal = computed(() => returnBeat(props.game, fight.value, catchLine.value));
function changeLine() {
  if (props.busy) return;
  target.value = undefined;
  catchLine.value = !catchLine.value;
}
const order = ref<SpiritOrder>("rest");
const actor = computed(() => heroArt(props.game));
const exchange = useActorPlayback<Move>();
const tempo = useBattleTempo() ?? provideBattleTempo();
const exchangeMs = ref(560);
watch(() => props.game, () => { exchangeMs.value = 560 / (tempo.rate.value || 1); });
const autoOpen = ref(false);
const autoBattle = computed(() => {
  const f = activeFight.value;
  if (f?.mode !== "spar") return;
  return autoBattleContext(props.game, "star-spar", f.previous ?? "none", f.turn % 3 === 2);
});
const arts = computed(() => {
  const f = activeFight.value;
  return f ? gameArts(starArtContext(props.game, f)) : [];
});
const autoOptions = computed((): CombatOption[] => {
  const f = activeFight.value;
  if (f?.mode !== "spar") return [];
  const orderError = orderReason(f.spirit, order.value, props.game.nascentJourney.growth.cultivation, false);
  const basic = Object.entries(moves).map(([move, name]) => ({
    move: move as Move, name, id: undefined, hint: "", error: "",
  }));
  return [...basic, ...arts.value].map(({ move, name, id: art, hint, error }): CombatOption => {
    const option = { id: art ?? move, label: name, category: art ? "art" as const : undefined };
    if (orderError || error) return { ...option, disabled: true, detail: orderError || error };
    const p = starExchange(props.game, f, { move, order: order.value, art });
    return {
      ...option, detail: hint,
      forecast: {
        damage: Math.min(f.shell, p.damage), incoming: p.hit, healing: p.guardHeal, herbs: p.herbs,
        outcome: !p.afterHit ? "loss" : p.damage >= f.shell ? "win" : "ongoing",
      },
    };
  });
});
const artOptions = computed(() => autoOptions.value.filter(o => o.category === "art"));
watch(exchange.frame, value => { tempo.playing.value = !!value; });
let chosen: Move | undefined;
const casting = ref<CombatArt>();
const displayedMove = computed(() => props.outcome ? undefined : props.finish?.move ?? exchange.frame.value ?? undefined);
const bodyCast = computed(() => fight.value.mode === "spar" && displayedMove.value
  ? heroCast(displayedMove.value, props.finish?.art ?? casting.value, props.game) : undefined);
const implement = computed(() => {
  if (fight.value.mode !== "spar" || !displayedMove.value) return;
  const art = props.finish?.art ?? casting.value;
  return (art && artImplement(art)) ?? battleImplement(props.game, displayedMove.value);
});
const pose = computed(() => displayedMove.value ? heroBattlePose(displayedMove.value) : "guard");
const step = computed(() => fight.value.step);
const report = computed(() => {
  const note = props.game.nascentJourney.note;
  if (fight.value.mode !== 'recovery' || !note.includes('本体受冲 ')) return null;
  return splitExchangeReport(note, note.includes('回纹偏去 ') ? '回纹偏去 ' : '本体受冲 ');
});
const phase = computed(() =>
  fight.value.mode === "spar"
    ? "守桥云鹤"
    : step.value < 3
      ? "入墟 · 东桥回流"
      : step.value < 6
        ? "异位 · 隔山换眼"
        : "收回 · 归索与侧天",
);
watch(
  () => activeFight.value?.turn,
  (next, previous) => {
    if (chosen && next === (previous ?? -2) + 1 && tempo.rate.value)
      exchange.play([{value:chosen, durationMs:exchangeMs.value}]);
    chosen = undefined;
    order.value = "rest";
    catchLine.value = false;
    target.value = undefined;
  },
);
function act(action: StarAction) {
  if (!props.busy) emit("act", { type: "nascentJourney", action });
}
function selectMove(id: string) {
  const option = autoOptions.value.find(o => o.id === id && !o.disabled);
  if (!option) return;
  const art = arts.value.find(a => a.id === id);
  if (art) body(art.move, art.id);
  else body(id as Move);
}
function body(move: Move, art?: CombatArt) {
  if (props.busy) return;
  committed.value = crane.value;
  chosen = move;
  casting.value = art;
  act({
    kind: "starTurn",
    ...(art ? { art } : {}),
    move,
    order: order.value,
    ...(catchLine.value ? { catchLine: true } : {}),
    ...(needsEye(fight.value) ? { target: target.value } : {}),
  });
}
import {useTraining} from "../scene2d/combat/training";
const training=useTraining();
</script>
<template>
  <section class="star-bridge" :class="{sparring:fight.mode === 'spar', reading:needsEye(fight)}" :data-exchange="displayedMove" aria-label="回星墟回收试验">
    <header>
      <h2>回星墟 · {{ phase }}</h2>
      <span v-if="!finish"
        >第 {{ fight.turn + 1 }} 合　气势 {{ fight.hp }}/{{ fight.maxHp }}</span
      >
    </header>
    <StarTide v-if="needsEye(fight)" :step="step" :tide="reversal?.eye ?? litEye(fight)" :reversed="!!reversal" />
    <div
      v-else-if="fight.mode === 'recovery'"
      class="sky-eyes"
      :data-phase="Math.floor(step / 3)"
      aria-hidden="true"
    >
      <i /><i /><i />
    </div>
    <p class="condition" v-if="!finish && fight.mode === 'recovery'">
      归索 {{ fight.stability }} 刻 ·
      {{
        step < 3
          ? "旧铜环尚未钉牢"
          : step < 6
            ? "北桥已留标"
            : "当代观测已系在绳上"
      }}
      {{ fight.carried ? " · 侧盘随身" : "" }}
    </p>
    <p class="condition" v-else-if="!finish">云鹤气势 {{ fight.shell }} / 145
      <span v-if="crane"> · 枢能 {{ crane.pools.mana }}/{{ crane.style.mana }} · 阵纹 {{ crane.pools.focus }}/{{ crane.style.focus }} · 灵力 {{ crane.pools.playerMana }}</span>
    </p>
    <div v-if="bodyCast" :key="fight.turn" class="bridge-body" :style="{ '--beat-time': exchangeMs+'ms' }">
      <TechniqueTrace side="player" :cast="bodyCast" phase="single" />
    </div>
    <img
      class="bridge-body"
      :src="characterArt(actor, pose)"
      :style="{transform: `scaleX(${characterFlip(actor,pose,1)})`}"
      alt="本体守在桥头稳石"
    />
    <img
      v-if="fight.mode === 'recovery'"
      class="bridge-soul"
      :class="finish?.target ?? target"
      :src="characterArt(actor, 'guard')"
      :style="{transform: `scaleX(${characterFlip(actor,'guard',1)})`}"
      alt="分出的神念移向观测盘"
    />
    <div v-else class="bridge-warden" :data-exchange="displayedMove" :style="{ '--thrust-ms': exchangeMs+'ms' }">
      <div v-if="displayedMove && committed" :key="fight.turn" class="crane-pulse" :data-tactic="committed.tactic">
        <b>{{ committed.skill.name }}</b>
      </div>
      <img src="/art/puppets/star-crane.webp" alt="云鹤在断桥上举槊" />
      <TechniqueTrace v-if="displayedMove && committed" :key="'trace-' + fight.turn" side="enemy"
        :cast="duelCast(committed)" phase="single" :style="{ '--beat-time': exchangeMs+'ms' }" />

    </div>
    <EquipmentCast
      v-if="implement"
      :key="fight.turn"
      class="bridge-implement"
      :tool="implement"
      :image="battleImplementImage(implement, game)"
      phase="strike"
      ordinary
    />
    <AutoDuel v-if="autoOpen && autoBattle && !finish" v-bind="autoBattle" :options="autoOptions"
      :player="fight.hp" :player-max="fight.maxHp" :turn="fight.turn" :enemy="fight.shell" :enemy-max="145"
      enemy-name="守桥云鹤" :tell="starTell(fight)" :busy="busy"
      @move="selectMove" @manual="autoOpen = false" />
    <aside v-else-if="!finish">
      <p class="tell"><strong v-if="crane">{{ crane.skill.name }} · </strong>{{ starTell(fight, game, catchLine) }}</p>
      <div v-if="line" class="old-line">
        <button type="button" :aria-pressed="catchLine" :disabled="busy || fight.stability <= line.cost + 1" @click="changeLine">
          {{ catchLine ? "松手循原流" : line.title }}
        </button>
        <span>{{ line.clue }}<small>{{ fight.stability <= line.cost + 1 ? "余索不够逆引。" : "逆引成功另放归索 " + line.cost + " 刻，借暗潮减轻本体受冲。" }}</small></span>
      </div>
      <p v-if="report?.lead" class="star-contact" role="status">{{ report.lead }}</p>
      <SpiritOrderPicker
        v-model="order"
        :disabled="busy"
        :pool="fight.spirit"
        :growth="game.nascentJourney.growth.cultivation"
        :site="fight.mode === 'recovery'"
      />
      <div class="eyes" v-if="needsEye(fight)">
        <button
          v-for="eye in ['near', 'far'] as const"
          :key="eye"
          :data-star-eye="eye"
          :disabled="busy"
          :aria-pressed="target === eye"
          @click="target = eye"
        >
          {{ eye === "near" ? "踏近盘" : "渡远盘" }}
        </button>
      </div>
      <p v-if="needsEye(fight) && !target" class="eye-hint">先选近盘或远盘，分念落定后，本体即可出招。</p>
      <div class="body">
        <button v-if="autoBattle" :disabled="busy" @click="autoOpen = true">自动斗法</button>
        <button
          v-for="(name, id) in moves"
          :key="id"
          :data-star-move="id"
          :disabled="
            busy ||
            (needsEye(fight) && !target) ||
            !!orderReason(
              fight.spirit,
              order,
              game.nascentJourney.growth.cultivation,
              fight.mode === 'recovery',
            )
          "
          @click="body(id)"
        >
          {{ name
          }}{{
            id === "guard" && game.journey.main === "spring" && game.herbs
              ? " · 续息耗草1"
              : ""
          }}
        </button>
        <button
          v-if="step === 6 && !fight.carried"
          :disabled="busy || !!starError(game.nascentJourney, 'starSide')"
          @click="act({ kind: 'starSide' })"
        >
          多测侧天 · 归索减{{cordCost(game.nascentJourney)}}刻</button
        ><button :disabled="busy" @click="act({ kind: 'leaveStar' })">
          {{ step >= 6 ? "舍侧盘急撤 · 伤势 +1" : "沿绳退回" }}
        </button>
      </div>
      <div v-if="artOptions.length" class="spar-arts" aria-label="功法与御器">
        <button v-for="option in artOptions" :key="option.id" :class="{ linked: option.label.includes(' · ') }" :title="option.detail"
          :disabled="busy || option.disabled" @click="selectMove(option.id)">
          <span v-if="isChainArt(option.id)" class="chain">接招 · </span>{{ option.label }}
          <small v-if="training && option.forecast">
            削势 {{ option.forecast.damage }} · 受冲 {{ option.forecast.incoming }}
            <template v-if="option.forecast.herbs"> · 耗草 {{ option.forecast.herbs }}</template>
            <template v-if="option.forecast.healing"> · 回气 {{ option.forecast.healing }}</template>
          </small>
          <small v-else-if="!training && option.forecast?.herbs">耗草 {{option.forecast.herbs}}</small>
          <small v-else>{{ option.detail }}</small>
        </button>
      </div>
      <details v-if="report?.lead"><summary>本合结算</summary><p>{{ report.rest }}</p></details>
      <p v-else role="status">{{ game.nascentJourney.note }}</p>
    </aside>
    <BattleSettlement v-if="outcome" :receipt="outcome" next-label="回到炉台" @continue="emit('continue')"/>
  </section>
</template>
<style scoped>
.star-bridge {
  position: relative;
  min-height: 440px;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #ecf5f1;
  background:
    linear-gradient(180deg, #0b151f77, transparent 36%, #101f27e6 85%),
    url("/art/nascent-journey/cloud-forge.webp") center/cover;
  border-radius: 12px;
  overflow: hidden;
}
.star-bridge:not(.sparring) {
  min-height: max(440px, calc(100dvh - 134px));
}
.star-bridge header,
.star-bridge aside,
.condition {
  padding: 10px 20px;
}
.star-bridge h2,
.star-bridge p {
  margin: 4px 0;
}
.condition {
  align-self: flex-start;
  background: #172a34dd;
}
.star-bridge aside {
  background: #0d1e25eb;
}
.tell {
  font-size: 16px;
}
.star-contact { border-left:2px solid #b4aa79; padding-left:10px; }
.eyes {
  display: flex;
  gap: 8px;
  margin: 5px 0;
}
.eyes [aria-pressed="true"] {
  outline: 2px solid #e6cd9e;
}
.body {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.spar-arts { display:grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap:6px; margin-block:8px; }
.spar-arts .chain { color:#a8efea; }
.spar-arts button.linked:enabled { color:#ffe499; border-color:#e3bc65; box-shadow:inset 0 0 12px #ffce661e; }
.spar-arts small { display:block; font-size:12px; color:#edddb1; }
.spar-arts button, .body button {
  padding: 7px 10px;
}
.star-bridge [role="status"] {
  font-size: 13px;
}
.sky-eyes {
  position: absolute;
  inset: 0;
  z-index: -1;
}
.sky-eyes i {
  position: absolute;
  top: 36%;
  left: 23%;
  width: 17px;
  height: 17px;
  border: 2px solid #c1e9e9;
  border-radius: 50%;
  box-shadow: 0 0 26px #c4e8e4;
}
.sky-eyes i:nth-child(2) {
  left: 54%;
  top: 25%;
}
.sky-eyes i:nth-child(3) {
  left: 82%;
  top: 35%;
}
.sky-eyes[data-phase="0"] i:first-child,
.sky-eyes[data-phase="1"] i:nth-child(2),
.sky-eyes[data-phase="2"] i:last-child {
  background: #e8ca91;
  box-shadow: 0 0 35px 8px #f5daba;
}
.star-bridge {
  box-sizing: border-box;
  height: 100%;
  padding: clamp(90px, 15vh, 140px) clamp(16px, 5vw, 75px)
    clamp(78px, 11vh, 110px);
}
.star-bridge aside {
  width: min(720px, 100%);
  align-self: center;
  box-sizing: border-box;
  border-radius: 6px;
}
.star-bridge header,
.condition {
  align-self: center;
}
.star-bridge header {
  background: #142935c9;
  border-radius: 6px;
}
.sky-eyes i {
  top: 48%;
}
.sky-eyes i:nth-child(2) {
  top: 33%;
}
.sky-eyes i:nth-child(3) {
  top: 43%;
}
@media (max-height: 720px) {
  .star-bridge {
    padding: 84px 18px 65px;
  }
  .star-bridge header {
    padding: 5px 12px;
  }
  .star-bridge aside {
    padding: 6px 15px;
  }
}
.star-bridge button,
.star-bridge :deep(.spirit-orders button) {
  background: #253e42;
  color: #f3edda;
  border: 1px solid #99af9e;
  border-radius: 3px;
}
.star-bridge button[aria-pressed="true"],
.star-bridge :deep(button[aria-pressed="true"]) {
  background: #695738;
  color: white;
}
.star-bridge :deep(button:disabled) {
  background: #233238;
  color: #b6c1bc;
  opacity: 0.72;
}
.star-bridge header {
  display: grid;
  justify-items: center;
  gap: 3px;
}
.eyes button {
  position: absolute;
  top: 44%;
  padding: 9px 15px;
  left: 19.5%;
  transform: translateX(-50%);
}
.eyes button[data-star-eye="far"] {
  left: 80.5%;
  top: 37%;
}
@media (max-width: 1024px) {
  .eyes button { position: static; transform:none; }
}
.bridge-body,
.bridge-soul,
.bridge-warden {
  position: absolute;
  pointer-events: none;
  object-fit: contain;
  z-index: -1;
}
.bridge-body {
  width: 11%;
  height: 23%;
  left: clamp(3%, calc(50% - 560px), 15%);
  top: 41%;
}
.bridge-soul {
  width: 8%;
  height: 14%;
  left: 35%;
  top: 33%;
  opacity: 0.76;
  filter: drop-shadow(0 0 6px #d9faf5);
  transition:
    left 0.4s,
    top 0.4s;
}
.bridge-soul.near {
  left: 15.5%;
  top: 25.5%;
}
.bridge-soul.far {
  left: 76.5%;
  top: 18%;
}
.star-bridge.reading { padding:clamp(14px,3vh,36px) 12px clamp(20px,4vh,48px); }
.reading header { display:flex; flex-wrap:wrap; justify-content:center; gap:5px 22px; min-height:0; height:auto; }
.reading .condition { margin:4px auto auto; padding:4px 12px; }
.reading .bridge-soul:not(.near,.far) { top:27%; }
.reading .bridge-body { left:4%; }
.reading aside { width:min(720px,52vw); max-height:60%; overflow:auto; }
@media(max-width:1024px) {
  .reading aside { width:100%; }
  .reading header h2 { font-size:16px; }
}
.bridge-warden {
  left: 65%;
  top: 29%;
  width: 15%;
  height: 32%;
}
.bridge-warden img { width:100%; height:100%; object-fit:contain; }

.crane-pulse { position:absolute; inset:8% 0; color:#ffcf82; text-align:center; z-index:1; }
.crane-pulse b { position:relative; top:-1.6em; text-shadow:0 2px 4px #1d0c01; }
.crane-pulse::after { content:""; position:absolute; inset:0; margin:auto; width:85%; aspect-ratio:1; border:5px double currentColor;
  outline:3px dashed currentColor; outline-offset:5px; border-radius:50%; box-shadow:0 0 20px #f80a; }
.crane-pulse[data-tactic="rest"] {color:#adfaff}
.crane-pulse[data-tactic="finish"] {color:#ff9857}
@media (prefers-reduced-motion:no-preference) {
  .crane-pulse::after { animation:crane-gear var(--thrust-ms,560ms) ease-out both; }
}
@keyframes crane-gear {from{scale:.25} to{scale:1.3;rotate:100deg;opacity:0}}
.bridge-warden[data-exchange]:not(:has([data-tactic="rest"])) img {animation:bridge-thrust var(--thrust-ms,560ms) ease-out both;}
.bridge-implement { --cast-left:20.5%; --cast-right:27.5%; --cast-top:37%; --cast-bottom:36%; z-index:-1; }
@keyframes bridge-thrust {35%{transform:translateX(-12%) rotate(-6deg);} 72%{transform:rotate(3deg);}}
.old-line { display:flex; align-items:center; gap:10px; color:#e7d8ae; font-size:14px; }
.old-line button { padding:7px 9px; flex:none; }
.old-line small { display:block; color:#bbe3d9; font-size:13px; }
.eye-hint { color: #ebd8b1; font-size: 13px; }
@media (min-width:901px) {
  .star-bridge.sparring {align-items:flex-start;justify-content:flex-start;padding:28px 5%;min-height:460px;}
  .sparring header,.sparring .condition {align-self:flex-start;}
  .sparring aside {position:absolute;right:2%;bottom:7%;width:35%;max-height:78%;overflow:auto;}
  .sparring .bridge-body {left:10%;top:35%;width:16%;height:42%;}
  .sparring .bridge-warden {left:41%;top:28%;width:18%;height:48%;}
  .bridge-implement { --cast-left:18%; --cast-right:50%; --cast-top:35%; --cast-bottom:23%; }
}
@media (prefers-reduced-motion: reduce) {
  .bridge-implement { display:none; }
  .bridge-warden[data-exchange] img { animation: none !important; }
  .bridge-soul {
    transition: none;
  }
}
</style>
