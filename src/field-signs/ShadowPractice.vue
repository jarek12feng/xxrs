<script setup lang="ts">
import ShadowImprint from "./ShadowImprint.vue";
import RivalFrames from "../scene2d/combat/RivalFrames.vue";
import ShadowFinish from "../scene2d/combat/ShadowFinish.vue";
import CombatAccent from "../scene2d/combat/CombatAccent.vue";
import { combatArts, moves as moveNames, type CombatArt, type Move } from "../combat";
import GearReport from "../feedback/GearReport.vue";
import { gearImpact, type GearImpact } from "../feedback/gear-impact";
import { usePracticeScore } from "../presentation/practice-score";
import ShadowPledge from "./ShadowPledge.vue";
import ShadowGoals from "./ShadowGoals.vue";
import { goalsFor, goalResult, goalReward, type ShadowGoal } from "./shadow-goal";
import RivalField from "./RivalField.vue";
import { computed, inject, ref, shallowRef } from "vue";
import { realmSoundKey } from "../presentation/realm-effects";
const playImpact = inject(realmSoundKey, undefined);
import type { State, Intent } from "../world";
import { isMaster, masters } from "./masters";
import { actorAppearance, heroArt } from "../presentation/art";
import { shadows, hasFaced, type Shadow } from "./shadow-record";
import {
  shadowArt,
  openShadow,
  canRehearse,
  shadowOptions,
  shadowStroke,
  shadowBeat,
  opponents,
  type Bout,
  type Stroke,
} from "./shadow-duel";
import { formReading } from "./reading";

const props = defineProps<{ game: State; busy: boolean; entryLabel?: string }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const panel = ref<HTMLDialogElement>();
const available = computed(() => (canRehearse(props.game) ? shadows.filter((k) => hasFaced(props.game, k)) : []));
const archive = ref(false);
const realmOf = (id: Shadow) => isMaster(id) ? masters[id].realm : 0;
const current = (id: Shadow) => realmOf(id) === props.game.realm;
const older = computed(() => available.value.some(id => !current(id)));
const displayed = computed(() => available.value.filter(id => current(id) !== archive.value));
const r = shallowRef<Bout>();
const gear = shallowRef<GearImpact>();
const priorBest = ref<number>();
const path: Stroke[] = [];
// Only a lost practice can be rewound. Keep the original prefix for command verification.
const retry = shallowRef<{ before: Bout; gear?: GearImpact }>();
function rewind() {
  if (props.busy || !retry.value || r.value?.outcome !== "loss") return;
  const { before, gear: priorGear } = retry.value;
  path.length = before.battle.turn;
  settleCast();
  r.value = { ...before, cast: undefined };
  gear.value = priorGear;
  retry.value = undefined;
}
const commits:number[] = [];
const armed = ref(false);
const replay = ref(false);
const prize = ref("");
const reward = {
  raider: "筑基再入古阵，可辨出石影真身，腾身抢攻。",
  badger: "再赴药谷，可牵根搭桥过逆流。",
  python: "金丹入外府，可借石槽分潮起势。",
};
const master = computed(() => (r.value && isMaster(r.value.foe) ? masters[r.value.foe] : undefined));
const lesson = computed(() => {
  const foe = r.value?.foe;
  if (!foe) return "";
  return isMaster(foe) ? masters[foe].reward : reward[foe];
});
const late = computed(() => r.value?.hard && master.value && r.value.battle.enemy * 2 <= r.value.battle.maxEnemy!);
const sounding = shallowRef<Bout>();
const castingName = computed(() => {
  const cast = sounding.value?.cast;
  if (cast?.art) return combatArts[cast.art].name;
  const move = sounding.value?.previous;
  return move === "strike" || move === "discern" || move === "guard" ? moveNames[move] : "";
});
const winding = shallowRef<Bout>();
function settleCast() {
  winding.value = undefined;
  sounding.value = undefined;
}
usePracticeScore(() => {
  const bout = r.value?.outcome === "ongoing" ? r.value : r.value && sounding.value;
  if (!bout) return;
  return { battle: bout.battle, danger: !!late.value, practice: true,
    ferry: bout.challenge?.goal === "escort" && (bout.foe === "seal" || bout.foe === "gu") };
});
const beat = computed(() => (r.value && r.value.outcome === "ongoing" ? shadowBeat(r.value) : undefined));
const record = computed(() => r.value && props.game.qiJourney.shadows?.[r.value.foe]);
const insight = computed(() => formReading(props.game, props.game.journey.equipped ?? ""));
const moves = computed(() => (r.value && r.value.outcome === "ongoing" ? shadowOptions(props.game, r.value) : []));
const hero = computed(() =>
  actorAppearance(
    heroArt(props.game),
    !sounding.value ? "idle" : winding.value && (sounding.value.cast?.art || sounding.value.cast?.high)
      ? "guard" : sounding.value.previous === "strike" ? "attack" : "guard",
    1,
  ),
);
const improved = computed(
  () =>
    r.value?.outcome === "win" && r.value.hard && (r.value.challenge ?
       !goalResult(r.value) && !record.value?.vows?.some(v => v.goal === r.value?.challenge?.goal) :
       (!record.value?.best || record.value.best > r.value.battle.turn)),
);

function start(foe: Shadow, hard: boolean, goal?:ShadowGoal) {
  retry.value = undefined;
  commits.length = 0;
  armed.value = false;
  replay.value = !!goal && !!props.game.qiJourney.shadows?.[foe]?.vows?.some(v=>v.goal===goal);
  prize.value = isMaster(foe) ? goalReward(props.game, foe).label : "";
  path.length = 0;
  gear.value = undefined;
  priorBest.value = hard ? props.game.qiJourney.shadows?.[foe]?.best : undefined;
  settleCast();
  r.value = openShadow(props.game, foe, hard, goal);
}
function changeEra(old: boolean) {
  const foe = available.value.filter(id => current(id) !== old).at(-1);
  if (!foe || props.busy) return;
  archive.value = old;
  start(foe, isMaster(foe));
}
function show() {
  changeEra(false);
  panel.value?.showModal();
}
function submit() {
  if (!r.value || props.busy || !improved.value) return;
  emit("act", { type: "shadowDuel", action: { foe: r.value.foe, strokes: [...path], ...(r.value.challenge ? {goal:r.value.challenge.goal, commits:[...commits]} : {}) } });
}
function hit(id: Stroke) {
  if (!r.value || props.busy) return;
  const before = r.value;
  const next = shadowStroke(props.game, before, id, armed.value);
  if (!next?.exchange) return;
  if (before.hard && !before.challenge && !next.answered && !retry.value)
    retry.value = { before, gear: gear.value };
  const art = Object.hasOwn(combatArts, id) ? id as CombatArt : undefined;
  gear.value = gearImpact(props.game, next.exchange, art,
    (state, basic) => shadowStroke(state, before, basic ? next.previous as Move : id, armed.value)?.exchange,
    gear.value);
  if (armed.value) commits.push(before.battle.turn);
  armed.value = false;
  path.push(id);
  winding.value = before;
  sounding.value = next;
  r.value = next;
  if ((before.foe === "seal" || before.foe === "gu") && next.challenge?.goal === "escort" &&
      next.challenge.count > (before.challenge?.count ?? 0)) playImpact?.(next.challenge.count >= 2 ? "boat-home" : "ward-cord");
  if (improved.value) submit();
}
</script>

<template>
  <button v-if="available.length" :class="{ 'opening-outing': !entryLabel }" type="button" :disabled="busy" @click="show">
    {{ entryLabel || (game.realm ? "阵影试招 · 同境问招" : "阵影试招 · 再战旧敌") }}
  </button>
  <Teleport to="body">
    <dialog ref="panel" class="shadow-practice" aria-label="洞府阵影试招" @keydown.stop @close="settleCast(); r = undefined">
      <template v-if="r">
        <header>
          <button
            v-for="id in displayed"
            :key="id"
            :disabled="busy"
            :aria-pressed="id === r.foe"
            @click="start(id, isMaster(id))"
          >
            {{ archive ? ["炼气", "筑基", "金丹"][realmOf(id)] + " · " : "" }}{{ opponents[id].name }}
          </button>
          <button v-if="older" :disabled="busy" @click="changeEra(!archive)">
            {{ archive ? "回到同境" : "追忆旧境" }}
          </button>
          <button class="leave" @click="panel?.close()">收阵　×</button>
        </header>
        <div class="ground" :class="{ late, crossing:r.challenge?.goal==='escort' && (r.foe==='seal'||r.foe==='gu') }" :data-opponent="r.foe" :data-result="r.outcome">
          <div class="health">
            <span
              >{{ game.name }}　{{ (winding || r).battle.hp }} / {{ r.battle.maxHp
              }}<meter :value="(winding || r).battle.hp" :max="r.battle.maxHp"
            /></span>
            <span
              >{{ r.hard ? (late ? "变势" : "变招") : master ? "拆招" : "旧招" }} · {{ opponents[r.foe].name }}　{{
                (winding || r).battle.enemy
              }}
              / {{ r.battle.maxEnemy }}<meter :value="(winding || r).battle.enemy" :max="r.battle.maxEnemy"
            /></span>
          </div>
          <div class="omen" v-if="master && r.outcome === 'ongoing' && !sounding?.cast?.high">
            <span
              >{{ ["", "筑基", "金丹", "元婴"][master.realm] }} ·
              {{ game.realm > master.realm ? "旧境重临" : late ? "后阵" : r.hard ? "试锋" : "拆招" }}</span
            >
            <b>{{ beat?.title }}</b>
          </div>
          <ShadowPledge v-if="r.challenge" :boat="r.foe==='seal' || r.foe==='gu'" :trial="r.challenge" :armed="armed"
            :failed="r.outcome !== 'ongoing' && !!goalResult(r)" />
          <div class="fighter" :key="r.battle.turn" :class="{ moving: sounding, casting: r.cast?.art || r.cast?.high }">
            <img :src="hero.src" alt="" :style="{ transform: hero.flipX ? 'scaleX(-1)' : undefined }" />
          </div>
          <RivalField
            v-if="isMaster(r.foe) && beat"
            :foe="r.foe"
            :move="beat.move"
            :undertow="beat.undertow"
            :triple="r.battle.turn % 3 === 2"
            practice
          />
          <div
            v-if="r.foe !== 'seal'"
            class="enemy duelist"
            :class="{ moving: sounding && !winding }"
          >
            <img :key="r.battle.turn" :src="opponents[r.foe].image" alt="" />
            <RivalFrames v-if="master" :name="master.name" :phase="r.battle.turn ? 'brief' : undefined" :turn="r.battle.turn" :duration="460" />
          </div>
          <ShadowImprint v-if="r.cast" :key="'imprint'+r.battle.turn" :bout="r" :game="game" @impact="winding = undefined" @settled="settleCast" />
          <ShadowFinish v-if="!winding && r.outcome === 'win'" :lead="game.realm - (master?.realm ?? 0)" :turn="r.battle.turn" :foe="r.foe" />
          <CombatAccent v-if="!winding && r.cast && r.outcome !== 'loss'" :key="'parry'+r.battle.turn"
            :blade="r.previous === 'strike' && !r.cast?.high && !r.cast?.art" :broken="r.answered" landed :clutch="r.reversal" :layered="!!r.cast?.art || !!r.cast?.high" :bond="r.bond" />
          <i v-if="r.cast && !r.cast.high && !r.cast.art && !r.technique" :key="'cut' + r.battle.turn" :class="r.previous" />
          <strong v-if="!sounding && r.outcome !== 'ongoing'">{{
            r.outcome === "loss" ? "阵影未散" : r.battle.turn === 1 ? "一合破影" : r.battle.turn + " 合破影"
          }}</strong>
          <p v-if="winding">{{ castingName }}</p>
          <p v-else aria-live="polite">
            {{
              r.line ||
              (archive ? "旧日留影，仍是当年的境界。借阵拆招，不耗年月与行囊。" : game.realm
                ? "阵中借草三株，不耗年月。试招不计入正式胜场。"
                : "借阵中三株灵草试招，不动行囊，不耗年月。")
            }}
          </p>
        </div>
        <div class="choices">
          <div class="rank">
            <button :disabled="busy" :aria-pressed="!r.hard" @click="start(r.foe, false)">
              {{ master ? "拆解起手" : "重温旧招" }}
            </button>
            <button :disabled="busy" :aria-pressed="r.hard && !r.challenge" @click="start(r.foe, true)">
              挑战变招 · {{ shadowArt(r.foe) }}
            </button>
            <span v-if="record?.first">首胜 {{ record.first }} 合</span>
            <span v-if="!r.challenge && priorBest && r.outcome === 'win' && priorBest > r.battle.turn">
              此前最快 {{ priorBest }} 合 · 快了 {{ priorBest - r.battle.turn }} 合
            </span>
            <span v-else-if="record?.best">变招最快 {{ record.best }} 合</span>
            <span v-else>首破变招可悟收势{{ master ? "，开启三项分心试炼" : "" }}</span>
          </div>
          <ShadowGoals v-if="master && record?.best && r.hard && (r.challenge || r.battle.turn===0 || r.outcome!=='ongoing')" :bout="r" :vows="record.vows" :busy="busy" :replay="replay" :reward="prize" :armed="armed" @arm="armed=!armed" @choose="start(r!.foe,true,$event)" />
          <template v-if="r.outcome === 'ongoing'">
            <p>
              第 {{ r.battle.turn + 1 }} / 10 合　{{ beat?.tell }} <small>阵中余草 {{ r.herbs }}</small>
            </p>
            <div class="strikes">
              <button
                v-for="m in moves"
                :key="m.id"
                :disabled="busy || !!m.error"
                :title="m.hint"
                @click="hit(m.id)"
              >
                {{ m.name }}<small v-if="m.error">{{ m.error }}</small>
              </button>
            </div>
            <small v-if="r.challenge" class="lesson">{{ goalsFor(r.foe)[r.challenge.goal].hint }}</small>
            <small v-else-if="master" class="lesson">{{ r.miss || (record?.best ? lesson : master.lesson) }}</small>
            <small v-else-if="r.miss">{{ r.miss }}</small>
            <small v-else-if="beat?.title">这一招只来一次。破招可借力反打，失手会受重击。</small>
            <small v-else-if="insight">{{ insight }}</small>
            <small v-else-if="r.hard">阵影会循你的出手改招。对手气势降到一半时，提防它拼死反扑。</small>
          </template>
          <template v-else>
            <GearReport v-if="gear" :gear="gear" label="试招器物战果" />
            <p v-if="r.outcome === 'loss'">
              {{ r.battle.hp === 0 ? "气势已尽" : "十合已过" }}。{{
                r.miss ||
                master?.lesson ||
                (r.hard ? "阵影半势时有一记反扑，留心上手的破绽。" : "研修主诀或换件灵器，再来试招。")
              }}未增伤势。
            </p>
            <p v-else-if="r.hard && !r.challenge">
              {{
                record?.best
                  ? "「" + shadowArt(r.foe) + "」收势已入战法。" + lesson
                  : busy
                    ? "正在收势…"
                    : "此次成绩尚未记下。"
              }}{{ master ? "" : insight }}
            </p>
            <p v-else-if="master && !r.challenge">{{ master.lesson }}</p>
            <p v-else-if="!r.challenge">
              {{
                record?.first && record.first > r.battle.turn
                  ? "比首胜少用 " + (record.first - r.battle.turn) + " 合。"
                  : "旧招已破。"
              }}变招时，对手会顺着你刚才的动作反扑。
            </p>
            <button v-if="retry && r.outcome === 'loss'" :disabled="busy" @click="rewind">从第 {{ retry.before.battle.turn + 1 }} 合失手处换招</button>
            <button v-if="improved && !busy" @click="submit">再记一次成绩</button>
            <button v-if="!r.hard && r.outcome === 'win'" :disabled="busy" @click="start(r.foe, true)">
              接下变招
            </button>
            <button :disabled="busy" @click="start(r.foe, r.hard, r.challenge?.goal)">再试一场</button>
          </template>
        </div>
      </template>
    </dialog>
  </Teleport>
</template>

<style scoped>
.shadow-practice {
  color: #f7e9cb;
  background: #122d29;
  width: min(920px, 90vw);
  padding: 0;
  border: 1px solid #b49c67;
  max-height: 92vh;
  overflow: auto;
  margin: auto;
}
.shadow-practice::backdrop {
  background: #040e11bb;
  backdrop-filter: blur(5px);
}
header,
.rank,
.strikes {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
header {
  padding: 9px 15px;
}
button {
  padding: 8px 12px;
  border: 1px solid #a18e66;
  background: #234740;
  color: #fff4d8;
  cursor: pointer;
}
button:is(:hover, :focus-visible),
[aria-pressed="true"] {
  background: #e4d2aa;
  color: #282111;
}
button:disabled {
  opacity: 0.65;
  cursor: default;
}
.leave {
  margin-left: auto;
}
.ground {
  position: relative;
  isolation: isolate;
  height: clamp(220px, 42vh, 390px);
  background:
    linear-gradient(#122e399e, transparent 32%, #26423a44 78%, #0b2125ee),
    url("/art/foundation-journey/journey-fork.webp") center 74% / cover;
  overflow: hidden;
}
.ground:is([data-opponent="badger"], [data-opponent="python"]) {
  background-image:
    linear-gradient(#122e3988, transparent 35%, #0b212590), url("/art/qi-progression/medicine-valley-spring.webp");
}
.ground[data-opponent="qiu"] {
  background-image:
    linear-gradient(#122e3990, transparent 42%, #0b212584), url("/art/foundation-journey/frontier-valley.webp");
}
.ground[data-opponent="gu"] {
  background-image:
    linear-gradient(#122e3990, transparent 42%, #0b212584), url("/art/conclave/court-empty-v1.webp");
}
.ground[data-opponent="seal"] {
  background-image:
    linear-gradient(#122e3990, transparent 42%, #0b212584), url("/art/nascent-journey/half-gate.webp");
}
.ground.crossing {
  background-image: linear-gradient(#061220bb, transparent 42%, #091f3366), url("/art/realm-actions/crossing.webp");
  background-position:center 62%;
}
.omen {
  position: absolute;
  left: 50%;
  top: 9%;
  transform: translateX(-50%);
  text-align: center;
  text-shadow:
    0 2px 5px #122522,
    0 0 4px #000;
  color: #ffecbd;
}
.omen b {
  display: block;
  font: bold 28px/1.5 serif;
  letter-spacing: 0.14em;
}
.late .omen {
  color: #ffd19d;
}
.late .enemy {
  filter: drop-shadow(0 0 11px #ffc67f);
}
.lesson {
  color: #f1deaf;
}
.health {
  display: flex;
  justify-content: space-between;
  padding: 12px 4%;
  text-shadow: 0 1px 4px #111;
}
.health span {
  width: 39%;
}
.health span + span {
  text-align: right;
}
.health meter {
  display: block;
  width: 100%;
  height: 16px;
  accent-color: #69c7af;
}
.fighter,
.enemy {
  position: absolute;
  bottom: 14%;
  left: 15%;
  width: 26%;
  height: 63%;
  filter: drop-shadow(1px 4px 4px #0009);
}
.enemy {
  left: 59%;
  filter: drop-shadow(0 0 7px #98e4f9);
  opacity: 0.9;
}
[data-opponent="badger"] .enemy {
  height: 43%;
}
.fighter img,
.enemy img {
  object-fit: contain;
  width: 100%;
  height: 100%;
  object-position: center bottom;
}
[data-result="win"] .enemy {
  opacity: 0.16;
}
[data-result="loss"] .fighter {
  opacity: 0.5;
}
.ground strong {
  position: absolute;
  inset: 37% 0 auto;
  text-align: center;
  letter-spacing: 0.12em;
  font-size: clamp(27px, 3.5vw, 50px);
  text-shadow:
    0 1px 6px #1a1006,
    0 2px 24px #572e13;
  color: #fff0bc;
}
.ground p {
  z-index: 2;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  margin: 0;
  padding: 9px;
  text-align: center;
  background: #0c231de0;
}
.choices {
  padding: 14px 20px 18px;
  line-height: 1.55;
  min-height: 200px;
}
.choices p {
  margin: 9px 0;
}
.rank {
  font-size: 14px;
  color: #eacd8a;
}
small {
  display: inline-block;
  margin: 6px 0 0;
  color: #d9dfce;
}
button small {
  display: block;
  font-size: 12px;
  color: inherit;
}
@media (prefers-reduced-motion: no-preference) {
  .fighter.moving {
    animation: rush 0.45s ease-out;
  }
  .fighter.moving.casting { animation: guide .83s ease-in-out; }
  @keyframes guide {
    24% { translate:-4% 0; rotate:-3deg; }
    58% { translate:8% -3%; rotate:4deg; }
  }
  .omen b {
    animation: press 0.4s ease-out;
  }
  .enemy.moving > img,
  .enemy.moving:has(> .rival-frames) {
    animation: recoil 0.46s ease-out;
  }
  .ground > i {
    position: absolute;
    left: 32%;
    bottom: 32%;
    width: 39%;
    height: 38%;
    border-radius: 50%;
    border-bottom: 5px solid #fffcd4;
    filter: drop-shadow(0 0 7px gold);
    opacity: 0;
    animation: cut 0.52s;
  }
  .ground .guard {
    width: 12%;
    height: 57%;
    left: 31%;
    bottom: 16%;
    border-bottom: 0;
    border-right: 5px solid #c6ffdc;
  }
  .ground .discern {
    border-color: #aeefff;
    filter: drop-shadow(0 0 8px turquoise);
  }
}
@keyframes press {
  from {
    opacity: 0;
    transform: scale(1.35);
  }
}
@keyframes rush {
  45% {
    transform: translateX(35%);
  }
}
@keyframes recoil {
  65% {
    transform: translateX(14%);
    filter: brightness(1.6);
  }
}
@keyframes cut {
  0% {
    transform: rotate(30deg) scale(0.1);
  }
  46% {
    opacity: 1;
  }
  100% {
    transform: rotate(-15deg) scale(1.1);
  }
}
</style>
