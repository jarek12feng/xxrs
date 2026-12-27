<script setup lang="ts">
import { escortTellMove } from "./cargo";
import { rivalCast } from "../combat/rivals";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import { committedHealing } from "../presentation/committed-healing";
import { cargoTell, deliveryScene, escortOpening } from "./cargo";
import { activeCombatScale, combatText, tacticalEffects } from "../combat";
import { combatArts, isChainArt, type ArtContext, type CombatArt } from '../combat';
import CombatField from '../scene2d/combat/CombatField.vue';
import CombatBar from '../scene2d/combat/CombatBar.vue';
import { provideBattleTempo } from '../scene2d/combat/battle-tempo';
import { splitExchangeReport } from '../scene2d/combat/exchange-report';
import BattleSettlement from '../scene2d/combat/BattleSettlement.vue';
import { useBattleSettlement } from '../scene2d/combat/battle-settlement';
import { combatExchangeDuration, type CombatSnapshot } from '../scene2d/combat/sequence';
import { artOptions, selectedArt } from '../scene2d/combat/art-options';
import { cartCounter, expeditionArtContext, expeditionArts, expeditionRound, expeditionTell } from './combat';
import { arrayOpening, swordOverArray } from './array-current';
import { hasEquippedRelic } from '../equipment';
import { heroArt, sceneSpeakerArt } from '../presentation/art';
import { useActorPlayback } from '../presentation/actor-action/use-actor-playback';
import { realmPressure, opponentRealmName } from "../realm-pressure";
import SceneResponse from "../SceneResponse.vue";
import LearningChoices from "../LearningChoices.vue";
import { computed, onBeforeUnmount, ref, shallowRef, watch } from "vue";
import type { State, Intent } from "../core";
import { pausedDeparture, readArrayTag, escortStory, encounters, expeditionHerbReward, moves, type Move } from "./content";
import { roadGuide, guideActor } from "./road-guide";
import { expeditionError } from "./rules";
import { readiness } from "../combat/game";
import { arrayChoices, awaitingArrayOpening, preparationAdvice, battleMeters } from "./presentation";
import { movePurpose } from '../player-guidance';
import { readingLead } from '../reading';
import { moveHint } from "./combat";
import { combatStyle } from "../combat/game";
import ExpeditionResolution from "./ExpeditionResolution.vue";
import BattleStage from "./BattleStage.vue";
import ArrayCurrent from "./ArrayCurrent.vue";
import { roadPractice } from "../qi-cultivation/road-insight";
import { escortGiftLabel } from "../learning";
import { expeditionIntermission } from "./progression";
const props = defineProps<{ game: State; busy: boolean; arrayInspection?: boolean; cartInspection?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; cultivate: []; finishing: [active: boolean]; route: [] }>();
const { result, continueBattle } = useBattleSettlement('expedition');
const preparing = ref(false);
const style = computed(() => combatStyle(props.game));
const advice = computed(() => preparationAdvice(props.game));
const meters = computed(() => battleMeters(props.game));
const q = computed(() => props.game.expedition);
const unopenedArray = computed(() => awaitingArrayOpening(props.game));
const encounter = computed(() => encounters[Math.min(q.value.cleared, 2)]!);
const power = computed(() => readiness(props.game));
const beforeRealm = computed(() => readiness({ ...props.game, realm: 0 }));
const inspectBeforeGift = ref(false);
function inspectArray() {
  if (props.game.adventure.road.stage === "pass") emit("route");
  else inspectBeforeGift.value = true;
}
const firstArray = computed(() => q.value.cleared === 1 && (props.arrayInspection || inspectBeforeGift.value || props.game.journey.learning.relic));
const delivery = computed(() => deliveryScene(q.value.cargo));
const arrayOptions = computed(() => arrayChoices(props.game));
const arrayPractice = ref<ReturnType<typeof roadPractice>>(null);
const firstGain = computed(() => roadPractice(props.game, 1)?.gain);
const arrayAftermath = computed(() => q.value.cleared === 2 && props.game.realm === 0);
const departure = computed(() => {
  const action: "enter" | "accept" = q.value.accepted ? "enter" : "accept";
  const label = action === "accept"
    ? props.cartInspection ? "接下护送与旧阵委托" : "接取护送与旧阵委托"
    : props.cartInspection ? "护送药车，动身迎战" : "备齐补给，开始交锋";
  return { action, label, error: expeditionError(props.game, action) };
});
const arrayOpeningError = computed(() => unopenedArray.value ? expeditionError(props.game, "enter") : "");
let submitted: { game: State; move: Move; art?: CombatArt } | undefined;
const lastArt = ref<CombatArt>();
const lastPursuit = ref<ArtContext["swordPursuit"]>();
const escortMove = ref<Move>();
const recovery = ref("");
const healing = ref<number>();
const escortPlaying = ref(false);
const combatBusy = computed(() => props.busy || (q.value.cleared === 0 && escortPlaying.value));
const tempo = provideBattleTempo();
type FinalFrame = { snapshot: CombatSnapshot; before: State };
const terminal = useActorPlayback<FinalFrame>();
const aftermath = shallowRef<FinalFrame>();
const finishing = computed(() => !!terminal.frame.value);
watch(finishing, active => emit('finishing', active));
onBeforeUnmount(() => emit('finishing', false));
function battleSnapshot(s: State): CombatSnapshot | null {
  const { duel, attempts, cleared, effect } = s.expedition;
  if (!duel) return null;
  const foe = encounters[cleared]!;
  return { id: `escort-${attempts}`, turn: duel.turn, player: duel.hp, enemy: duel.enemy,
    rival:rivalCast(duel,foe.foe,duel.maxEnemy??foe.hp),
    realmLead: s.realm - foe.realm, enemyName: foe.foe, enemyImage: cleared === 2 ? '/art/bestiary/root.webp' : '/art/characters/raider.webp',
    tell: escortTellMove(s.expedition), effect };
}
const finalFrame = computed(() => terminal.frame.value ?? (result.value ? aftermath.value : undefined));
const snapshot = computed(() => {
  if (finalFrame.value) return finalFrame.value.snapshot;
  const current = battleSnapshot(props.game);
  return current && escortMove.value ? { ...current, effect: escortMove.value } : current;
});
const diving = ref(false);
const fieldQuest = computed(() => finalFrame.value?.before.expedition ?? q.value);
const fieldEncounter = computed(() => encounters[fieldQuest.value.cleared]!);
watch(() => props.game, (after, before) => {
  arrayPractice.value = before.expedition.cleared === 1 && after.expedition.cleared === 2 && after.qi > before.qi
    ? roadPractice(before, 2) : null;
  const request = submitted?.game === before ? submitted : undefined;
  diving.value = request?.move === "strike" && !request.art && before.expedition.duel?.turn === 0 &&
    swordOverArray(before) && (after.expedition.duel?.turn === 1 || after.expedition.cleared === 3);
  submitted = undefined;
  terminal.stop();
  aftermath.value = undefined;
  lastArt.value = request?.art;
  lastPursuit.value = request?.art === "swordRush" ? expeditionArtContext(before)?.swordPursuit : undefined;
  escortMove.value = request && before.expedition.cleared === 0 && after.expedition.duel && after.expedition.duel.turn !== before.expedition.duel?.turn
    ? request.move : undefined;
  recovery.value = "";
  const live = after.expedition.duel;
  const spent = before.herbs - after.herbs;
  const round = request && (!live || spent > 0) ? expeditionRound(before, request.move, request.art) : null;
  healing.value = committedHealing(round, live, spent);
  if (live) {
    if (escortMove.value && healing.value) recovery.value = `耗草 ${spent} · 回气 +${healing.value}`;
    return;
  }
  const previous = battleSnapshot(before);
  if (!previous) return;
  aftermath.value = { snapshot: previous, before };
  if (!request) return;
  if (!round || round.outcome === 'ongoing') return;
  const snapshot = { ...previous, turn: round.battle.turn, player: round.battle.hp, enemy: round.battle.enemy,
    effect: request.move };
  aftermath.value = { snapshot, before };
  if (tempo.rate.value) terminal.play([{ value: aftermath.value, durationMs: combatExchangeDuration(snapshot, before.realm, request.art) / tempo.rate.value }]);
});
const arrival = ref<"win" | "loss" | "withdraw">();
let withdrawing = false;
function withdraw() {
  if (combatBusy.value) return;
  submitted = undefined;
  withdrawing = true;
  emit("act", { type: "expedition", action: "withdraw" });
}
watch(q, (next, previous) => {
  if (previous.duel && !next.duel && next.attempts === previous.attempts) {
    if (next.effect === "win" && next.cleared === previous.cleared + 1) arrival.value = "win";
    else if (next.effect === "loss" && next.cleared === previous.cleared) arrival.value = withdrawing ? "withdraw" : "loss";
    else arrival.value = undefined;
  } else if (next.duel || next.effect !== previous.effect || next.cleared !== previous.cleared) {
    arrival.value = undefined;
  }
  withdrawing = false;
});
const atTail = computed(() => q.value.cargo === "tied" && q.value.duel?.turn === 0);
const autoBattle = computed(() => {
  const { duel, effect } = q.value;
  if (!duel || !snapshot.value) return;
  const context = autoBattleContext(props.game, snapshot.value.id, effect, snapshot.value.tell === 'guard');
  return context && atTail.value
    ? { ...context, pauseReason: `首合关乎${roadGuide(props.game)}与药篓，请先手动出招，下一合可自动斗法。` }
    : context;
});
const cargoExchange = computed(() => q.value.cargo && q.value.cargo !== "tied" && q.value.duel?.turn === 1
  ? readingLead(q.value.last, 90, 2)
  : null);
const exchangeReport = computed(() => {
  const { cleared, duel, last } = q.value;
  if (!duel?.turn) return null;
  return cleared === 2 ? splitExchangeReport(last, `第 ${duel.turn} 合：`)
    : cargoExchange.value ?? readingLead(last, 48, 1);
});
const cartPurpose = {
  springBind: "借草根缚住脚踝",
  swordRush: "借车轴封住退路",
  qiWave: "借刀劲反震",
};
const combatOptions = computed(() => {
  const follow = escortOpening(q.value);
  const base = Object.entries(moves).map(([id, label]) => {
    const forecast = expeditionRound(props.game, id as Move);
    const preview = forecast?.exchange;
    const purpose = preview && "crossed" in preview ? (swordOverArray(props.game) ? "御剑俯冲 · 截臂护队" : props.game.qiJourney.shadows?.raider?.best ? "藏锋 · 腾身抢攻" : "逆水步 · 腾身抢攻")
      : atTail.value
      ? preview?.cargo === "stopped" ? "先制止敌 · 保全药篓"
        : { guard: "贴住车尾 · 保全药篓", strike: "弃篓追击 · 下合强攻", discern: `护${roadGuide(props.game)} · 弃篓换守势` }[id as Move]
      : follow?.move === id ? follow.label : movePurpose[id];
    return {
      id, label, detail: purpose + (preview?.herbs ? " · 耗草 " + preview.herbs : ""),
      forecast: forecast ?? undefined,
      preview: moveHint(props.game, id as Move, preview),
    };
  });
  const arts = artOptions(expeditionArts(props.game), id => expeditionRound(props.game, combatArts[id].move, id));
  const opening = arrayOpening(props.game);
  const counter = cartCounter(props.game);
  return [...base, ...arts.map(option => {
    if (atTail.value && isChainArt(option.id) && option.forecast) {
      const stake = option.forecast.outcome === "win" ? "先制止敌，保住药篓。" : "离开车尾，药篓无人照看。";
      return { ...option, detail: stake + option.detail };
    }
    if (option.id === counter?.art && option.forecast && !option.disabled) {
      const { herbs } = option.forecast;
      return { ...option, category: undefined, detail: cartPurpose[counter.art] + (herbs ? " · 耗草 " + herbs : "") };
    }
    if (option.id === "swordRush" && hasEquippedRelic(props.game, 1, "sword")) {
      if (atTail.value) return { ...option, category: undefined, detail: "踏进车辙，以实剑挑刀" };
      if (opening === "sever") return { ...option, detail: "以实剑卡住断纹，截停双镰" };
    }
    if (option.id === "vialStream" && opening === "return")
      return { ...option, detail: "接住浅槽回流，借水劲撞偏木魈" };
    return option;
  })];
});
function combatMove(id: string) {
  if (combatBusy.value) return;
  const art = selectedArt(expeditionArts(props.game), id);
  if (!art && !(id in moves)) return;
  withdrawing = false;
  const move = art?.move ?? id as Move;
  submitted = { game: props.game, move, art: art?.id };
  emit('act', { type: 'expedition', action: move, ...(art ? { art: art.id } : {}) });
}
</script>
<template>
  <Teleport to="body" :disabled="!snapshot">
  <section
    class="expedition-panel"
    :class="{ 'active-battle': snapshot, 'cart-battle': snapshot && fieldQuest.cleared === 0 && fieldQuest.cargo, 'array-battle': snapshot && fieldQuest.cleared === 2, 'compact-array': !snapshot && (q.cleared === 1 || arrayAftermath || unopenedArray || q.cleared === 3) }"
    aria-label="青嶂关冒险委托"
  >
    <template v-if="snapshot">
      <header class="battle-heading">
        <h3>
          {{ fieldEncounter.name }} · {{ opponentRealmName(fieldEncounter) }}
        </h3>
        <small>{{ style.name }} · 灵草 {{ game.herbs }}</small>
      </header>
      <div class="escort-field">
        <div class="escort-actors" :class="{ 'array-dive': diving }" :data-cargo="fieldQuest.cargo"><CombatField :equipment="game" :realm="game.realm" :snapshot="snapshot" :art="lastArt" :healing="healing" :pursuit="lastPursuit" :aftermath="result?.receipt.tone" :hero="heroArt(game)" :hero-name="game.name" :quick-basics="fieldQuest.cleared === 0" @playing="escortPlaying = $event" @skip="terminal.stop" />
        <div v-if="fieldQuest.cleared === 0 && fieldQuest.cargo" class="cart-companion">
          <img :src="guideActor(game) ?? sceneSpeakerArt.郁青" :alt="roadGuide(game)" />
          <span v-if="fieldQuest.cargo === 'tied'">{{ roadGuide(game) }}</span>
          <span v-else-if="fieldQuest.duel?.turn === 1">{{ fieldQuest.cargo === 'scattered' ? '账页在我这儿！' : '绳子还牢，别回头！' }}</span>
        </div>
        <div v-if="fieldQuest.cleared === 0 && fieldQuest.cargo" class="cart-prop" aria-hidden="true">
          <img class="wood-cart" :src="'/art/escort/cart.webp'" alt="" />
          <img class="herbs-kept" src="/art/items/herbs.webp" alt="" />
          <img class="cart-herbs" src="/art/items/herbs.webp" alt="" />
        </div>
        </div><p v-if="q.duel?.turn === 0" class="escort-report">{{ escortStory(game, q.cleared) }}</p>
        <CombatBar :auto-battle="autoBattle" v-if="q.duel" :battle="q.duel" :turn="q.duel.turn" :player="q.duel.hp" :player-max="meters.playerMax" :enemy="q.duel.enemy" :enemy-max="meters.enemyMax" :enemy-name="encounter.foe" :tell="atTail ? cargoTell : expeditionTell(game)" :last-exchange="exchangeReport?.rest" retreat-label="撤回整备 · 已用补给不退" :options="combatOptions" :busy="combatBusy" @move="combatMove" @retreat="withdraw">
          <template #result><p v-if="exchangeReport?.lead" class="cargo-exchange" role="status">{{ exchangeReport.lead }} <strong v-if="recovery" class="escort-recovery">{{ recovery }}</strong></p></template>
        </CombatBar>
        <BattleSettlement v-if="result" :receipt="result.receipt" :final="snapshot" :next-label="result.nextLabel" @continue="continueBattle" />
      </div>
    </template>
    <template v-else-if="firstArray || arrayAftermath">
      <ArrayCurrent v-if="firstArray || q.arrayApproach" :approach="q.arrayApproach" />
      <h3 v-else>药签已取出</h3>
      <p v-if="arrayPractice" class="array-cost" role="status">{{ arrayPractice.sign }} 修为 +{{ arrayPractice.gain }}</p>
      <p v-if="arrayAftermath" class="array-cost">{{ readArrayTag(game) }} 青嶂封住了阵口，{{ game.realm ? "等你备齐行装再来破阵。" : "待你筑基再一同回来。" }}</p>
      <p v-else class="array-cost">取签需一月、灵石 {{ encounter.cost }}。若遇旧约，先停下处理。</p>
      <div class="expedition-actions array-actions">
        <button
          v-for="a in firstArray ? arrayOptions : []"
          :key="a.label"
          :disabled="busy || !!a.error"
          @click="emit('act', a.intent)"
        >
          {{ a.label }}<small v-if="a.error || a.hint">{{ a.error || a.hint }}</small>
        </button>
        <button v-if="firstArray && inspectBeforeGift && !game.journey.learning.relic"
          @click="inspectBeforeGift = false">回看药队谢礼</button>
        <details v-if="firstArray && advice.length">
          <summary>就地整备</summary>
          <div class="expedition-actions">
            <button v-for="tip in advice" :key="tip.label" :disabled="busy || !!tip.error" @click="emit('act', tip.intent)">
              {{ tip.label }}<small>{{ tip.error || tip.text }}</small>
            </button>
          </div>
        </details>
        <button :disabled="busy" @click="emit('cultivate')">{{ arrayAftermath ? "回洞府修行" : "回洞府整备" }}</button>
      </div>
      <details v-if="arrayAftermath && !q.arrayApproach && q.last"><summary>回看药签与收获</summary>{{ q.last }}</details>
      <p v-if="!game.journey.learning.relic && (!inspectBeforeGift || arrayAftermath)">护送谢礼由药队保管，可在「归来谢礼」挑选。</p>
    </template>
    <template v-else-if="q.cleared === 1">
      <LearningChoices :game="game" :busy="busy" relic-only @act="emit('act', $event)" />
      <div class="expedition-actions array-actions">
        <button :disabled="busy" @click="inspectArray">
          暂存谢礼，先看古阵
        </button>
      </div>
      <figure v-if="delivery" class="cargo-vignette">
        <img :src="delivery.image" alt="" />
        <figcaption>{{ delivery.text }}</figcaption>
      </figure>
      <details v-if="q.last"><summary>护送所得</summary>{{ q.last }}</details>
    </template>
    <template v-else-if="q.cleared === 3">
      <ExpeditionResolution :game="game" compact>
        <button v-if="game.adventure.road.stage === 'pass' && !game.adventure.road.passed"
          class="primary" :disabled="busy" @click="emit('route')">查看山口归路</button>
      </ExpeditionResolution>
      <BattleStage v-if="arrival === 'win'" :gender="game.social.gender" :age="game.age" :realm="game.realm"
        :quest="q" :arrival="arrival" :foe="encounters[2].foe" />
      <SceneResponse v-if="q.last" label="刚才的经过" :text="q.last" />
    </template>
    <template v-else>
      <div v-if="unopenedArray" class="array-opening expedition-actions">
        <div class="array-terms">
          <strong>{{ encounter.foe }} · {{ opponentRealmName(encounter) }}</strong>
          <p>筹备一月 · 灵石 {{ encounter.cost }}（现有 {{ game.stones }}）</p>
          <p>如有约期，先停下赴约</p>
          <p>失利伤势 +1，已过关卡保留</p>
        </div>
        <button v-for="tip in advice" :key="tip.label" :disabled="busy || !!tip.error" @click="emit('act', tip.intent)">
          {{ tip.label }}<small v-if="tip.error || tip.intent.activity !== 'work'">{{ tip.error || tip.text }}</small>
        </button>
        <button class="primary" :disabled="busy || !!arrayOpeningError" @click="emit('act', { type: 'expedition', action: 'enter' })">
          {{ q.effect === "loss" ? "请青嶂再开阵 · 再入守阵交锋" : "请青嶂开阵 · 开始交锋" }}<small v-if="arrayOpeningError">{{ arrayOpeningError }}</small>
        </button>
        <p>首胜 · 灵石 {{ encounter.reward }}、灵草 {{ expeditionHerbReward }}</p>
        <p v-if="q.effect === 'win'">{{ roadGuide(game) }}翻开补过的旧图。「{{ q.cargo === "scattered"
          ? "那回半篓药分了两包，我沿着领药的两户找过去，又认出一枚旧印。"
          : "我拿着药签挨家去问，你猜怎么着？这几户认得的都是同一枚印！" }}等拿到转运册，咱们一块儿对对吧。」</p>
      </div>
      <h3 v-else-if="!cartInspection">青嶂关 · 护送与旧阵</h3>
      <div v-if="q.cleared === 0 && advice.length" class="expedition-recovery">
        <button v-for="tip in advice" :key="tip.label" :disabled="busy || !!tip.error" @click="emit('act', tip.intent)">
          {{ tip.label }}<small>{{ tip.error || tip.text }}</small>
        </button>
      </div>
      <BattleStage v-if="arrival" :return-place="game.adventure.road.stage === 'pass' ? '青嶂关' : '山口行营'"
        :gender="game.social.gender" :age="game.age" :realm="game.realm" :quest="q" :arrival="arrival"
        :foe="encounters[arrival === 'win' ? q.cleared - 1 : q.cleared]!.foe" />
      <figure v-if="q.cleared === 0 && !arrival && !cartInspection" class="cargo-vignette">
        <img src="/art/escort/return.webp" alt="断绳垂在车尾，车把式蹲在辙里拣药" />
        <figcaption>车把式掸掉根须上的泥。“我看他冲着人来的，谁知道他擦着车身就过去了。”他起身，把你们车尾的绳结又紧了一扣。</figcaption>
      </figure>
      <p v-if="!q.accepted">
        {{ game.adventure.road.ally
          ? roadGuide(game) + "把一路摊在膝上的航图卷起来，拍了拍身旁的车板：“坐这儿，替我看着药篓。”"
          : "后头赶来一辆药车。" + roadGuide(game) + "从篷下探出头，手里还攥着坊市那本旧账：“你脚程倒快。搭把手？”" }}
      </p>
      <template v-if="!cartInspection || preparing">
      <p v-if="unopenedArray && pausedDeparture(q.last)" role="status">{{ q.last }}</p>
      <component :is="unopenedArray ? 'details' : 'div'" :class="unopenedArray ? 'array-notes' : 'expedition-brief'">
      <summary v-if="unopenedArray">敌情、护体与药队行程</summary>
      <details><summary>药队行程</summary><ol>
        <li v-for="(e, i) in encounters" :key="e.name">
          {{ q.cleared > i ? "✓" : q.cleared === i ? "→" : "◇" }} {{ e.name }}
        </li>
      </ol></details>
      <template v-if="q.accepted && q.cleared < 3">
        <h4>{{ encounter.name }} · {{ encounter.foe }} · {{ opponentRealmName(encounter) }}</h4>
        <p>
          {{ combatText(realmPressure(game, encounter).description, activeCombatScale(game)) }}
        </p>
        <p v-if="!unopenedArray || q.effect === 'loss'">
          {{
            q.cleared === 0 ? "车还停在关前，行李都在车板上。" : expeditionIntermission(game) || escortStory(game, q.cleared)
          }}
        </p>
        <p v-if="!q.duel && !unopenedArray">
          行前回山下休整、筹备一月（若遇旧约先赴约），灵石 {{ encounter.cost }}；
          <template v-if="q.cleared">首次完成奖励灵石 {{ encounter.reward }}、灵草 {{ expeditionHerbReward }}。</template>失败保留已过小关，伤势 +1。
        </p>
        <p v-if="game.realm === 1" class="muted">
          筑基护体已生效：相同准备下，基础伤害 {{ beforeRealm.damage }} →
          {{ power.damage }}、护体减伤 {{ beforeRealm.armor }} →
          {{ power.armor }}。无需精炼灵器即可受益。
        </p>
        <details><summary>检查功法与护体</summary><aside class="combat-style">
          <strong>{{ style.name }}</strong>
          <p>{{ style.description }}</p>
          <small>当前灵草 {{ game.herbs }}；功法效果与正确应对叠加。</small>
        </aside></details>
        <details class="combat-help">
          <summary>查看修行如何影响交锋</summary>
          <p>
            当前气势上限 {{ power.hp }} · 基础伤害 {{ power.damage }} · 护体减伤
            {{
              power.armor
            }}。凝神、研读、剑意与固本提高伤害；根基提高气势。正确应对使基础伤害增加 {{ tacticalEffects.correct.damage * activeCombatScale(game) }}，护体结算前的来势比应对失误低 {{ (tacticalEffects.correct.protection + tacticalEffects.correct.mistakePenalty) * activeCombatScale(game) }}。
          </p>
        </details>
        <p v-if="q.cleared === 2">
          <template v-if="game.realm === 0">需筑基。</template>建议根基 6、神识 6、心得 2；建议不是必胜门槛，仍需看破招式。
        </p>
        <BattleStage
          :gender="game.social.gender" :age="game.age"
          :realm="game.realm"
          v-if="!arrival && q.cleared === 2 && q.effect !== 'win'"
          :quest="q"
          :foe="encounter.foe"
          :player-max="meters.playerMax"
          :enemy-max="meters.enemyMax"
        />
      </template>
      <SceneResponse v-if="q.last && !(unopenedArray && pausedDeparture(q.last))" label="刚才的经过" :text="q.last" />
      </component>
      </template>
      <p v-else-if="pausedDeparture(q.last)" role="status">{{ q.last }}</p>
      <p v-if="!q.cleared && !game.journey.learning.relic" class="escort-prize">
        <strong>首胜谢礼 · 二选一</strong>　{{ escortGiftLabel(game) }}
        <small>另得回春散 1 份<template v-if="firstGain"> · 修为 +{{ firstGain }}</template> · 灵石 +{{ encounter.reward }} · 灵草 +{{ expeditionHerbReward }}</small>
      </p>
      <div class="expedition-actions">
        <button v-if="!unopenedArray" :key="departure.action" :disabled="busy || !!departure.error"
          @click="emit('act', { type: 'expedition', action: departure.action })">
          {{ departure.label }}
          <small v-if="cartInspection && q.accepted">筹备一月 · 灵石 {{ encounter.cost }} · 失利伤势 +1，若遇旧约先赴约</small>
          <small v-if="departure.error">{{ departure.error }}</small>
        </button>
        <button v-if="!unopenedArray && (cartInspection || (q.cleared !== 0 && advice.length))" :aria-expanded="preparing" @click="preparing = !preparing">{{ preparing ? "收起行装" : "检查行装与补给" }}</button>
        <template v-if="preparing && !unopenedArray && q.cleared !== 0"><button
          v-for="tip in advice"
          :key="tip.label"
          :disabled="busy || !!tip.error"
          @click="emit('act', tip.intent)"
        >
          {{ tip.label }}<small>{{ tip.error || tip.text }}</small>
        </button>
        </template><button
          v-if="!q.duel && q.accepted && q.cleared < 3"
          :disabled="busy"
          @click="emit('cultivate')"
        >
          回洞府准备 · 每月修行消耗寿元
        </button>
      </div>
    </template>
  </section>
  </Teleport>
</template>
<style scoped>
.escort-prize { margin: 4px 0; line-height: 1.55; color: #f0e5c5; }
.escort-prize strong { color: #f8d48d; }
.escort-prize small { display: block; color: #c4ddce; }
.expedition-panel {
  padding: 20px;
  border: 1px solid #9b986e;
  border-radius: 12px;
  background: #19382fe8;
  color: #f2e8c8;
  margin: 16px 0;
}
.compact-array { padding: 12px; margin: 0; }
.expedition-recovery { display:grid; gap:6px; margin-bottom:10px; }
.expedition-recovery button { padding:7px 10px; }
.array-opening p { margin: 0; }
.array-opening.expedition-actions { gap: 7px; }
.array-opening button { padding: 8px 12px; }
.compact-array .array-opening button.primary:disabled { opacity: 1; color: #cfccbb; background: #152d27; }
.array-opening { text-wrap: pretty; }
.array-terms p { line-height: 1.55; }
.array-terms p:first-of-type { margin-top: 4px; }
.array-opening .primary small { color: #f0ce9a; margin-top: 3px; line-height: 1.45; }
.array-terms strong { color: #f6d699; }
.array-terms p:last-child { color: #f6cfad; }
.array-notes { margin-block: 10px; }
.array-notes > summary { cursor: pointer; color: #e5cc95; padding-block: 6px; }
.expedition-brief { display: contents; }
.array-cost { margin: 0 0 8px; }
.array-actions { gap: 6px; }
.array-actions button { padding: 7px 10px; }
h3,
h4,
p {
  color: inherit;
}
ol {
  padding-left: 20px;
}
.expedition-actions {
  display: grid;
  gap: 10px;
}
button {
  color: #fff0c4;
  background: #345449;
  border: 1px solid #a4ad82;
  padding: 12px;
  text-align: left;
}
button:disabled {
  opacity: 0.55;
}
small {
  display: block;
}
.tell {
  border-left: 3px solid #edcb7b;
  padding: 12px;
}
/* Combat owns its viewport; scrolling a story never hides basic responses. */
.active-battle {
  position: fixed;
  inset: 0;
  z-index: 30;
  margin: 0;
  border-radius: 0;
  padding: 12px;
  overflow: auto;
  background: #102b24;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.active-battle h3,
.active-battle p {
  margin: 0;
}
.active-battle :deep(.battle-stage) {
  margin: 0;
  padding: 6px;
  flex: none;
}
.active-battle :deep(.battle-stage svg) {
  max-height: 100px;
}
.active-battle :deep(.battle-stage p) {
  font-size: 12px;
}
.battle-heading h3 {
  font-size: 18px;
}
.battle-heading small,
.battle-plan {
  font-size: 12px;
  color: #d0c698;
}
.battle-intent {
  font-size: 15px;
  line-height: 1.5;
}
.battle-moves {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.battle-moves button {
  padding: 9px 6px;
  font-size: 14px;
  text-align: center;
  min-height: 72px;
}
.battle-moves small {
  font-size: 11px;
  line-height: 1.45;
  margin-top: 5px;
}
.battle-receipt {
  font-size: 12px;
  line-height: 1.5;
  max-height: 5em;
  overflow: auto;
}
.battle-withdraw {
  margin-top: auto;
  text-align: center;
}
@media (min-width: 768px) {
  .active-battle {
    inset: 4vh max(20px, calc((100vw - 850px) / 2));
    border-radius: 12px;
    padding: 24px;
  }
  .active-battle :deep(.battle-stage svg) {
    max-height: 220px;
  }
}
@media (max-width: 480px) {
  .battle-moves {
    grid-template-columns: 1fr;
  }
  .battle-moves button {
    min-height: 0;
    text-align: left;
    padding: 8px 10px;
  }
  .battle-moves small {
    display: block;
  }
}
</style>

<style scoped>
.escort-field{position:relative;height:65vh;min-height:440px;background:linear-gradient(#10271d55,#10271dbb),url(/scenes/mist-path.jpg) center/cover}.escort-report{position:absolute;top:1%;left:5%;right:5%;font-size:14px;background:#10271ddd;padding:10px;z-index:2}
</style>

<style scoped>
.cargo-vignette{display:flex;align-items:center;gap:14px;margin:10px 0 16px}
.cargo-vignette img{width:34%;max-height:150px;object-fit:cover;border-radius:4px}
.cargo-vignette figcaption{line-height:1.65}
.escort-actors{display:contents}
@media (prefers-reduced-motion: no-preference) {
  .array-dive :deep(.combat-field[data-footwork="thrust"] > .combat-player) { --lift:-24%; }
}
.cart-companion{position:absolute;left:47%;height:65%;bottom:16%;translate:-50% 0;pointer-events:none;transition:left .35s ease-out}
.cart-companion img{height:100%;display:block;filter:drop-shadow(0 4px 4px #17251d88)}
.cart-companion span{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);white-space:nowrap;padding:3px 9px;color:#ffedba;background:#112921e6;border-radius:4px;font-size:14px}
[data-cargo="scattered"] .cart-companion{left:41%}
[data-cargo="guarded"] .cart-companion{left:51%}
@media(prefers-reduced-motion:reduce){.cart-companion{transition:none}}
.cart-prop{position:absolute;left:32%;bottom:4%;width:clamp(125px,29%,320px);pointer-events:none}
.wood-cart{display:block;width:100%}
.herbs-kept{position:absolute;right:4%;top:4%;width:20%;transform:rotate(18deg)}
.cart-herbs{position:absolute;right:11%;top:1%;width:23%;transition:transform .42s ease-out}
[data-cargo="scattered"] .cart-herbs{transform:translate(133%,135%) rotate(-57deg)}
[data-cargo="tied"] :deep(.combat-enemy){animation:turn-at-cart 1s ease-out both}
@keyframes turn-at-cart{0%{translate:12% -4%}70%{translate:0 0}100%{translate:-6% 1%}}
@media(prefers-reduced-motion:reduce){.cart-herbs{transition:none}[data-cargo="tied"] :deep(.combat-enemy){animation:none}}
</style>

<style scoped>
.active-battle:is(.cart-battle,.array-battle){inset:0;padding:clamp(8px,1.6vh,18px) max(12px,calc((100vw - 1080px)/2));border:0;border-radius:0;background:linear-gradient(#0b1a18c7,#0b1a18df),url(/scenes/mist-path.jpg) center/cover}
:is(.cart-battle,.array-battle) .battle-heading{display:flex;align-items:baseline;justify-content:space-between;padding:3px 0}
:is(.cart-battle,.array-battle) .battle-heading h3{margin:0}
:is(.cart-battle,.array-battle) .escort-field{height:auto;min-height:0;flex:1;display:flex;flex-direction:column;border:1px solid #ad9d704d}
:is(.cart-battle,.array-battle) .escort-actors{position:relative;display:block;order:1;flex:1;min-height:180px;overflow:hidden}
:is(.cart-battle,.array-battle) .escort-report{position:static;order:0;margin:0;padding:8px 14px}
.escort-recovery{color:#acf0bf;white-space:nowrap}
.cargo-exchange{margin:0 0 6px;color:#eee0be;line-height:1.5}
:is(.cart-battle,.array-battle) :deep(.combat-bar){position:relative;inset:auto;order:2;flex:none}
.array-battle :deep(.combat-bar){max-height:none}
:is(.cart-battle,.array-battle) :deep(.combat-player),:is(.cart-battle,.array-battle) :deep(.combat-enemy){height:83%;bottom:3%}
:is(.cart-battle,.array-battle) :deep(.combat-name){bottom:1%}
:is(.cart-battle,.array-battle) :deep(.battle-settlement){position:relative;inset:auto;translate:none;order:2;align-self:center;flex-shrink:0}
@media(min-width:901px){.cart-battle :deep(.combat-commands){display:flex;flex-wrap:wrap}.cart-battle :deep(.combat-commands button){flex:1}.cart-battle :deep(.combat-commands .combat-retreat){flex:0 1 auto;align-self:end}}
</style>
