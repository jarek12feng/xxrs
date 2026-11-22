<script setup lang="ts">
import { combatArts, type CombatArt } from '../combat';
import CombatField from '../scene2d/combat/CombatField.vue';
import CombatBar from '../scene2d/combat/CombatBar.vue';
import { artOptions, selectedArt } from '../scene2d/combat/art-options';
import { expeditionArts, exchangePreview } from './combat';
import { heroArt } from '../presentation/art';
import { realmPressure, opponentRealmName } from "../realm-pressure";
import SceneResponse from "../SceneResponse.vue";
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../core";
import { encounters, moves, type Move } from "./content";
import { expeditionError, type ExpeditionAction } from "./rules";
import { readiness } from "../combat/game";
import { preparationAdvice, battleMeters } from "./presentation";
import { movePurpose } from '../player-guidance';
import { moveHint } from "./combat";
import { combatStyle } from "../combat/game";
import ExpeditionResolution from "./ExpeditionResolution.vue";
import BattleStage from "./BattleStage.vue";
import { expeditionIntermission } from "./progression";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; cultivate: [] }>();
const preparing = ref(false);
const style = computed(() => combatStyle(props.game));
const advice = computed(() => preparationAdvice(props.game));
const meters = computed(() => battleMeters(props.game));
const q = computed(() => props.game.expedition);
const encounter = computed(() => encounters[Math.min(q.value.cleared, 2)]!);
const power = computed(() => readiness(props.game));
const beforeRealm = computed(() => readiness({ ...props.game, realm: 0 }));
const actions = computed<
  { action: ExpeditionAction; label: string; hint?: string }[]
>(() =>
  !q.value.accepted
    ? [{ action: "accept", label: "接取护送与旧阵委托" }]
    : q.value.cleared === 3
      ? []
      : q.value.duel
        ? [
            ...(Object.keys(moves) as Move[]).map((action) => ({
              action,
              label: moves[action],
              hint: moveHint(props.game, action),
            })),
            { action: "withdraw", label: "主动撤回 · 不新增伤势" },
          ]
        : q.value.cleared === 1
          ? [
              { action: "studyArray", label: "辨认阵纹 · 神识 6 / 心得 2" },
              { action: "healArray", label: "温养草根 · 消耗灵草 4" },
            ]
          : [{ action: "enter", label: "备齐补给，开始交锋" }],
);
const requestedArt=ref<CombatArt>(), lastArt=ref<CombatArt>();
watch(()=>q.value.duel?.turn,()=>{lastArt.value=requestedArt.value;requestedArt.value=undefined;});
const snapshot=computed(()=>q.value.duel?{id:`escort-${q.value.attempts}`,turn:q.value.duel.turn,player:q.value.duel.hp,enemy:q.value.duel.enemy,enemyName:encounter.value.foe,enemyImage:q.value.cleared===2?'/art/characters/golem.webp':'/art/characters/raider.webp',effect:q.value.effect}:null);
const combatOptions=computed(()=>[...Object.entries(moves).map(([id,label])=>{
  const preview=exchangePreview(props.game,id as Move);
  return {id,label,detail:movePurpose[id] + (preview?.herbs ? ' · 耗草 ' + preview.herbs : ''),preview:moveHint(props.game,id as Move,preview)};
}),...artOptions(expeditionArts(props.game),id=>exchangePreview(props.game,combatArts[id].move,id))]);
function combatMove(id:string){if(props.busy)return;const a=selectedArt(expeditionArts(props.game),id);if(!a && !(id in moves))return;requestedArt.value=a?.id;emit('act',{type:'expedition',action:a?.move??id as Move,...(a?{art:a.id}:{})});}
</script>
<template>
  <Teleport to="body" :disabled="!q.duel">
  <section
    class="expedition-panel"
    :class="{ 'active-battle': q.duel }"
    aria-label="青嶂关冒险委托"
  >
    <template v-if="q.duel">
      <header class="battle-heading">
        <h3>
          {{ encounter.name }} · {{ opponentRealmName(encounter) }}
        </h3>
        <small>{{ style.name }} · 灵草 {{ game.herbs }}</small>
      </header>
      <div class="escort-field">
        <CombatField :snapshot="snapshot" :art="lastArt" :hero="heroArt(game.social.gender,game.realm)" :hero-name="game.name" />
        <p v-if="!q.duel.turn" class="escort-report">{{ encounter.story }}</p>
        <CombatBar :battle="q.duel ?? undefined" :turn="q.duel.turn" :player="q.duel.hp" :player-max="meters.playerMax" :enemy="q.duel.enemy" :enemy-max="meters.enemyMax" :enemy-name="encounter.foe" :last-exchange="q.duel.turn ? q.last : undefined" retreat-label="撤回整备 · 已用补给不退" :tell="encounter.tells[q.duel.turn % encounter.tells.length]!" :options="combatOptions" :busy="busy" @move="combatMove" @retreat="emit('act',{type:'expedition',action:'withdraw'})" />
      </div>
    </template>
    <template v-else>
      <h3>青嶂关 · 护送与旧阵</h3>
      <details><summary>药队行程</summary><ol>
        <li v-for="(e, i) in encounters" :key="e.name">
          {{ q.cleared > i ? "✓" : q.cleared === i ? "→" : "◇" }} {{ e.name }}
        </li>
      </ol></details>
      <p v-if="!q.accepted">
        药队需要同行之人。先以炼气之身护送、寻踪；随后药队回坊市、封阵休整，待你筑基再合力取出阵核里的证据。可随时在交锋外回洞府准备。
      </p>
      <template v-else-if="q.cleared < 3">
        <h4>
          {{ encounter.name
          }}<template v-if="q.cleared !== 1">
            · {{ encounter.foe }} · {{ opponentRealmName(encounter) }}</template
          >
        </h4>
        <p v-if="q.cleared !== 1 && q.cleared < 3">
          {{ realmPressure(game, encounter).description }}
        </p>
        <p>
          {{
            q.cleared === 1
              ? "药签上的印记通往旧阵。阵眼被乱流和草根缠住，下面似乎压着一件旧物。"
              : expeditionIntermission(game) || encounter.story
          }}
        </p>
        <p v-if="!q.duel">
          行前回山下休整、筹备一月（若遇旧约先赴约），灵石
          {{ encounter.cost }}；首次完成奖励灵石 {{ encounter.reward }}、灵草
          2。失败保留已过小关，伤势 +1。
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
            }}。凝神、研读、剑意与固本提高伤害；根基提高气势。正确应对额外造成 6
            点伤害，并少受 8 点伤害。
          </p>
        </details>
        <p v-if="q.cleared === 2">
          需筑基。建议根基 6、神识 6、心得 2；建议不是必胜门槛，仍需看破招式。
        </p>
        <BattleStage
          :gender="game.social.gender"
          :realm="game.realm"
          v-if="q.cleared !== 1 && q.effect !== 'win'"
          :quest="q"
          :foe="encounter.foe"
          :player-max="meters.playerMax"
          :enemy-max="meters.enemyMax"
        />
      </template>
      <BattleStage
        :gender="game.social.gender"
        :realm="game.realm"
        v-if="q.effect === 'win' && !q.duel && q.cleared !== 2"
        :quest="q"
        :foe="encounters[Math.max(0, q.cleared - 1)]!.foe"
      />
      <SceneResponse v-if="q.last" label="刚才的经过" :text="q.last" />
      <div class="expedition-actions">
        <button
          v-for="a in actions"
          :key="a.action"
          :disabled="busy || !!expeditionError(game, a.action)"
          @click="emit('act', { type: 'expedition', action: a.action })"
        >
          {{ a.label
          }}<small>{{ expeditionError(game, a.action) || a.hint }}</small>
        </button>
        <button :aria-expanded="preparing" @click="preparing = !preparing">{{ preparing ? "收起行装" : "检查行装与补给" }}</button>
        <template v-if="preparing"><button
          v-for="tip in advice"
          :key="tip.label"
          :disabled="busy || !!game.pending || game.status !== 'alive'"
          @click="emit('act', tip.intent)"
        >
          {{ tip.label }}<small>{{ tip.text }}</small>
        </button>
        </template><button
          v-if="!q.duel && q.accepted && q.cleared < 3"
          :disabled="busy"
          @click="emit('cultivate')"
        >
          回洞府准备 · 每月修行消耗寿元
        </button>
      </div>
      <ExpeditionResolution :game="game" />
      <p v-if="q.cleared === 3">
        护身诀已记入功法。如今可细看山口解法，决定救草、开山或修复旧阵；雾海中人会记得你走过的这条归路。
      </p>
    </template>
  </section>
  </Teleport>
</template>
<style scoped>
.expedition-panel {
  padding: 20px;
  border: 1px solid #9b986e;
  border-radius: 12px;
  background: #19382fe8;
  color: #f2e8c8;
  margin: 16px 0;
}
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
