<script setup lang="ts">
import { adultAgeMonths } from "./hero-age";
import { committedHealing } from "./presentation/committed-healing";
import LettersScene from "./ties/LettersScene.vue";
import {eligible,tieTitle,ended,bereaved,unbound,contactBoundary,former} from "./ties/record";
import SpiritOrderPicker from "./scene2d/combat/SpiritOrderPicker.vue";
import CombatField from "./scene2d/combat/CombatField.vue";
import AutoDuel from "./scene2d/combat/AutoDuel.vue";
import { autoBattleContext } from "./scene2d/combat/auto-battle";
import { provideBattleTempo } from "./scene2d/combat/battle-tempo";
import { flagStep } from "./arena/escort-flag";
import { formationTell, obscuredExchange } from "./arena/formation";
import { peiTell } from "./arena/flag-rivals";
import { arenaAutoForecast } from "./arena/forecast";
import BattleSettlement from "./scene2d/combat/BattleSettlement.vue";
import { blockRepeatedCommand, useCombatCommandFocus } from "./scene2d/combat/command-focus";
import { useBattleSettlement } from "./scene2d/combat/battle-settlement";
import { combatExchangeDuration, type CombatSnapshot } from "./scene2d/combat/sequence";
import ArenaBuildGuide from "./arena/ArenaBuildGuide.vue";
import ArenaOutcome from "./arena/ArenaOutcome.vue";
import ArenaForecast from "./arena/ArenaForecast.vue";
import { chainLabel, duelArtCost, duelMana, isChainArt, type CombatArt, type SpiritOrder } from "./combat";
import { arenaArts, arenaCast, arenaMove as arenaResponse, arenaPlan, currentRival, arenaRound, artStance } from "./social";
import {useActorPlayback} from "./presentation/actor-action/use-actor-playback";
import { qiPeople, personReply } from "./qi-journey/people";
import type { CombatFeedback } from "./foundation-journey/feedback";
import { opponentRealmName } from "./realm-pressure";
import { FoundationPanel } from "./scene2d/journey-panels";
import { companionPresent } from "./foundation-journey/progression";
import CompanionshipPanel from "./companionship/CompanionshipPanel.vue";
import OriginNotes from "./OriginNotes.vue";
import OrdinarySpar from "./arena/OrdinarySpar.vue";
import ArenaYard from "./arena/ArenaYard.vue";
import { bridgeEddy } from "./arena/bridge-eddy";
import { peiCrossing } from "./arena/pei-crossing";
import CartBanner from "./arena/CartBanner.vue";
import { cartScene } from "./arena/cart-banner";
import PeerRaceScene from "./arena/PeerRaceScene.vue";
import { peerRace, raceMemories } from "./arena/peer-race";
import ArenaBoard from "./arena/ArenaBoard.vue";
import { characterArt, heroArt, rivalArt } from "./presentation/art";
import CliffScene from "./foundation-journey/tide-cliff/CliffScene.vue";
import {cliffPlace} from "./foundation-journey/tide-cliff/rules";
import { romanceDelay } from "./foundation-journey/tide-cliff/record";
import { mainlineRomanceReady } from "./foundation-journey/heroine";
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from "vue";
import { socialConversation } from "./social-conversation";
import PeopleLedger from "./timeline/PeopleLedger.vue";
import { firstRosterEnds } from "./timeline/first-roster";
import { friendOnJourney, suNewsPastLimit } from "./friend-journey/presence";
import SceneBackdrop from "./SceneBackdrop.vue";
import {
  companion,
  relationship,
  relationshipGoal,
  outingError,
  rivals,
  stances,
  duelIntent,
  turnPreview,
  type State,
  type Intent,
  type Stance,
} from "./core";
const props = defineProps<{
  game: State;
  combatFeedback?: CombatFeedback | null;
  busy: boolean;
  running: boolean;
  mode: "relationship" | "arena";
  initialCart?: boolean;
  initialRace?: boolean;
}>();
const emit = defineEmits<{ act: [intent: Intent]; equipment: []; finishing: [active: boolean] }>();
const { result: arenaSettlement, continueBattle } = useBattleSettlement('arena');
const tempo = provideBattleTempo();
const autoOpen = ref(false);
const cliffOpen = ref(false);
const arenaPanel = ref<"basic" | "arts" | "chain">("basic");
const spiritOrder=ref<SpiritOrder>("rest");
const activeOrder = computed(() => autoOpen.value ? "rest" : spiritOrder.value);
watch(() => props.game.social.arena.duel?.turn, turn => {
  spiritOrder.value = "rest";
  if (turn === 0) { arenaPanel.value = "basic"; forecastOpen.value = false; }
});
const activeArts=computed(()=>arenaArts(props.game).map(a=>({...a,preview:turnPreview(props.game,artStance(a.move),a.id,activeOrder.value)})));
const arts = computed(() => activeArts.value.filter(a => !isChainArt(a.id)));
const chains = computed(() => activeArts.value.filter(a => isChainArt(a.id)));
const visibleArts = computed(() => arenaPanel.value === "chain" ? chains.value : arts.value);
watch(visibleArts, options => {
  if (!options.length && arenaPanel.value !== "basic") arenaPanel.value = "basic";
});
const stanceChoices = computed(() =>
  (Object.entries(stances) as [Stance, string][]).map(([stance, label]) => ({
    stance,
    label,
    preview: turnPreview(props.game, stance,undefined,activeOrder.value),
  })),
);
const stanceUse = { break:"攻其中路", endure:"稳步卸力", discern:"辨明虚实" };
const forecastOpen = ref(false);
const conversation = computed(() => socialConversation(props.game));
const lettersOpen = ref(false);
const lettersButton = ref<HTMLButtonElement>();
const mapButton = ref<HTMLButtonElement>();
async function closeRelationshipScene() {
  const opener = lettersOpen.value ? lettersButton : mapButton;
  lettersOpen.value = false;
  cliffOpen.value = false;
  await nextTick();
  opener.value?.focus();
}
const outOfTouch = computed(() => suNewsPastLimit(props.game));
const atHome = computed(() => !bereaved(props.game) && companionPresent(props.game));
const outSurveying = computed(() => props.game.social.gender === 'male' && props.game.realm >= 2 && friendOnJourney(props.game));
const who = computed(() => companion(props.game));
const locked = computed(
  () =>
    props.busy ||
    props.running ||
    props.game.status !== "alive" ||
    !!props.game.pending ||
    !!props.game.social.scene ||
    !!props.game.foundationJourney.duel,
);
const activeRace = computed(() => props.mode === "arena" ? peerRace(props.game) : undefined);
const memories = computed(() => props.mode === "arena" ? raceMemories(props.game) : []);
const raceAvailable = computed(() => !props.game.foundationJourney.duel && !props.game.social.arena.duel &&
  !!(activeRace.value || memories.value.length));
const eddy = computed(() => props.mode === "arena" ? bridgeEddy(props.game) : undefined);
const crossing = computed(() => props.mode === "arena" && !activeRace.value ? peiCrossing(props.game) : undefined);
const cart = computed(() => props.mode === "arena" ? cartScene(props.game) : undefined);
const sparOpen = ref(false);
const cartOpen = ref(!!props.initialCart && !!cart.value);
const raceOpen = ref(!!props.initialRace && !!(activeRace.value || eddy.value));
function showBoard(realm: "qi" | "foundation" | "gold") {
  cartOpen.value = false;
  raceOpen.value = false;
  boardRealm.value = realm;
}
const boardRealm = ref(
  props.game.social.arena.duel || props.game.realm === 0 ? "qi" : "foundation",
);
watch(
  () => props.game.foundationJourney.duel,
  (d) => {
    if (d) boardRealm.value = "foundation";
  },
);
const duel = computed(() => props.game.social.arena.duel);
const incoming = computed(() => duel.value && arenaPlan(duel.value));
let requested: { before: State; stance: Stance; art?: CombatArt; order: SpiritOrder } | undefined;
const lastArt = ref<CombatArt>();
const healing = ref<number>();
const terminal = useActorPlayback<CombatSnapshot>();
const finishing = computed(() => !!terminal.frame.value);
watch(finishing, active => emit('finishing', active));
onBeforeUnmount(() => emit('finishing', false));
function arenaMove(event: MouseEvent | null, stance: Stance, art?: CombatArt) {
  if (locked.value || resolving.value || finishing.value) return;
  if (event) trackKeyboardCommand(event);
  const order = duel.value?.spirit ? activeOrder.value : 'rest';
  requested = { before: props.game, stance, art, order };
  emit('act', { type: 'arenaTurn', stance, ...(duel.value?.spirit ? { order } : {}), ...(art ? { art } : {}) });
}
function withdrawArena() {
  if (locked.value || resolving.value || finishing.value) return;
  requested = undefined;
  emit('act', { type: 'arenaWithdraw' });
}
function battleSnapshot(s: State): CombatSnapshot | null {
  const d = s.social.arena.duel;
  if (!d) return null;
  const name = rivals[d.opponent].name, actor = rivalArt[name];
  return { id: `arena-${d.opponent}-${s.social.arena.losses}`, turn: d.turn, player: d.hp, enemy: d.enemyHp,
    rival: arenaCast(d),
    enemyName: name, tell: arenaResponse(duelIntent(s)!), enemyImage: actor ? characterArt(actor) : undefined,
    effect: d.previous ?? 'none' };
}
const arenaAftermath = shallowRef<CombatSnapshot | null>(null);
const arenaSnapshot = computed(() => terminal.frame.value ?? (arenaSettlement.value ? arenaAftermath.value : battleSnapshot(props.game)));
const autoArena = computed(() => {
  const d = duel.value, field = arenaSnapshot.value;
  return d && field ? autoBattleContext(props.game, field.id, d.previous ?? "", field.tell === "guard") : undefined;
});
watch(() => autoArena.value?.key, () => { autoOpen.value = false; });
const arenaOptions = computed(() => [
  ...stanceChoices.value.map(({ stance, label, preview }) => ({
    id: arenaResponse(stance), label, concealed: !props.game.realm && obscured.value, ...arenaAutoForecast(preview),
  })),
  ...activeArts.value.map(({ id, name, hint, error, preview }) => ({
    id, category: "art" as const, label: name, detail: error || hint, concealed: !props.game.realm && obscured.value, ...arenaAutoForecast(preview),
  })),
]);
function autoArenaMove(id: string) {
  if (!autoOpen.value || !autoArena.value) return;
  const basic = stanceChoices.value.find(option => arenaResponse(option.stance) === id);
  if (basic) return arenaMove(null, basic.stance);
  const art = activeArts.value.find(option => option.id === id && !option.error && option.preview);
  if (art) arenaMove(null, artStance(art.move), art.id);
}
const arrival = ref<{ foe: string; result: "win" | "loss" | "withdraw" }>();
watch(() => props.game, (next, before) => {
  const current = next.social.arena, previous = before.social.arena;
  const request = requested?.before === before ? requested : undefined;
  requested = undefined;
  terminal.stop();
  arenaAftermath.value = null;
  lastArt.value = request?.art;
  const d = current.duel;
  const round = request && (!d || before.herbs > next.herbs)
    ? arenaRound(before, request.stance, request.art, request.order) : null;
  // Herb support alone can recover vigor in the arena without a Spring guard.
  healing.value = round?.herbs ? committedHealing(round, d && { turn: d.turn, hp: d.hp, enemy: d.enemyHp }, before.herbs - next.herbs) : undefined;
  if (previous.duel && !current.duel && (current.wins > previous.wins || current.losses > previous.losses)) {
    const past = battleSnapshot(before);
    arenaAftermath.value = past;
    const lost = !!request || next.injury > before.injury;
    arrival.value = {
      foe: rivals[previous.duel.opponent].name,
      result: current.wins > previous.wins ? "win" : lost ? "loss" : "withdraw",
    };
    if (request) {
      if (round && past && round.outcome !== 'ongoing') {
        const snapshot = { ...past, turn: round.battle.turn, player: round.battle.hp, enemy: round.battle.enemy,
          effect: arenaResponse(request.stance) };
        arenaAftermath.value = snapshot;
        if (tempo.rate.value) terminal.play([{ value: snapshot, durationMs: combatExchangeDuration(snapshot, before.realm, request.art) / tempo.rate.value }]);
      }
    }
  } else if (current.duel || !current.last) arrival.value = undefined;
});
const board = ref<HTMLElement>();
const resolving = ref(false);
const trackKeyboardCommand = useCombatCommandFocus(() => board.value, () => locked.value || resolving.value || finishing.value);

const mood = computed(() =>
  props.mode === "arena"
    ? "arena"
    : props.game.social.memories.includes("night") || props.game.social.bonded
      ? "moon"
      : "day",
);
const backdrop = computed(() =>
  mood.value === "arena"
    ? "/scenes/sect-arena.png"
    : mood.value === "moon"
      ? "/scenes/moon-terrace.png"
      : "/scenes/mist-path.jpg",
);
const obscured = computed(() => obscuredExchange(duel.value));
const tell = computed(() => {
  const move = duelIntent(props.game);
  if (!move) return "";
  if (duel.value?.opponent === 0 && props.game.social.arena.flag) return {
    break:"巩砚脚跟抵住车辙，双臂横在胸前，等你来撞。",
    endure:"巩砚一脚抢出辙外，肩头裹着劲风，直往你胸口撞来。",
    discern:"辙上浮出两重影子，只有左边那道踩起了石粉。",
  }[move];
  const step = flagStep(props.game);
  if (duel.value?.opponent === 1 && step) return peiTell(step, duel.value, move);
  if (duel.value?.opponent === 2) return formationTell(duel.value, move);
  return intentText[move];
});
const intentText: Record<Stance, string> = {
  break: "对手沉肩收势，护住中路，正在等你先动。",
  endure: "对手气息上扬，剑尖逼近，连攻后的换气很短。",
  discern: "对手脚下阵纹游走，身形与影子错开了半步。",
};
import {useTraining} from "./scene2d/combat/training";
const training=useTraining();
</script>
<template>
  <LettersScene v-if="mode==='relationship' && lettersOpen && eligible(game)" :game="game" :busy="busy||running" @act="emit('act',$event)" @close="closeRelationshipScene"/>
  <CliffScene v-else-if="mode==='relationship' && cliffOpen && cliffPlace(game)==='return' && !duel" :game="game" :busy="busy" @act="emit('act',$event)" @close="closeRelationshipScene" />
  <OrdinarySpar v-else-if="mode==='arena' && sparOpen && !arenaSnapshot && !locked" :game="game" :busy="locked" @close="sparOpen=false" />
  <div v-else class="social-content desktop-scene" data-combat-focus-scope :data-mood="mood" :class="{'records-only':mode==='relationship' && !atHome}">
    <nav v-if="mode === 'arena' && !arenaSnapshot" aria-label="试剑榜境界分组">
      <button :aria-pressed="!cartOpen && !raceOpen && boardRealm === 'qi'" @click="showBoard('qi')">
        炼气组</button
      ><button
        :aria-pressed="!cartOpen && !raceOpen && boardRealm === 'foundation'"
        @click="showBoard('foundation')"
      >
        筑基组</button
      ><button
        :aria-pressed="!cartOpen && !raceOpen && boardRealm === 'gold'"
        @click="showBoard('gold')"
      >
        金丹组 · 诸宗会
      </button>
      <button :disabled="locked" @click="sparOpen=true">同境切磋</button>
      <button v-if="raceAvailable" :aria-pressed="raceOpen" @click="cartOpen = false; raceOpen = true">
        <template v-if="activeRace">{{ activeRace.name }}争{{ activeRace.title }} · {{ activeRace.remaining === 1 ? '只剩本月' : '余' + activeRace.remaining + '月' }}</template>
        <template v-else>争缘旧事{{ eddy && !raceOpen ? " · 渡工招手" : crossing ? " · " + crossing.title : "" }}</template>
      </button>
      <button v-if="cart" :aria-pressed="cartOpen" @click="raceOpen = false; cartOpen = true">
        旧车旗 · {{cart.passed ? '换了掌旗人' : '巩砚'}}
      </button>
    </nav>
    <CartBanner v-if="cartOpen && cart && !arenaSnapshot" :scene="cart" :game="game" :locked="locked"
      @act="emit('act',$event)" @leave="cartOpen=false" />
    <PeerRaceScene v-else-if="mode === 'arena' && raceOpen && raceAvailable && !arenaSnapshot"
      :race="activeRace" :crossing="crossing" :from-flag="initialRace" :memories="memories" :game="game" :locked="locked"
      @act="emit('act', $event)" @leave="raceOpen = false" />
    <FoundationPanel
      :combat-feedback="combatFeedback"
      v-else-if="mode === 'arena' && boardRealm === 'foundation'"
      mode="board"
      :game="game"
      :busy="busy || running"
      @act="emit('act', $event)"
      @equipment="emit('equipment')"
      @finishing="emit('finishing', $event)"
    />
    <p v-else-if="mode === 'arena' && boardRealm === 'gold'">
      炼气、筑基分榜记名；金丹组另设于诸宗会。
    </p>
    <template v-else>
      <div v-if="mode === 'arena' && arenaSnapshot" class="arena-field" aria-label="擂台上的交锋">
        <img class="arena-backdrop" src="/scenes/sect-arena.png" alt="" />
        <CombatField :equipment="game" :realm="game.realm" :snapshot="arenaSnapshot" :art="lastArt" :healing="healing" :aftermath="arenaSettlement?.receipt.tone" :hero="heroArt(game)" :hero-name="game.name" quick-basics @playing="resolving = $event" @skip="terminal.stop" />
        <p v-if="duel?.turn === 0" class="arena-opening">{{ rivals[duel.opponent].name }}：“{{ currentRival(game, duel.opponent).opening }}”</p>
      </div>
      <ArenaYard v-else-if="mode === 'arena'" :game="game" :locked="locked"
        :offer="activeRace" @race="raceOpen = true"
        @observe="emit('act',{type:'arenaScout'})" @flag="emit('act',{type:'arenaScout',flag:true})" />
      <SceneBackdrop
        v-else-if="atHome"
        :key="mood"
        :image="backdrop"
        :title="mood === 'moon' ? '山居灯下' : '听松山路'"
        :body="!game.social.met ? '山道绕过松根，石阶上还积着昨夜的雨。' : undefined"
        :speaker="
          mode === 'relationship' && conversation.length
            ? who?.name
            : undefined
        "
        :portrait="mode === 'relationship' ? who?.portrait : undefined"
        :speech-turns="mode === 'relationship' ? conversation : undefined"
        :live-speech="mode === 'relationship' && conversation.length > 0"
      >
        <p
          v-if="
            mode === 'relationship' &&
            game.adventure.mist.settled &&
            game.adventure.mist.partner === 'companion'
          "
          class="scene-result"
        >
          雾海同行 ·
          {{
            game.adventure.mist.vow === "steady"
              ? "那一次，你先系好大家的归绳，才决定往前走。"
              : "那一次，你追查来信，也记得回应约好的撤退信号。"
          }}
        </p>
      </SceneBackdrop>
      <div v-if="arenaSettlement" class="arena-settlement-position">
        <BattleSettlement :receipt="arenaSettlement.receipt" :final="arenaSnapshot ?? undefined" :next-label="arenaSettlement.nextLabel" @continue="continueBattle" />
      </div>
      <div v-else-if="autoOpen && autoArena && duel && !finishing" class="duel-board arena-auto">
        <AutoDuel :key="autoArena.key" :herbs="autoArena.herbs" :previous="autoArena.previous"
          :main="autoArena.main" :heavy="autoArena.heavy" :turn="duel.turn" :player="duel.hp" :player-max="duel.maxHp"
          :enemy="duel.enemyHp" :enemy-max="rivals[duel.opponent].hp" :enemy-name="rivals[duel.opponent].name"
          :tell="tell" :options="arenaOptions" :busy="locked || resolving"
          :objective="'六合内制胜，按最高承伤与耗草、最低伤敌与回气判断。' + (duel.spirit ? '神念只用留念。' : '')"
          @move="autoArenaMove" @manual="autoOpen = false" />
      </div>
      <section
        v-else-if="!finishing"
        class="scene-controls"
        :aria-label="mode === 'arena' ? '擂台操作区' : '人物互动操作区'"
      >
        <h3 v-if="mode !== 'arena'" class="controls-heading">
          相识与相处
        </h3>
        <template v-if="mode === 'relationship'">
          <PeopleLedger :game="game" />
          <button v-if="eligible(game)&&(game.social.bonded||ended(game))" ref="lettersButton" data-ties :disabled="locked || !!duel" @click="lettersOpen=true">两封旧信 · {{ outOfTouch ? '旧日往来' : tieTitle(game) || (game.foundationJourney.bond === 'covenant' ? '道侣近况' : '往后如何同行') }}</button>
          <template v-for="(npc, key) in qiPeople" :key="key">
            <details v-if="game.qiJourney.people[key]" class="qi-contact">
              <summary>{{ npc.name }} · {{ game.month >= firstRosterEnds ? "旧时留影" : npc.role }}</summary>
              <img
                :src="npc.image"
                :alt="npc.name"
                width="90"
                height="120"
                loading="lazy"
              />
              <template v-if="game.month < firstRosterEnds">
                <p>{{ personReply(game, key) }}</p>
                <p>前往洞府的“山下故人”，可练习或交付战利品。</p>
              </template>
              <p v-else>{{ key === 'scout'
                ? game.qiJourney.people.beastLesson ? "翻开旧册，仍认得许照岚教你的那道蟒痕。" : "旧册的纸页发脆，泉边兽迹画在最前面。"
                : game.qiJourney.people.constructLesson ? "那声齿响，一听就知道是裴铸教你拆的那一处。" : "油纸上印着阵枢的齿痕，旁边还有几笔修器的手记。" }}</p>
            </details>
          </template>
          <p v-if="outOfTouch && !bereaved(game)" class="next-goal">旧信还在，驿簿上已没有苏婉宁的近讯。</p>
          <p v-else-if="outSurveying && game.nascentJourney.ending.legacy.pilot === 'sailed' && !bereaved(game)" class="next-goal">苏婉宁领舟出了渡口。等测舟靠岸，再去寻她。</p>
          <p v-else-if="outSurveying && !bereaved(game)" class="next-goal">山居的门掩着。给苏婉宁的信，还可托驿路捎去。</p>
          <FoundationPanel
            :combat-feedback="combatFeedback"
            v-if="
              !outSurveying && !outOfTouch && !bereaved(game) && game.social.met &&
              game.realm >= 1 &&
              game.companionship.stage === 'done'
            "
            mode="relationship"
            :game="game"
            :busy="busy || running"
            @act="emit('act', $event)"
            @equipment="emit('equipment')"
          />
          <p v-if="atHome" class="next-goal">
            {{ relationshipGoal(game) }}
          </p>
          <CompanionshipPanel
            v-if="game.social.gender !== 'male' && game.social.met && game.realm >= 1 && atHome"
            :game="game"
            :busy="locked || !!duel"
            @act="emit('act', $event)"
            @equipment="emit('equipment')"
          />
          <details v-if="game.social.origins.length"><summary>旧日见闻 · {{ game.social.origins.length }} 则</summary>
          <OriginNotes
            :game="game"
            :busy="locked || !!duel"
            journal
            @act="emit('act', $event)"
          /></details>
          <div v-if="!game.social.gender" class="identity-choice">
            <template v-if="!game.foundationJourney.ferry">
              <p>此卷尚未记下身份。当前开放男修，可在此补记。</p>
              <button :disabled="locked || !!duel" @click="emit('act', { type: 'identity', gender: 'male' })">
                补记为男修
              </button>
            </template>
            <p v-else>此卷沿用原有渡口经历，可以继续修行。</p>
          </div>
          <template v-else-if="who && (game.social.met || atHome)">
            <article class="relationship-status">
              <span class="eyebrow"
                >{{ who.name }} · {{ who.gender }}修<template v-if="game.social.met"> · 相识时 {{ who.age }} 岁</template></span
              >
              <strong
                >{{ relationship(game) }}<template v-if="game.social.met&&!ended(game)"> · 好感 {{ game.social.affection }} / 100</template></strong
              >
              <p v-if="ended(game)" class="muted">{{former(game)?"旧约已还，曾经的定情留在两人的记忆里。":""}}{{contactBoundary(game)||"你们各有去处。相处和送礼都不会改变已经说定的事。"}}</p>
              <p v-else-if="!outOfTouch && (game.social.gender !== 'male' || !game.social.bonded)" class="muted">
                <template v-if="game.social.met">共同历险与相处可增进好感，同一段经历只增加一次。</template>相处与结契都随你心意，独修也能突破。
              </p>
            </article>
            <button
              v-if="!game.social.met && game.social.gender !== 'male'"
              :disabled="locked || !!duel || game.age < adultAgeMonths || game.realm < 1"
              @click="emit('act', { type: 'visit' })"
            >
              去山门外相识 · 一月 / 成年且筑基后开放
            </button>
            <div v-else-if="game.social.met && atHome" class="relationship-steps">
              <button
                :disabled="locked || !!duel"
                @click="emit('act', { type: 'background' })"
              >
                聊聊家人与学艺的经历 · 不耗月份
              </button>
              <article
                v-for="(label, outing) in {
                  walk: '共勘旧路',
                  night: ended(game)?'灯下核图':'灯下谈心',
                  watch: '赛后相叙',
                }"
                :key="outing"
              >
                <h4>{{ label }}</h4>
                <p v-if="outingError(game, outing)" class="muted">{{ outingError(game, outing) }}</p>
                <button
                  :disabled="locked || !!duel || !!outingError(game, outing)"
                  @click="emit('act', { type: 'outing', outing })"
                >
                  {{
                    game.social.memories.includes(outing)
                      ? "已珍藏"
                      : "赴约 · 一月"
                  }}
                </button>
              </article>
              <button
                v-if="!ended(game) && (game.social.gender !== 'male' || !game.social.bonded)" class="pledge-button"
                :disabled="
                  locked ||
                  !!duel ||
                  game.age < adultAgeMonths ||
                  (game.social.gender === 'male' ? !mainlineRomanceReady(game) : (game.social.memories.length !== 3 || game.social.affection < 50)) ||
                  game.social.bonded
                "
                @click="emit('act', { type: 'confess' })"
              >
                {{
                  game.social.bonded
                    ? "两心相许 · 已定情"
                    : ended(game) ? "同道故友"
                    : game.social.gender === "male" ? "表明心意" : "月下表明心意"
                }}
              </button>
              <button ref="mapButton" v-if="cliffPlace(game)==='return' && !game.foundationJourney.cliff?.end" :disabled="locked || !!duel" @click="cliffOpen=true">归还副图</button>
              <small v-if="!game.social.bonded&&!ended(game)">{{ locked || duel ? '先处理眼前的事情，再来交谈。' : game.age < adultAgeMonths ? '成年后可表明心意。' : game.social.gender === 'male' && !mainlineRomanceReady(game) ? (romanceDelay(game)||'共同历险并重逢后，可再谈心意。') : game.social.gender !== 'male' && (game.social.memories.length !== 3 || game.social.affection < 50) ? '需三段共同经历、好感 50。' : '不耗月份或物资；交谈后仍可选择暂不定情。' }}</small>
            </div>
            <div v-if="game.social.bonded" class="relationship-keepsake">
              <h3>珍藏 · {{ who.keepsake }}</h3>
              <template v-if="game.social.gender === 'male'">
                <p v-if="unbound(game)">两心相许，约好各自修行。</p>
                <p v-else-if="!atHome && !outOfTouch && !outSurveying && !ended(game)" class="muted">{{ relationshipGoal(game) }}</p>
              </template>
              <template v-else>
              <p>“夜里回来也无妨，灯给你留着。”</p>
              <p class="muted">
                {{
                  game.foundationJourney.bond === "covenant"
                    ? "已结为道侣。"
                    : "已定情；同行历险、约好联络后，可再商议结契。"
                }}
              </p>
              </template>
            </div>
            <details v-if="game.social.met" class="memory-review">
              <summary>回看共同记忆</summary>
              <p v-if="game.social.answers.meet">
                初逢：{{
                  {
                    bridge: "你与苏婉宁在青嶂共同开路，交换姓名。",
                    help: game.social.gender === "male" ? "你用灵草帮忙辨路。" : "你拿灵草替尹照川包扎了手指。",
                    share: game.social.gender === "male" ? "你分享了识路心得。" : "你与尹照川核过引路阵的残纹。",
                    recognize: game.social.gender === "male" ? "你认出了药庐门旁改过的路图。" : "你认出了坊市那盏旧灯的修法。",
                    listen: "你认真听完了对方的故事。",
                  }[game.social.answers.meet as "bridge" | "help" | "share" | "listen" | "recognize"]
                }}
              </p>
              <p v-if="game.social.answers.walk">
                雨中旧路：{{
                  {
                    care: "你在崖下替受伤的药工敷药。",
                    mark: "你与对方标出安全通路。",
                    stay: "你留下来陪大家走回去。",
                  }[game.social.answers.walk as "care" | "mark" | "stay"]
                }}
              </p>
              <p v-if="game.social.answers.night">
                你们记得灯下那一晚，桌上摊着{{ game.social.gender === "male" ? "一张路图" : "一册经书" }}。
              </p>
              <p v-if="game.social.answers.watch">
                <template v-if="game.social.gender === 'male'">赛后，苏婉宁把在台下画的那张出招图摊给你看。</template>
                <template v-else>胜负之外：你愿让对方看到认真准备、也会失误的自己。</template>
              </p>
            </details>
          </template>
        </template>
        <template v-else>
          <ArenaBoard v-if="!duel" :game="game" :locked="locked" @act="emit('act',$event)" />
          <div
            v-if="duel"
            ref="board"
            class="duel-board"
            :class="{ 'duel-resolving': resolving }"
            aria-live="polite"
            @keydown="blockRepeatedCommand"
          >
            <div class="arena-round">
              <h3>
                {{ rivals[duel.opponent].name }} ·
                {{ opponentRealmName(currentRival(game, duel.opponent)) }} · 第
                {{ duel.turn + 1 }} 合 / 六合
              </h3>
              <span>灵草 {{ game.herbs }}</span>
            </div>
            <div class="combatants">
              <div>
                <span
                  >你的气势
                  <strong>{{ duel.hp }} / {{ duel.maxHp }}</strong></span
                >
                <div
                  class="vital-track"
                  role="meter"
                  aria-label="你的气势"
                  :aria-valuenow="duel.hp"
                  :aria-valuemax="duel.maxHp"
                  aria-valuemin="0"
                >
                  <i :style="{ width: (100 * duel.hp) / duel.maxHp + '%' }"></i>
                </div>
              </div>
              <b class="clash-mark" aria-hidden="true">交锋</b>
              <div>
                <span
                  >对手气势
                  <strong
                    >{{ duel.enemyHp }} / {{ rivals[duel.opponent].hp }}</strong
                  ></span
                >
                <div
                  class="vital-track enemy"
                  role="meter"
                  aria-label="对手气势"
                  :aria-valuenow="duel.enemyHp"
                  :aria-valuemax="rivals[duel.opponent].hp"
                  aria-valuemin="0"
                >
                  <i
                    :style="{
                      width:
                        (100 * duel.enemyHp) / rivals[duel.opponent].hp + '%',
                    }"
                  ></i>
                </div>
              </div>
            </div>
            <p class="combat-intent" aria-live="polite">{{ tell }}</p>
            <details v-if="incoming" class="rival-read">
              <summary>
                <strong>{{ incoming.skill.name }}</strong> · 灵力 你 {{ incoming.pools.playerMana }}/{{ duelMana.max }}
                对手 {{ incoming.pools.mana }}/{{ incoming.style.mana }} · {{ incoming.style.focusName }}
                {{ incoming.pools.focus }}/{{ incoming.style.focus }}
                <b v-if="incoming.invoke">{{ incoming.style.artifact.name }}</b>
              </summary>
              <p>{{ incoming.style.technique }} · 本合耗灵 {{ incoming.skill.cost }}。{{ incoming.skill.sign }}
                {{ incoming.style.artifact.name }}余 {{ incoming.pools.uses }} 次，{{ incoming.style.artifact.hint }}。
                基础招回灵 {{ duelMana.recover }}，术法耗灵 {{ duelMana.cost }}，连招耗灵 {{ duelMana.chain }}。</p>
            </details>
            <small v-if="duel.turn >= 3" class="arena-rule">对手已提劲，伤害 +2</small>
            <SpiritOrderPicker v-if="duel.spirit" v-model="spiritOrder" :pool="duel.spirit" :growth="game.nascentJourney.growth.cultivation" :site="false" :disabled="locked || resolving"/>
            <div class="combat-tabs">
              <template v-if="activeArts.length">
                <button :aria-pressed="arenaPanel === 'basic'" @click="arenaPanel='basic'">基础攻守</button>
                <button v-if="arts.length" :aria-pressed="arenaPanel === 'arts'" @click="arenaPanel='arts'">功法与御器 · {{arts.length}}</button>
                <button v-if="chains.length" class="chain-tab" :aria-pressed="arenaPanel === 'chain'" @click="arenaPanel='chain'">接招 · {{ chainLabel(chains) }}</button>
              </template>
              <button v-if="training && !obscured" :aria-pressed="forecastOpen" @click="forecastOpen = !forecastOpen">{{ forecastOpen ? '收起推演' : '推演伤害' }}</button>
              <small v-else-if="training" class="reading" role="status">识阵可推演下合</small>
              <button v-if="autoArena" class="auto-toggle" :disabled="locked || resolving"
                @click="autoOpen = true">自动斗法</button>
            </div>
            <div v-if="arenaPanel !== 'basic'" class="stance-options arena-arts">
              <button v-for="a in visibleArts" :key="a.id" :data-combat-command="a.id" :title="a.hint" :disabled="locked || resolving || !!a.error || !a.preview" @click="arenaMove($event,artStance(a.move),a.id)">
                <strong>{{a.name}}<span v-if="incoming"> · 耗灵 {{ duelArtCost(a.id) }}</span></strong>
                <small v-if="a.error">{{a.error}}</small>
                <small v-else-if="arenaPanel === 'chain'">{{ a.hint }}</small>
                <small v-else-if="!training || !forecastOpen || obscured">{{ a.id === "springBind" ? "牵制来势" : stanceUse[artStance(a.move)] }}</small>
                <ArenaForecast v-if="a.preview" :preview="a.preview" :numbers="training && forecastOpen && !obscured" />
              </button>
            </div>
            <div v-else class="stance-options">
              <button
                v-for="{ stance, label, preview } in stanceChoices"
                :key="stance"
                :data-combat-command="stance"
                :disabled="locked || resolving"
                @click="arenaMove($event, stance)"
              >
                <strong>{{ label }}</strong>
                <small v-if="!training || !forecastOpen || obscured">{{ stanceUse[stance] }}</small>
                <ArenaForecast v-if="preview" :preview="preview" :numbers="training && forecastOpen && !obscured" />
              </button>
            </div>
            <button
              class="arena-withdraw"
              :disabled="locked || resolving"
              @click="withdrawArena"
            >
              主动认负 · 记一败，免伤，报名费不退
            </button>
            <p v-if="duel.turn && duel.log.length" :key="duel.turn" class="combat-receipt" :class="{ 'combat-impact': resolving }" role="status">{{ duel.log.at(-1) }}</p>
            <details v-if="duel.log.length > 1">
              <summary>回看本场交锋</summary>
              <p v-for="(line, index) in duel.log" :key="index">{{ line }}</p>
            </details>
            <details v-if="arenaPanel === 'arts'" class="arena-rule">
              <summary>功法说明</summary>
              <p v-for="art in arts" :key="art.id"><strong>{{ art.name }}</strong> {{ art.hint }}</p>
            </details>
            <details class="arena-rule">
              <summary>交锋规则</summary>
              <p>第四合起，对手伤害 +2。六合未胜或双方同时倒下，均记负。</p>
            </details>
          </div>
          <details v-else-if="game.social.arena.last">
            <summary>上场战果与交手经过</summary>
            <ArenaOutcome :receipt="game.social.arena.last" :hero="heroArt(game)" :name="game.name" :arrival="arrival" />
          </details>
          <ArenaBuildGuide v-if="!duel" />
          <p
            v-if="
              atHome && game.social.arena.invited &&
              !game.social.memories.includes('watch')
            "
            class="next-goal"
          >
            {{
              who?.name
            }}在台下等你。完成前面的相处后，可在「人物缘分」赴赛后邀约。
          </p>
        </template>
      </section>
    </template>
  </div>
</template>
<style>
.duel-board {
  color: #f4eedc;
  background: #172923;
  scroll-margin-top: 64px;
}
.combatants {
  display: grid;
  grid-template-columns: 1fr 36px 1fr;
  gap: 8px;
  align-items: center;
  margin: 18px 0;
}
.combatants > div {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
  text-align: center;
}
.fighter-seal {
  display: grid;
  place-items: center;
  align-self: center;
  border: 1px solid #5e8272;
  border-radius: 50%;
  width: 52px;
  height: 52px;
  background: #284d41;
  color: #f1e5c4;
  font: 28px serif;
}
.fighter-seal.enemy {
  background: #664439;
  border-color: #9d705a;
}
.clash-mark {
  font: 12px serif;
  color: #8d7a53;
  text-align: center;
}
.combatants > div > span:not(.fighter-seal) {
  font-size: 12px;
}
.combatants strong {
  display: block;
  margin-top: 4px;
  font-size: 17px;
}
.vital-track {
  height: 8px;
  border-radius: 9px;
  background: #284d4120;
  overflow: hidden;
}
.vital-track i {
  display: block;
  height: 100%;
  background: #52775b;
  transition: width 0.6s ease-out;
}
.vital-track.enemy i {
  background: #ab7860;
}
.combat-receipt {
  padding: 12px;
  background: #263b30;
  color: #f4eedc;
  border-left: 3px solid #6c8464;
  line-height: 1.8;
  font-size: 14px;
}
.combat-intent {
  padding: 12px;
  border: 1px solid #c5c5ab;
  background: #26352e;
  color: #f4eedc;
  line-height: 1.7;
  font-size: 14px;
}
.combat-intent strong {
  display: block;
  color: #cbe0b8;
  margin-bottom: 6px;
}
.combat-impact {
  animation: combat-impact 0.6s ease-out;
}
.duel-resolving .fighter-seal {
  animation: combat-lunge 0.6s ease-out;
}
.duel-resolving .fighter-seal.enemy {
  animation-direction: reverse;
}
.duel-board .stance-options {
  gap: 8px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.duel-board .stance-options button {
  padding: 8px 6px;
  min-height: 80px;
  min-width: 0;
  font-size: var(--scene-panel-text, 16px);
}
.duel-board .stance-options small {
  font-size: var(--scene-panel-detail, 14px);
  line-height: 1.5;
  display: block;
  margin-top: 6px;
}
@keyframes combat-impact {
  from {
    box-shadow: 0 0 0 4px #c3ad7655;
    opacity: 0.4;
  }
  to {
    box-shadow: 0 0 0 0 transparent;
    opacity: 1;
  }
}
@keyframes combat-lunge {
  35% {
    transform: translateX(7px);
  }
  70% {
    transform: translateX(-3px);
  }
  to {
    transform: translateX(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .combat-impact,
  .duel-resolving .fighter-seal {
    animation: none;
  }
  .vital-track i {
    transition: none;
  }
}
@media (min-width:901px) {
  .modal[data-panel="relationship"] .social-content:has(> .scene-backdrop) {
    grid-template-columns: minmax(0, 43fr) minmax(0, 57fr);
  }
  .modal[data-panel="relationship"] .social-content > .scene-backdrop {
    top: 66px;
    min-height: clamp(330px, 60dvh, 560px);
  }
}
</style>

<style>
.social-content .duel-board {
  color: #f4eedc;
  background: #172923;
}
@media (max-width: 650px) {
  .social-content .duel-board {
    padding: 10px;
    margin: 8px 0;
  }
  .social-content .duel-board .stance-options {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .social-content .duel-board .stance-options button {
    padding: 8px 3px;
    min-height: 90px;
    font-size: 13px;
  }
  .social-content .duel-board .combatants {
    margin: 8px 0;
  }
  .social-content .duel-board .fighter-seal {
    width: 32px;
    height: 32px;
    font-size: 18px;
  }
  .social-content .duel-board .combat-intent,
  .social-content .duel-board .combat-receipt {
    padding: 8px;
    line-height: 1.5;
  }
}
</style>

<style scoped>
.social-content.records-only > .scene-controls { grid-column:1 / -1; width:100%; max-width:none; }
.social-content > nav,
.social-content > .foundation-panel {
  grid-column: 1 / -1;
}
.social-content > nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px;
  background: #e5e7db;
}
.social-content > nav button {
  min-height: 44px;
  padding: 8px 16px;
  border-radius: 6px;
  color: #18372e;
  background: #f7f6ed;
}
.social-content > nav button[aria-pressed="true"] {
  background: #234e41;
  color: #fff9e9;
}
</style>

<style scoped>
.social-content[data-mood="arena"] > .scene-controls:has(> .duel-board) {
  padding: 0;
  border: 0;
  border-image: none;
  background: transparent;
  box-shadow: none;
}
.social-content .duel-board { margin: 0; padding: 14px; }
.arena-round { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 4px 12px; }
.reading { align-self: center; color: #ebd6a5; font-size: var(--scene-panel-detail, 14px); }
.arena-round h3 { margin: 0; }
.duel-board :is(.arena-round > span, .arena-rule, .combatants > div > span, .combat-receipt) { font-size: var(--scene-panel-detail, 14px); }
.duel-board .stance-options button { font-size: var(--scene-panel-text, 16px); }
.duel-board .stance-options button small { font-size: var(--scene-panel-detail, 14px); }
.duel-board .arena-arts { grid-template-columns: repeat(auto-fit, minmax(min(100%, 132px), 1fr)); }
.duel-board .combatants { margin: 8px 0; }
.duel-board .combat-intent { margin: 8px 0; padding: 6px 10px; font-size: var(--scene-panel-text, 16px); }
.rival-read { color:#d4e9d8; font-size:var(--scene-panel-detail,14px); line-height:1.5; }
.rival-read summary { cursor:pointer; }
.rival-read strong, .rival-read b { color:#ffda8e; }
.rival-read p { margin:4px 0; }
.duel-board .arena-withdraw { min-height: 44px; margin: 8px 0 0; font-size: var(--scene-panel-detail, 14px); white-space: normal; }
.duel-board .arena-rule { margin-top: 8px; }
.duel-board .combat-tabs { display: flex; flex-wrap:wrap; gap: 8px; margin: 8px 0; }
.duel-board .combat-tabs button { margin:0; padding:6px 9px; }
.duel-board .combat-tabs .chain-tab { color:#a8efea; border-color:#69a69c; }
.duel-board .auto-toggle { margin-left:auto; color:#ffe3a1; border-color:#c6a665; background:#3d4029; }
.social-content .duel-board.arena-auto { min-width:0; align-self:center; padding:0; border:0; }
.arena-auto :deep(.duel-plan) {
  position:relative; left:auto; bottom:auto; transform:none; width:100%;
  max-height:min(70dvh, max(300px, 100dvh - 225px)); padding-inline:12px;
}
.arena-auto :deep(.opening) { grid-template-columns:repeat(auto-fit,minmax(min(156px,100%),1fr)); }
.arena-auto :deep(.plans :is(input,select)) { width:min(11em,100%); }
.social-content .arena-auto :deep(.duel-plan button) { min-height:34px; padding:6px 9px; margin:0; }
.arena-auto :deep(.sequence-tools label) { white-space:nowrap; }
.social-content:has(.arena-auto) :deep(.combat-skip) { display:none; }
.duel-board .combat-tabs [aria-pressed="true"] { border-color: #dfc385; }
.duel-board .combat-numbers > span { display: block; }
.arena-opening{position:absolute;top:12px;left:5%;right:5%;margin:0;padding:8px 12px;color:#f4e8cb;background:#15271fe6;}
@media(min-width:901px){
  .social-content.desktop-scene:has(> .arena-auto) { grid-template-columns:minmax(0,.71fr) minmax(0,1.29fr); }
  .social-content[data-mood="arena"] > .scene-controls:has(> .duel-board) { padding-inline-start: 10px; }
  .social-content > .arena-field{height:clamp(340px,60vh,620px);position:sticky;top:12px;}
}
@media (901px <= width < 1100px) {
  .social-content:has(> .arena-field) {
    display: grid;
    grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr);
    align-items: start;
  }
}
@media (min-width: 901px) and (max-height: 680px) {
  .social-content .duel-board { padding: 10px; }
  .duel-board .stance-options button { padding-block: 5px; }
  .duel-board .combat-receipt { margin-block: 6px; padding: 6px 8px; line-height: 1.4; }
  .duel-board :is(.combatants,.combat-intent,.combat-tabs) { margin-block: 5px; }
}
.arena-field { position: relative; height: 240px; background: #132b1f; container-type: inline-size; }
.arena-field :deep(.combat-skip) { left: auto; right: 12px; top: 12px; bottom: auto; transform: none; }
@media (max-width: 600px) {
  .arena-field { height: 230px; }
}
/* The inner ring is centred 60% down sect-arena.png. Keep that point fixed
   when cover crops the wide view. Both marks stand just in front of centre. */
.arena-backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 60%; opacity: .72; pointer-events: none; }
.arena-field :deep(.combat-field) {
  --arena-figure: min(41%, 37.5cqw);
  --arena-floor: 37%;
  --combat-reach: 7cqw;
}
.arena-field :deep(.combat-player), .arena-field :deep(.combat-enemy) {
  width: 25%; height: var(--arena-figure); bottom: var(--arena-floor);
}
.arena-field :deep(.combat-player) { left: 17%; }
.arena-field :deep(.combat-enemy) { right: 17%; }
.arena-field :deep(.combat-field:has(.rival-frames) .combat-loss) { top: -1.45em; }
.arena-field :deep(.combat-name) { bottom: -29px; padding: 3px 8px; }
.arena-field :deep(.rival-cast > b) {
  top: calc(100% + 12px);
  left: 50%;
  translate: -50% 0;
  padding: 3px 12px;
  background: linear-gradient(90deg, transparent, #0c241ee8 15% 85%, transparent);
}
.arena-field :deep(.combat-art) {
  inset: auto 15% var(--arena-floor);
  height: var(--arena-figure);
}
.arena-field :deep(.combat-art span) { position:absolute; grid-row:auto; bottom:calc(100% + 6px); }
@media (max-width:900px) {
  .arena-opening { top: 2px; padding: 3px 6px; font-size: 13px; line-height: 1.4; }
  .arena-field :deep(.combat-field) { --arena-figure: min(39%, 37.5cqw); }
  .arena-field :deep(.combat-art span) { font-size:15px; padding:2px 12px; }
  .arena-field :deep(.combat-art small) { font-size:11px; letter-spacing:0; }
  .arena-field :deep(.combat-skip) { top:2px; right:4px; }
  .arena-field :deep(.combat-skip button) { font-size:12px; min-height:0; padding:3px 5px; margin:0; }
}
.arena-settlement-position :deep(.battle-settlement) { position:relative; left:auto; translate:none; width:100%; max-height:min(60dvh, 500px); }
.social-content .arena-settlement-position :deep(.battle-settlement h3) { margin:0; }
.social-content .arena-settlement-position :deep(.battle-settlement p) { line-height:1.45; }
</style>

<style scoped>
.relationship-steps > article {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 2px 12px;
  padding: 4px 0;
  margin: 0;
  border-top: 1px solid #b899624d;
}
@media (max-width: 900px) { .relationship-steps > article > button { grid-area: 1 / 2; } }
.relationship-steps h4 {
  margin: 0;
}
.relationship-steps > article > p {
  grid-column: 1;
  margin: 0;
  font-size: .9em;
}
.relationship-status { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 12px; margin-block: 8px; }
.relationship-status p { flex-basis: 100%; margin: 0; }
.relationship-keepsake {
  margin-block: 10px;
  padding: 8px 12px;
  background: #102720;
  border-inline-start: 2px solid #cfaf73;
}
.relationship-keepsake h3 { margin: 0; color: #f6d18f; font-size: 1em; }
.relationship-keepsake p { margin: 4px 0 0; color: #f6edd7; }
.modal[data-panel="relationship"] .scene-controls > .controls-heading { margin: 0 0 8px; }
.modal[data-panel="relationship"] .scene-controls > .next-goal { margin-block: 6px; padding: 6px 10px; }
.modal[data-panel="relationship"] .relationship-steps > button { margin: 4px 0; padding: 7px 12px; }
@media (min-width: 901px) {
  .relationship-steps > article { grid-template-columns: 5em 1fr auto; }
  .relationship-steps > article > p { grid-column: 2; }
  .relationship-steps > article > button { grid-area: 1 / 3; }
}
.relationship-steps > article > button {
  min-width: 104px;
  min-height: 36px;
  margin: 0;
  padding: 4px 12px;
  white-space: nowrap;
}
.relationship-steps > small { display:block; margin:8px 0; line-height:1.6; }
</style>

<style>
@media (min-width:901px) {
  .modal[data-panel="arena"]:has(.arena-yard, .arena-field, .race-stage) { width:min(1170px,95vw); padding:12px 20px; }
  .modal[data-panel="arena"]:has(.arena-yard, .arena-field, .race-stage) > .panel-heading { min-height:0; margin:0; padding:0 0 6px; height:auto; }
  .modal[data-panel="arena"]:has(.arena-yard, .arena-field, .race-stage) > .panel-heading h2 { margin:0; }
  .social-content:has(> .arena-yard, > .race-stage) { row-gap:6px; padding:0; margin:0; }
  .social-content:has(> .arena-yard, > .race-stage) > nav { padding:6px 10px; background:#0b2320; }
  .arena-yard + .scene-controls, .race-stage + .scene-controls { max-height:calc(100dvh - 224px); padding:16px 22px; overflow:auto; }
}
</style>
