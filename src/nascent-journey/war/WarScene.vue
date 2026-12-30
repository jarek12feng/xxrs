<script setup lang="ts">
import { usePeerArt } from "../../presentation/use-peer-art";
const outfit = usePeerArt();
import { suAbsentAtDuel } from "./record";
import { earnedName } from "../../techniques/earned";
import SpecialConversation from "../../presentation/dialogue/SpecialConversation.vue";
import RivalField from "../../field-signs/RivalField.vue";
import { computed, ref, watch } from "vue";
import type { State } from "../../world";
import { combatArts, rivalCast, type Move, type CombatArt } from "../../combat";
import { gameArts } from "../../combat/game";
import { artOptions, selectedArt } from "../../scene2d/combat/art-options";
import { useActorPlayback } from "../../presentation/actor-action/use-actor-playback";
import { combatExchangeDuration } from "../../scene2d/combat/sequence";
import { useBattleTempo } from "../../scene2d/combat/battle-tempo";
import SignalFlag from "./SignalFlag.vue";
import { flagBearer } from "./flag";
import { useSceneScore } from "../../presentation/scene-score";
import { characterArt, heroArt } from "../../presentation/art";
import NarrativeStage from "../../scene2d/NarrativeStage.vue";
import CombatField from "../../scene2d/combat/CombatField.vue";
import CombatBar from "../../scene2d/combat/CombatBar.vue";
import { autoBattleContext } from "../../scene2d/combat/auto-battle";
import { placeArt } from "../scene-points";
import { nascentJourneyQuote } from "../rules";
import { opponentFlip } from "../../scene2d/combat/facing";
import { northernFavor, reply, battleLine, northernGesture } from "./dialogue";
import { cast, councilTitle, terms, warLabel } from "./story";
import { formatStones } from "../../economy/stones";
import { northOffers, warChoices } from "./rules";
import { guestCast, invitationChoices, keeperCast, standing } from "./invitations";
import { foe, moves, rounds, warRound, warTell, warPosition, warArtContext } from "./bout";
import {
  fronts,
  isGuest,
  places,
  occupied,
  pendingHe,
  frontAt,
  type WarMove,
  type Front,
} from "./record";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{
  act: [{ type: "nascentJourney"; action: { kind: WarMove; art?: CombatArt } }];
  close: [];
  outcomeHold: [active: boolean];
}>();
const j = computed(() => props.game.nascentJourney);
const w = computed(() => j.value.war);
const tempo = useBattleTempo();
const closing = useActorPlayback<{ before: State; turn: NonNullable<ReturnType<typeof warRound>> }>();
const finish = closing.frame;
watch(finish, frame => emit("outcomeHold", !!frame), { flush: "sync" });
const fight = computed(() => (finish.value?.before ?? props.game).nascentJourney.war?.fight);
const b = computed(() => finish.value?.turn.battle ?? fight.value?.battle);
const position = computed(() => warPosition(finish.value?.before ?? props.game));
const enemy = computed(() => position.value?.enemy);
const selected = ref<WarMove>();
const offers = computed(() => invitationChoices(props.game));
const ask = ref(j.value.location === "gate" && offers.value.length > 0 && !j.value.gate.solved);
const asking = computed(() => ask.value && offers.value.length > 0);
const page = computed(() => {
  if (!asking.value) return cast(props.game);
  if (j.value.location === "gate") return keeperCast(props.game);
  if (selected.value && isGuest(selected.value)) return guestCast(props.game,selected.value);
  return { name:"执榜人",art:"foundation-journey/ferry-guard",voice:"帖上有名的，今日都在。道友想约哪一位？",su:"",
    text:standing(props.game) + " 不争榜也可径去问道。" };
});
const error = computed(() =>
  selected.value ? nascentJourneyQuote(props.game, selected.value).error : "",
);
const scene = computed(() =>
  j.value.location === "ferry"
    ? fight.value?.field === "he" && props.game.social.gender === "male"
      ? "/art/north-duel/field.webp"
      : "/art/nascent-journey/trial-quay.webp"
    : j.value.location === "furnace"
      ? "/art/nascent-journey/forge-terrace.webp"
      : placeArt[j.value.location],
);
const actions = computed(() => asking.value ? offers.value : [...warChoices(props.game), ...northOffers(props.game)]);
let submitted: { state: State; move: Move; art?: CombatArt } | undefined;
const technique=ref<string>();
const lastArt = ref<CombatArt>();
const answered = ref<boolean>();
const healed = ref(0);
const receipt = ref("");
const summary = ref("");
const slot = computed(() => frontAt(j.value.location));
const showList = ref(false);
const inspecting = ref(false);
const flag = computed(() =>
  !selected.value &&
  !receipt.value &&
  !showList.value &&
  actions.value.includes("fightSiege")
    ? flagBearer(w.value, props.game.month)
    : undefined,
);
const he = computed(() => asking.value ? undefined : northernGesture(props.game, selected.value));
const speaker = computed(() =>
  inspecting.value && flag.value ? flag.value : page.value,
);
const heroLine = computed(() =>
  asking.value ? "" : inspecting.value && flag.value
    ? flag.value.reply
    : reply(props.game, selected.value),
);
watch(flag, (value) => {
  if (!value) inspecting.value = false;
});
useSceneScore(() => {
  if (fight.value) return;
  if (asking.value) return {chapter:"nascentJourney",music:slot.value==="gate" ? "mystery" : "one-brush",dialogue:true};
  if (inspecting.value && flag.value)
    return { chapter: "nascentJourney", music: "lamps", dialogue: true };
  if (j.value.location !== "ferry") return;
  const music = pendingHe(w.value)
    ? "one-brush"
    : receipt.value && w.value?.feud && !w.value.side
      ? "parting"
      : undefined;
  if (music) return { chapter: "nascentJourney", music, dialogue: true };
});
const arts = computed(() => gameArts(warArtContext(props.game, position.value)));
const options = computed(() => [
  ...Object.values(moves).map((kind, i) => {
    const move = (Object.keys(moves) as Move[])[i]!;
    const forecast = warRound(props.game, move, position.value) ?? undefined;
    return {
      id: move,
      label: warLabel(props.game, kind),
      forecast,
      brief: enemy.value?.pressure?.counter
        ? move === "guard"
          ? "让半步卸力，少伤敌"
          : move === "strike"
            ? "迎击来势，抢他空门"
            : "分神辨影，借虚招还击"
        : undefined,
      warning:
        forecast?.outcome === "loss"
          ? forecast.battle.hp <= 0
            ? "此招气势将尽"
            : "此招逾限落败"
          : undefined,
    };
  }),
  ...artOptions(arts.value, id => warRound(props.game, combatArts[id].move, position.value, id)),
]);
const auto = computed(() => {
  const f = enemy.value,
    d = b.value;
  return f && d
    ? autoBattleContext(
        props.game,
        "north-" + fight.value!.field,
        fight.value!.previous ?? "none",
        f.pattern[d.turn % f.pattern.length] === "guard",
      )
    : undefined;
});
function send(kind: WarMove, art?: CombatArt) {
  if (props.busy || nascentJourneyQuote(props.game, kind).error) return;
  selected.value = undefined;
  emit("act", { type: "nascentJourney", action: art ? {kind, art} : {kind} });
}
function play(id: string) {
  const art = selectedArt(arts.value, id);
  const move = art?.move ?? (Object.hasOwn(moves, id) ? id as Move : undefined);
  if (!move || props.busy || finish.value) return;
  submitted = { state: props.game, move, art: art?.id };
  send(moves[move], art?.id);
}
watch(
  () => props.game,
  (now, prev) => {
    const old = prev.nascentJourney.war?.fight;
    const action = submitted?.state === prev ? submitted : undefined;
    submitted = undefined;
    closing.stop();
    const result = action && warRound(prev, action.move, undefined, action.art);
    answered.value = result?.exchange.correct;
    technique.value=result?earnedName(result.exchange.note):undefined;
    lastArt.value = action?.art;
    healed.value = result?.healing ?? 0;
    if (old && !now.nascentJourney.war?.fight) {
      if (result) {
        const speed = tempo?.rate.value ?? 1;
        const duration = combatExchangeDuration({ player:result.battle.hp, enemy:result.battle.enemy }, prev.realm, action?.art);
        if (speed) closing.play([{ value: { before:prev, turn:result }, durationMs:duration / speed }]);
      }
      summary.value = result
        ? (result.outcome === "win" ? "胜" : "败") +
          " · " +
          foe(prev, old.field).name +
          "　" +
          result.battle.turn +
          " 合"
        : "收招";
      receipt.value = j.value.note;
    } else if (
      !fight.value &&
      now.nascentJourney.note !== prev.nascentJourney.note
    ) {
      receipt.value = j.value.note;
      summary.value =
        now.nascentJourney.war?.feud === "truce" && !prev.nascentJourney.war?.feud ? "北台 · 旧约已解"
        : now.nascentJourney.war?.scout !== prev.nascentJourney.war?.scout
          ? "炉脚 · 换岗"
          : now.nascentJourney.war?.invitations?.inviteShen?.answer !== prev.nascentJourney.war?.invitations?.inviteShen?.answer ? "问法" : "落印";
    }
  },
);
function ownership(k: Front) {
  const war = w.value!;
  if (war.ceded === k) return "已割让";
  if (war.claims[k]) return "已取得";
  if (occupied(war, k, props.game.month)) return fronts[k].sect + "占据";
  return "余 " + (fronts[k].deadline + war.opened! - props.game.month) + " 月";
}
</script>
<template>
  <NarrativeStage
    v-if="fight && b && enemy"
    class="war-field" :class="{ 'gate-fight': j.location==='gate' }"
    :image="scene"
    :title="councilTitle(game)"
    :stage-key="'war-' + fight.field"
    :hotspots="[]"
    active=""
    goal=""
    battle
    :battle-inspector="false"
  >
    <template #world>
      <CombatField
        :scene-speech="finish ? null : battleLine(game)"
        :art="lastArt"
        :healing="healed"
        @skip="closing.stop"
        :equipment="game"
        :realm="game.realm"
        :snapshot="{
          id: 'war-' + fight.field,
          turn: b.turn,
          player: b.hp,
          playerMax: position!.power.hp,
          enemy: b.enemy,
          rival:rivalCast(b,enemy.name,enemy.hp),
          enemyName: enemy.name,
          enemyMax: enemy.hp,
          enemyImage: '/art/' + enemy.art + '.webp',
          technique,
          effect: finish ? finish.turn.move : fight.previous ?? 'none',
          tell: enemy.pressure?.response,
          desperate: !!enemy.pressure?.broken,
          answered,
        }"
        :hero="heroArt(game)"
        :hero-name="game.name"
      >
        <template v-if="!finish && enemy.pressure?.seal" #field-effect="{beat}">
          <RivalField v-if="!beat" foe="seal" :move="enemy.pressure.response" triple />
        </template>
      </CombatField>
      <CombatBar
        v-if="!finish"
        :battle="b"
        :turn="b.turn"
        :player="b.hp"
        :player-max="position!.power.hp"
        :enemy="b.enemy"
        :enemy-max="enemy.hp"
        :enemy-name="enemy.name"
        :auto-battle="auto"
        :options="options"
        :busy="busy"
        :tell="warTell(game, position)"
        :objective="
          '灵草 ' + game.herbs + ' · ' +
          (enemy.pressure?.counter ? '借势反击 · ' : '') +
          (b.turn + 1 === rounds(fight.field)
            ? '最后一合'
            : '限 ' + rounds(fight.field) + ' 合')
        "
        :retreat-label="
          isGuest(fight.field) ? '收招 · 可再约' : fight.field === 'he'
            ? '退场 · 永失头筹'
            : fight.field === 'siege'
              ? '撤退 · 割让重宝'
              : '撤退 · 受伤失地'
        "
        @move="play"
        @retreat="
          submitted = undefined;
          send('warRetreat');
        "
        ><template #result
          ><p v-if="b.turn">{{ j.note }}</p></template
        ></CombatBar
      >
    </template>
  </NarrativeStage>
  <section
    v-else
    class="narrative-stage war-stage"
    :style="{ '--site': 'url(' + scene + ')' }"
    aria-label="三宗争渡"
  >
    <header>
      <strong>{{
        asking ? (slot==='gate' ? "天门 · 问化神" : "古渡 · 天下第一") : councilTitle(game)
      }}</strong>
      <button v-if="!receipt && offers.length" @click="ask = !asking; selected = undefined; showList = false">
        {{ asking ? "回到议席" : slot==='gate' ? "问化神" : "主动约战" }}
      </button>
      <button
        v-if="w?.opened && !receipt"
        @click="
          showList = !showList;
          selected = undefined;
        "
      >
        {{ showList ? "收起界图" : "五地界图" }}</button
      ><button @click="emit('close')" :disabled="busy">
        {{ j.location === "ferry" ? "回到归舟" : "回到现场" }}
      </button>
    </header>
    <div class="portraits" :class="{ north: he && !receipt }">
      <img
        v-if="!receipt && !w?.siege && !page.su"
        class="speaker-hero"
        :src="characterArt(heroArt(game))"
        :alt="game.name"
      />
      <img
        v-if="inspecting && flag"
        class="turn-in"
        :src="
          flag.name === '阿砚'
            ? '/art/foundation-journey/ferry-guard.webp'
            : '/art/nascent-journey/stay-apprentice-wait.webp'
        "
        :alt="flag.name"
      />
      <img
        v-else-if="he && !receipt"
        :src="outfit('贺崇', he.pose === 'ready' ? 'ready' : 'talk') ?? `/art/reunions/he-${he.pose}.webp`"
        :class="{ 'turn-in': outfit('贺崇') ? !!page.su : !page.su, 'he-ready': he.pose === 'ready' }"
        :data-stance="he.pose"
        alt="贺崇"
      />
      <img
        v-else-if="!w?.siege && !receipt"
        :src="outfit(page.name) ?? '/art/' + page.art + '.webp'"
        :class="{
          'turn-in':
            outfit(page.name) ? !!page.su : !page.su &&
            (opponentFlip('/art/' + page.art + '.webp') < 0 ||
              page.art === 'characters/market-steward'),
        }"
        :alt="page.name"
      />
      <img
        v-if="
          page.su ||
          (receipt && !suAbsentAtDuel(game) && ['ambush', 'honor'].includes(w?.feud ?? '') && !w?.side)
        "
        :src="
          outfit('苏婉宁', page.su ? 'tea' : 'ready') ?? '/art/companionship/shentinglan-' +
          (page.su ? 'jade' : w?.feud === 'honor' ? 'travel' : 'disagree') +
          '.webp'
        "
        alt="苏婉宁"
      />
      <img
        v-else-if="receipt || w?.siege"
        :src="characterArt(heroArt(game))"
        :alt="game.name"
      />
    </div>
    <SignalFlag
      v-if="flag"
      :open="inspecting"
      @inspect="inspecting = !inspecting"
    />
    <SpecialConversation :key="receipt || selected || page.name" :speaker-x="page.su ? 36 : 63"
      :speaker="!receipt && !w?.siege && !showList ? speaker.name : undefined"
      :speech="he?.voice ?? speaker.voice"
      :second="page.su && !selected ? { speaker: '苏婉宁', speech: page.su, speakerX: 64 } : undefined"
    >
      <template v-if="receipt"
        ><b>{{ summary }}</b>
        <p>{{ receipt }}</p>
        <button
          @click="
            receipt = '';
            showList = false;
          "
        >
          继续
        </button></template
      >
      <template v-else-if="showList && w">
        <b>界桩归属 · 第 {{ game.month }} 月</b>
        <div
          v-for="k in places"
          :key="k"
          class="holding"
          :class="{ here: slot === k }"
        >
          <div>
            <b>{{ fronts[k].name }}</b> · {{ fronts[k].site
            }}<small>{{ fronts[k].benefit }}</small>
          </div>
          <span>{{ ownership(k) }}</span>
        </div>
        <small
          >闭关与行路期间，各宗照常进驻。封山后仍可入境争夺。</small
        ></template
      >
      <template v-else>
        <b v-if="asking">{{ slot === 'gate' ? '半闸 · 守门人' : '古渡 · 问剑榜' }}</b>
        <b v-else>{{
          pendingHe(w)
            ? (northernFavor(game) ? "旧交 · 一纸生死帖" : "旧债 · 最后一帖")
            : slot === "gate" &&
                j.pilgrimage.monument &&
                w &&
                Object.keys(w.claims).length
              ? "天门 · 封门大阵"
              : slot
                ? fronts[slot].name
                : "古渡 · 三方来帖"
        }}</b>
        <p v-if="!selected" :key="page.text" class="entry-note">{{ page.text }}</p>
        <p v-if="heroLine" class="my-words">
          <b>{{ game.name }}</b
          >　{{ heroLine }}
        </p>
        <template v-if="selected"
          ><p class="terms entry-note" :key="selected">{{ terms(game, selected) }}</p>
          <p v-if="error" class="warn">{{ error }}</p>
          <div class="actions conversation-actions">
            <button @click="selected = undefined">再想一想</button
            ><button :disabled="busy || !!error" @click="send(selected)">
              确认 · {{ warLabel(game, selected) }}
            </button>
          </div></template
        >
        <template v-else-if="actions.length"
          ><div class="actions conversation-actions">
            <button v-for="k in actions" :key="k" @click="selected = k">
              {{ warLabel(game, k) }}
            </button>
          </div>
          <small>灵石 {{ formatStones(game.stones) }} · 灵草 {{ game.herbs }} 株　·　点选可查看代价</small></template
        >
        <button v-else-if="w?.opened && !w.siege" @click="showList = true">
          查看各地归属
        </button>
      </template>
    </SpecialConversation>
  </section>
</template>
<style scoped>
@media(min-width:1100px){
  .war-field :deep(.combat-field){right:36%}
  /* Leave the broken bridge behind the duel. Both cultivators fight over the near terrace. */
  .war-field:not(.gate-fight) :deep(.combat-player),
  .war-field:not(.gate-fight) :deep(.combat-enemy) { bottom: 13%; height: 43%; width: 28%; }
  .war-field:not(.gate-fight) :deep(.combat-player) { left: 15%; }
  .war-field:not(.gate-fight) :deep(.combat-enemy) { right: 14%; }
  .war-field :deep(.combat-name){bottom:-8%}
  .gate-fight :deep(.combat-field){left:6%;right:29%}
  .gate-fight :deep(.combat-player),.gate-fight :deep(.combat-enemy){bottom:8%;height:47%}
  .gate-fight :deep(.combat-skip){bottom:3%}
  .war-field :deep(.combat-bar){left:64%;right:2%;max-height:86%;bottom:5%}
  .war-field :deep(.combat-commands){grid-template-columns:repeat(2,minmax(0,1fr))}
}
.war-field :deep(.battle-speech) {
  top: max(7%, 56px);
}
.war-stage {
  position: relative;
  isolation: isolate;
  min-height: 460px;
  width: 100%;
  height: 100%;
  font: clamp(15px, 1.16vw, 21px)/1.65 serif;
  color: #f9edd9;
  overflow: hidden;
}
.war-stage::before {
  position: absolute;
  content: "";
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(#07162180, #18333711 50%, #15212970),
    var(--site) center/cover;
}
header {
  border: 0;
  padding: 0;
  margin: 0;
  position: absolute;
  left: 4%;
  right: 4%;
  top: 4%;
  display: flex;
  align-items: center;
  gap: 1em;
}
strong {
  margin-right: auto;
  letter-spacing: 0.09em;
  font-size: 1.15em;
  padding: 0.38em 1em;
}
strong,
button {
  border: 1px solid #c6ae78ab;
  border-radius: 5px;
  background: linear-gradient(130deg, #152e33fa, #0e1f2df7);
  box-shadow: 0 0.35em 1em #030b1638;
}
.war-stage p { margin: 0.25em 0; }
.entry-note, .war-stage :deep(.conversation-context > b) {animation: enter-note .2s ease-out}
@keyframes enter-note {from {opacity:0} to {opacity:1}}
@media (prefers-reduced-motion: reduce) {
  .entry-note, .war-stage :deep(.conversation-context > b) {animation:none}
}
@media (max-width: 760px) {
  header {flex-wrap:wrap;gap:.3em;font-size:13px}
  header strong {width:100%;text-align:center}
}
.portraits {
  position: absolute;
  left: 25%;
  bottom: 51%;
  width: 50%;
  height: 35%;
  display: flex;
  justify-content: space-evenly;
}
.war-stage :deep(.conversation-dock) {max-height:45%}
@media (max-width:760px) {
  .portraits {left:12%;width:76%;height:29%}
}
.portraits.north { display:grid;grid-template-columns:1fr 1fr;grid-template-rows:100%;justify-items:center }
.portraits.north img { width:100%;max-width:100%;min-width:0 }
.portraits.north img.he-ready { width:115%;max-width:115% }
.portraits img {
  height: 100%;
  max-width: 54%;
  object-fit: contain;
  object-position: center bottom;
  filter: drop-shadow(0 0.4em 0.3em #0b142993);
}
b,
strong,
.terms {
  color: #f5d399;
}
button {
  font: inherit;
  color: inherit;
  cursor: pointer;
  padding: 0.42em 0.74em;
  background: #22433f;
}
button:not(.signal-flag):hover,
button:not(.signal-flag):focus-visible {
  outline: 2px solid #f6d79f;
  background: #64482a;
}
button:disabled {
  opacity: 0.58;
}
.turn-in,
.speaker-hero {
  transform: scaleX(-1);
}
.my-words {
  padding: 0.5em 0;
  border-top: 1px solid #d2cb9a50;
  color: #f9edd9;
}
.my-words b {
  color: #98d8cc;
}
.actions {
  display: flex;
  gap: 0.62em;
  flex-wrap: wrap;
}
small {
  display: block;
  color: #b9dbd6;
  margin-top: 0.55em;
}
.holding {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5em;
  border-top: 1px solid #f4dbac4a;
  padding: 0.5em 0;
  font-size: 0.9em;
}
.holding small {
  margin: 0;
}
.warn {
  color: #ffbb95;
}
.here {
  background: #bae3dc17;
}
</style>
