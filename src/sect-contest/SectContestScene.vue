<script setup lang="ts">
import { travelQuote } from "../wayfaring/rules";
import SeasonAir from "../world-revisits/SeasonAir.vue";
import FieldWritingTable from "../scene2d/FieldWritingTable.vue";
import PaintedSceneTargets from "../scene2d/PaintedSceneTargets.vue";
import ContestWorld from "./ContestWorld.vue";
import { formatStones } from "../economy";
import { computed, ref, useId, watch } from "vue";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import AutoDuel from "../scene2d/combat/AutoDuel.vue";
import DuelVitals from "../scene2d/combat/DuelVitals.vue";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import { foundationPower } from "../foundation-journey/combat";
import type { State, Intent } from "../core";
import { moves, combatArts, isChainArt, duelMana, duelArtCost, type CombatArt } from "../combat";
import { gameArts } from "../combat/game";
import {contestStyles} from "./styles";
import { artOptions, selectedArt } from "../scene2d/combat/art-options";
import type { Move } from "../expedition/content";
import { contestRank } from "./content";
import { contestInvitation, contestPeer } from "./peers";
import { contestLastContact, contestPressure } from "./last-stand";
import {
  contestArtContext,
  contestError,
  contestRound,
  contestDate,
  type ContestAction,
} from "./rules";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; finishing: [active: boolean] }>();
const t = computed(() => props.game.sectContest);
const visible = computed(
  () =>
    props.game.status === "alive" &&
    props.game.realm === 1 &&
    ["invited", "preparing", "entered", "finished"].includes(t.value.stage),
);
const wins = computed(() => t.value.results.filter(result => result === "win").length);
const foe = computed(() => contestPeer(t.value));
const pressure = computed(() => contestPressure(t.value));
const plan=computed(()=>pressure.value?.plan);
const reserve=computed(()=>{
  const p=plan.value;
  if(!p)return "";
  const {pools,style}=p;
  return `灵力　你 ${pools.playerMana}/${duelMana.max} · 对方 ${pools.mana}/${style.mana}`+
    (style.focus?` · ${style.focusName} ${pools.focus}/${style.focus}`:"");
});
const referenceGroup = useId();
provideBattleTempo();
const autoOpen = ref(false);
const autoBattle = computed(() => {
  const { duel, results, edition } = t.value;
  if (!duel || !pressure.value) return;
  return autoBattleContext(props.game, `contest-${edition}-${results.length}`, duel.effect, pressure.value.response === "guard");
});
watch(() => autoBattle.value?.key, () => { autoOpen.value = false; });
const lastContact = computed(() => contestLastContact(t.value));
const basics = computed(() =>
  Object.entries(moves).map(([id, label]) => {
    const move = id as Move;
    const error = contestError(props.game, { kind: "move", move });
    return { id, move, label, forecast: contestRound(props.game, move) ?? undefined, disabled: !!error, detail: error };
  }),
);
const arts = computed(() => gameArts(contestArtContext(props.game)));
const techniques = computed(() => artOptions(arts.value, id => contestRound(props.game, combatArts[id].move, id)));
const options = computed(() => [...basics.value, ...techniques.value]);
const err = (a: ContestAction) => contestError(props.game, a);
const finishing = ref(false);
const lastMove = ref<Move>();
const lastArt = ref<CombatArt>();
const send = (action: ContestAction) => {
  lastMove.value = action.kind === "move" ? action.move : undefined;
  lastArt.value = action.kind === "move" ? action.art : undefined;
  emit("act", { type: "sectContest", action });
};
function play(id: string) {
  if (props.busy || finishing.value || !t.value.duel) return;
  const art = selectedArt(arts.value, id);
  if (art) send({ kind: "move", move: art.move, art: art.id });
  else if (Object.hasOwn(moves, id)) send({ kind: "move", move: id as Move });
}
const monthsToStart = computed(() => t.value.starts - props.game.month);
const expired = computed(() => monthsToStart.value <= -12);
const schedule = computed(() => {
  const opening = contestDate(t.value.starts);
  const wait = monthsToStart.value;
  if (wait > 0) return `定于${opening} · 届时约 ${Math.floor((props.game.age + wait) / 12)} 岁 · ${wait} 月后 · 会期一年`;
  if (t.value.stage === "entered" || t.value.stage === "finished") return `本届开场于${opening}。`;
  if (expired.value) return "本届已散场。下次归山或向师门交差，可再问同门下一届的日子。";
  return `内比已开场，尚有 ${wait + 12} 个月可以报名。`;
});
const active = ref("");
const stageKey = computed(
  () => `${t.value.stage}:${t.value.results.length}:${!!t.value.duel}`,
);
watch(stageKey, () => {
  active.value = "";
});
const inviting = computed(() => t.value.stage === 'invited' && !t.value.reminded &&
  props.game.month === t.value.announced && props.game.foundationJourney.location === 'home');
const host = computed(() => (inviting.value || t.value.stage === 'entered') ? foe.value : undefined);
const arena = { id:"arena", label:"松间石台", x:57, y:57, width:21, height:9, actorControl:true };
const road = { id:"road", label:"下山路", x:65, y:86, width:24, height:10, actorControl:true };
const hotspots = computed(() => t.value.duel ? [] : [
  {
    id: "host",
    kind: host.value ? "person" as const : undefined,
    actorControl: !!host.value,
    labelOnly: !host.value,
    label: t.value.stage === "finished" ? "记名与补给" : host.value?.name ?? "同门口信",
    speech: inviting.value ? contestInvitation(t.value) : host.value?.greeting,
    x: host.value ? 43 : 24,
    y: host.value ? 56 : 86,
  },
  ...(t.value.stage === "finished" ? [] : [
    arena,
    ...(t.value.stage === "entered" ? [{ id: "prepare", label: "台下整备", x: 29, y: 84 }] : []),
  ]),
  road,
]);
import {useTraining} from "../scene2d/combat/training";
const training=useTraining();
</script>
<template>
  <section v-if="visible" class="contest-scene" aria-label="同门的邀约与内比">
    <NarrativeStage
      image="/art/sect-contest/tingsong-empty-v1.webp"
      title="松间石台 · 同门内比"
      compact-inspector
      :goal="t.duel || finishing ? '' :
        t.stage === 'finished'
          ? (t.best > t.claimed ? '赛签已收，执事案上备好了这一届的补给。' : '赛签已收，石台可以离开了。')
          : t.stage === 'entered'
            ? (foe && 'sight' in foe ? foe.sight : '留意对手招法，逐场应战。')
            : expired ? '石台的赛签已收走了。循下山路离开。'
            : inviting ? '许砚舟在台下等你。' : '台下留着一封青岳宗内比的口信。'
      "
      :stage-key="stageKey"
      :hotspots="t.duel || finishing ? [] : hotspots"
      :active="active"
      :battle="!!t.duel || finishing"
      :battle-inspector="!!t.duel && !autoOpen"
      :activity-title="
        foe && t.duel
          ? foe.name + ' · 第 ' + (t.duel.turn + 1) + ' 合'
          : undefined
      "
      @select="active = $event"
      @close="active = ''"
    >
      <template v-if="!host && !t.duel" #prop-host><FieldWritingTable :image="t.stage === 'finished' ? '/art/items/medicine-tag.webp' : '/art/items/family-letter.webp'" /></template>
      <template v-if="t.stage === 'entered' && !t.duel" #prop-prepare><img class="prop-art contest-pack" src="/art/initiation/ferry-herb-pouch.webp" alt="" /></template>
      <template #world="{ choose }">
        <SeasonAir v-if="!t.duel && !finishing" :month="game.month" />
        <PaintedSceneTargets v-if="!t.duel && !finishing" :points="t.stage === 'finished' ? [road] : [arena, road]" :active="active" @select="choose" />
        <ContestWorld :game="game" :guest="host" :last-move="lastMove" :last-art="lastArt" @talk="choose('host')" @finishing="finishing = $event; emit('finishing', $event)" />
        <AutoDuel v-if="autoOpen && t.duel && foe && pressure && autoBattle" v-bind="autoBattle" :units="t.duel"
          :turn="t.duel.turn" :player="t.duel.hp" :enemy="t.duel.enemy"
          :player-max="t.duel.maxHp ?? foundationPower(game).hp" :enemy-max="t.duel.maxEnemy ?? foe.hp"
          :enemy-name="foe.name" :tell="pressure.sign"
          :objective="(plan ? reserve+' · '+plan.skill.name+'。' : '')+'限十二合，落败伤势 +1。只打本场，下一场须另行登台。'"
          :options="options" :busy="busy || finishing" @manual="autoOpen = false" @move="play" />
      </template>
      <template #notes
        ><p>{{ t.last }}</p>
        <p>{{ schedule }}</p></template
      >
      <template v-if="!t.duel" #status
        ><span
          >第 {{ t.edition }} 届 · <template v-if="t.stage === 'entered'">第 {{ t.results.length + 1 }} / 3 场 · </template>{{ wins }} 胜</span
        ><small v-if="t.last && !(active && t.stage === 'entered')" class="scene-recent" :data-full="active === 'host' || active === 'arena'" role="status">{{
          t.last
        }}</small></template
      >
      <template
        v-if="
          (t.stage === 'invited' || t.stage === 'preparing') &&
          ['host', 'arena', 'road'].includes(active)
        "
      >
        <h3>
          {{ expired ? '内比旧帖' : inviting ? '同门闲谈' : t.reminded ? '山门的开场口信' : '同门留下的口信' }}
        </h3>
        <p>{{ schedule }}</p>
        <p v-if="!expired">
          一胜得灵石 240、护脉丹
          1；两胜固定授结丹主药凝露芝心；三胜另选凝丹灵地或一次护持。各档只授一次，另有成绩补给。主药也可在筑基后期的凝露药圃取得，不必夺魁；长闭关到开场时会停下。
        </p>
        <button
          v-if="active !== 'road' && !t.reminded && t.stage === 'invited'"
          :disabled="busy || !!err({ kind: 'prepare' })"
          @click="send({ kind: 'prepare' })"
        >
          {{ monthsToStart === 120 ? "应下十年之约，先去修行" : "应下邀约，先去修行" }}
        </button>
        <template v-if="t.reminded && active !== 'road' && !expired">
          <button
            v-if="game.foundationJourney.location !== 'home'"
            :disabled="busy"
            @click="
              emit('act', {
                type: 'foundationJourney',
                action: { kind: 'travel', destination: 'home' },
              })
            "
          >
            回山赴约 · {{ travelQuote(game, "home").remaining }} 月
          </button>
          <button
            :disabled="busy || !!err({ kind: 'enter' })"
            @click="send({ kind: 'enter' })"
          >
            前往松间石台
          </button>
          <p v-if="err({ kind: 'enter' })">{{ err({ kind: "enter" }) }}</p>
        </template>
        <button
          v-if="active === 'road' || expired"
          :disabled="busy || !!err({ kind: 'defer' })"
          @click="send({ kind: 'defer' })"
        >
          {{ expired ? "收好旧帖，离开石台" : "暂不参加，继续自己的道途" }}
        </button>
      </template>
      <template v-else-if="t.stage === 'entered' || t.stage === 'finished'">
        <template
          v-if="
            t.stage === 'entered' &&
            foe &&
            (t.duel ||
              active === 'arena' ||
              active === 'host' ||
              active === 'prepare' ||
              active === 'road')
          "
        >
          <template v-if="t.duel">
            <p class="tell" aria-live="polite">
              {{ pressure?.sign }}
            </p>
            <DuelVitals :player="t.duel.hp" :player-max="t.duel.maxHp ?? foundationPower(game).hp"
              :enemy="t.duel.enemy" :enemy-max="t.duel.maxEnemy ?? foe.hp" :enemy-name="foe.name" />
            <details v-if="plan" class="duel-pools">
              <summary>{{ reserve }}<br>{{ plan.skill.name }} · {{ plan.style.artifact.name }}{{ plan.pools.uses ? "可用" : "已用" }}<span>查看功法</span></summary>
              <p>{{ foe.name }}修习{{ plan.style.technique }}。{{ plan.style.artifact.hint }}</p>
              <p>本合对方耗灵 {{ plan.skill.cost }}。基础招回灵 {{ duelMana.recover }}，接招耗灵 {{ duelMana.chain }}，功法和御器耗灵 {{ duelMana.cost }}。每场重新蓄满。</p>
            </details>
            <div class="contest-terms">限十二合 · 落败伤势 +1 <span>灵草 {{ game.herbs }}</span></div>
            <div class="contest-moves">
              <button
                v-for="o in basics"
                :key="o.move"
                :disabled="busy || o.disabled"
                @click="play(o.id)"
              >
                {{ o.label }}<small v-if="o.disabled">{{ o.detail }}</small>
                <small v-else-if="o.forecast?.herbs">耗草 {{ o.forecast.herbs }}</small>
              </button>
            </div>
            <div v-if="techniques.length" class="contest-arts" aria-label="功法、御器与接招">
              <button v-for="o in techniques" :key="o.id" :title="o.detail" :class="{ chain: isChainArt(o.id) }"
                :disabled="busy || o.disabled" @click="play(o.id)">
                {{ o.label }}<span v-if="plan && !o.disabled" class="mana-cost">耗灵 {{ duelArtCost(o.id as CombatArt) }}</span><small v-if="o.disabled">{{ o.detail }}</small>
                <small v-else-if="isChainArt(o.id)">接招 · {{ o.detail }}</small>
                <small v-else-if="o.forecast?.herbs">耗草 {{ o.forecast.herbs }}</small>
              </button>
            </div>
            <div class="contest-secondary">
              <button v-if="autoBattle" class="auto-toggle" :disabled="busy" @click="autoOpen = true">自动斗法</button>
              <button class="concede" :disabled="busy" @click="send({ kind: 'withdraw' })">
                收招认输 · 记一负，免受伤
              </button>
            </div>
            <p v-if="lastContact" class="contest-miss" role="status">{{ lastContact }}</p>
            <div :key="t.duel.turn" class="contest-reference">
              <details v-if="training" :name="referenceGroup">
                <summary>本合推演</summary>
                <p v-for="o in options" :key="o.id">
                  {{ o.label }} · <template v-if="o.detail">{{ o.detail }}<template v-if="o.forecast"> · </template></template>
                  <template v-if="o.forecast">伤敌 {{ o.forecast.damage }} / 承伤 {{ o.forecast.incoming }}
                    <template v-if="o.forecast.healing"> / 回气 {{ o.forecast.healing }}</template>
                    <template v-if="o.forecast.herbs"> / 耗草 {{ o.forecast.herbs }}</template>
                  </template>
                </p>
              </details>
              <details v-if="t.duel.turn" :name="referenceGroup">
                <summary>上一合</summary>
                <p>{{ t.last.slice(lastContact.length) }}</p>
              </details>
            </div>
          </template>
          <template v-else>
            <template v-if="active === 'arena'"
              ><p>{{ foe.name }}：“{{ foe.opening }}”</p>
              <small>认输免伤，落败伤势 +1。场间可整备。</small></template
            >
            <details v-if="active === 'arena'">
              <summary>赛前听来的招法</summary>
              <p v-if="contestStyles[t.results.length]">{{ contestStyles[t.results.length]!.technique }} · {{ contestStyles[t.results.length]!.artifact.name }}。{{ contestStyles[t.results.length]!.artifact.hint }}</p>
              <p v-for="tell in foe.tells" :key="tell">{{ tell }}</p>
            </details>
            <button
              v-if="active === 'arena'"
              :disabled="busy || !!err({ kind: 'fight' })"
              @click="send({ kind: 'fight' })"
            >
              行礼上台 · 一月、灵石 2
            </button>
            <p v-if="active === 'arena' && err({ kind: 'fight' })">{{ err({ kind: "fight" }) }}</p>
            <button
              v-if="active === 'prepare' && game.injury"
              :disabled="busy"
              @click="
                emit('act', { type: 'advance', activity: 'rest', months: 1 })
              "
            >
              静养一月 · 不耗灵石
            </button>
            <button
              v-if="active === 'prepare' && game.stones < 2"
              :disabled="busy"
              @click="
                emit('act', { type: 'advance', activity: 'work', months: 1 })
              "
            >
              劳作筹措整备费 · 一月
            </button>
            <p v-if="active === 'road'">
              此时交签，余下 {{ 3 - t.results.length }} 场记作弃权，本届以 {{ wins }} 胜「{{ contestRank(wins) }}」收场。
              <template v-if="wins === 2 && t.claimed < 2">两胜的凝露芝心可以照领。</template>
            </p>
            <button
              v-if="active === 'road'"
              :disabled="busy"
              @click="send({ kind: 'leave' })"
            >
              交还赛签 · 余场弃权，保留已胜场次
            </button>
          </template>
        </template>
        <template
          v-if="t.stage === 'finished' && ['host', 'road'].includes(active)"
        >
          <h4>
            {{ contestRank(wins) }}
          </h4>
          <p>本届 {{ wins }} 胜 · 历届最好 {{ t.best }} 胜。每次刷新胜绩，师门补授新达到的奖项。</p>
          <ul v-if="t.best > t.claimed" aria-label="随本次补给同领">
            <li v-if="t.claimed < 1">首胜资助 · 灵石 240、护脉丹 1</li>
            <li v-if="t.claimed < 2 && t.best >= 2">两胜主药 · 凝露芝心 1 份</li>
            <li v-if="t.claimed < 3 && t.best >= 3">魁首礼 · 凝丹筹备时可选灵地或一次护持</li>
          </ul>
          <p v-if="t.best > t.claimed">执事翻开名册：“都照名册给。灵草和回春散，你再挑一样。”</p>
          <template v-if="active === 'host' && t.best > t.claimed">
            <button
              :disabled="busy"
              @click="send({ kind: 'reward', reward: 'herbs' })"
            >
              领取灵草 {{ (t.best - t.claimed) * 4 }}
            </button>
            <button
              :disabled="busy"
              @click="send({ kind: 'reward', reward: 'medicine' })"
            >
              领取回春散 {{ t.best - t.claimed }}
            </button>
          </template>
          <p v-if="err({ kind: 'leave' })">{{ err({ kind: "leave" }) }}</p>
          <button
            v-if="active === 'road'"
            :disabled="busy || !!err({ kind: 'leave' })"
            @click="send({ kind: 'leave' })"
          >
            离开石台
          </button>
        </template>
      </template>
      <p v-if="active === 'prepare' && !t.duel">
        伤势 {{ game.injury }} · 灵石
        {{ formatStones(game.stones) }}。每场整备一月、灵石
        2；可先从随身功法与储物袋调整装备。
      </p>
    </NarrativeStage>
  </section>
</template>
<style scoped>
@media (min-width: 901px) {
  .contest-scene { --story-inspector-max-height: max(300px, calc(100dvh - 256px)); }
  .contest-moves { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .contest-moves button { margin: 0; }
}
.contest-art {
  display: block;
  width: min(42%, 480px);
  float: left;
  margin-right: 24px;
  height: auto;
  border-radius: 8px;
  margin-bottom: 12px;
}
.contest-scene {
  margin: 0;
  padding: 0;
  background: transparent;
  color: #f4ead8;
  line-height: 1.75;
  overflow-wrap: anywhere;
}
.contest-scene::after {
  content: "";
  display: block;
  clear: both;
}
@media (max-width: 800px) {
  .contest-art {
    width: 100%;
    float: none;
    margin-right: 0;
  }
}
.contest-scene button {
  background: #263d35;
  color: #fff0d5;
  border: 1px solid #bba16e;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  margin: 5px;
  max-width: 100%;
  white-space: normal;
}
.contest-scene button:disabled {
  background: #303a35;
  color: #bec4bc;
  cursor: not-allowed;
}
.contest-scene button:focus-visible {
  outline: 2px solid #efcc7c;
  outline-offset: 2px;
}
.contest-scene small {
  display: block;
}
.contest-terms, .contest-secondary, .contest-reference {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 12px;
  color: #dfd5bb;
  font-size: var(--scene-panel-detail, 14px);
}
.contest-arts { display: grid; grid-template-columns: repeat(auto-fit, minmax(136px, 1fr)); gap: 6px; }
.contest-arts button { margin: 0; }
.contest-scene :is(.contest-moves,.contest-arts) button:disabled {
  opacity: 1;
  color: #bcc8bd;
  background: #22332d;
  border-color: #708176;
}
.contest-arts button.chain {
  background: #393f2a;
  color: #ffdc95;
  border-color: #b3975a;
}
.contest-arts button.chain:last-child:nth-child(odd) { grid-column: 1 / -1; }
.contest-secondary { border-top: 1px solid #cfb98055; padding-top: 8px; margin-top: 4px; }
.contest-scene .contest-secondary button {
  margin: 0;
  width: fit-content;
  color: #e5d8b8;
  border-color: #799383;
  background: transparent;
  padding: 4px 10px;
}
.contest-scene .contest-secondary .concede { border-color: transparent; }
.contest-scene :is(.contest-secondary, .contest-moves, .contest-arts) button:enabled:hover {
  border-color: #edd08b;
  background: #415b49;
}
.contest-reference { justify-content: flex-start; gap: 0 24px; }
.contest-reference details { margin: 0; }
.contest-reference details[open] { flex-basis: 100%; }
@media (min-width: 901px) {
  .contest-scene :deep(.in-combat .scene-landscape) { scale:1.27; transform-origin:100% 50%; }
  .contest-scene :deep(.duel-plan) { left: 60%; right: 2%; width: auto; transform: none; max-height: 78%; }
  .contest-scene :deep(.narrative-stage.in-combat.compact-inspector .narrative-inspector.battle-inspector) {
    width: min(430px, 40%);
    top: 104px;
    bottom: 16px;
  }
}
.contest-scene p.tell {
  border-left: 3px solid #d5b46f;
  padding: 4px 10px;
  font-size: var(--scene-panel-text, 16px);
  color: #fff1c4;
  background: linear-gradient(90deg, #b4995126, transparent);
}
/* The half-width ring places the move inscription on the same line as the venue. */
.contest-scene :deep(.narrative-stage:has(.combat-field [data-link], .combat-field [data-reversal]) .narrative-heading h2) {
  opacity: 0;
}
@media (min-width: 901px) and (max-height: 800px) {
  .contest-scene :deep(.battle-inspector .inspector-actions:has(.contest-moves)) { gap: 6px; }
  .contest-scene :deep(.battle-inspector:has(.contest-moves) :is(p, details)) { margin-block: 0; }
  .contest-scene .contest-moves button, .contest-scene .contest-arts button {
    margin: 0;
    padding: 5px 8px;
  }
  .contest-scene .contest-arts small { line-height: 1.35; }
}
.contest-miss { color: #c3cebf; }
.contest-scene .duel-pools { margin:0; line-height:1.5; font-size:var(--scene-panel-detail,14px); color:#c4dcd2; }
.duel-pools summary { cursor:pointer; color:#e9ce91; font-variant-numeric:tabular-nums; }
.duel-pools summary span {float:right; color:#acd1be; font-size:.9em}
.duel-pools[open] summary span {display:none}
.mana-cost {color:#b8decf;font-size:.82em;margin-inline-start:.55em;white-space:nowrap}
@media (min-width:901px) and (max-height:960px) {
  .contest-scene :deep(.battle-inspector .inspector-actions:has(.duel-pools)) {gap:5px}
  .contest-scene :deep(.battle-inspector:has(.duel-pools) .narrative-inspector-heading) {margin:0}
  .contest-scene :is(.contest-moves,.contest-arts) button {padding:5px 8px;line-height:1.4}
  .contest-scene .contest-arts small {line-height:1.35}
  .contest-scene .contest-secondary {margin-top:0;padding-top:4px}
}
@media (max-width: 480px) {
  .contest-scene {
    padding: 12px;
  }
  .contest-scene button {
    width: 100%;
    margin: 5px 0;
  }
}
</style>

<style scoped>
.contest-pack { width:clamp(48px,6vw,77px); display:block; }
.scene-recent[data-full="true"] { display: block; }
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
