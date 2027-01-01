<script setup lang="ts">
import { rescueMoves, moves, combatArts, type Move, type CombatArt } from "../combat";
import { computed, ref, watch } from 'vue';
import type { State, Intent } from '../core';
import ShrineThreshold from './ShrineThreshold.vue';
import CombatField from '../scene2d/combat/CombatField.vue';
import CombatBar from '../scene2d/combat/CombatBar.vue';
import { autoBattleContext } from '../scene2d/combat/auto-battle';
import { provideBattleTempo, useBattleTempo } from '../scene2d/combat/battle-tempo';
import BattleSettlement from '../scene2d/combat/BattleSettlement.vue';
import { useBattleSettlement } from '../scene2d/combat/battle-settlement';
import { artOptions, selectedArt } from '../scene2d/combat/art-options';
import { heroArt } from '../presentation/art';
import { readingLead } from '../reading';
import { rescueArts, rescueExchange, rescueTell, rescuePower, rescueEnemy } from './rules';
import { rescueSnapshot, type RescueSnapshot } from './battle-presentation';
const props=defineProps<{game:State;busy:boolean;terminal?:RescueSnapshot;terminalArt?:CombatArt}>();
const emit=defineEmits<{act:[intent:Intent];skip:[]}>();
const { result, continueBattle } = useBattleSettlement('rescue');
if (!useBattleTempo()) provideBattleTempo();
const d=computed(()=>props.game.adventure.rescue);
const workerLine = computed(() => {
  if (!d.value?.turn) return '守祠妖修双手托住石门，鹿角蹭落一阵灰。药工抬臂挡住碎石：“门又往下沉了！”';
  if (d.value.enemy <= rescueEnemy.hp / 3) return '药工弓着腰，伸手去够门外的石阶。';
  return d.value.enemy <= rescueEnemy.hp * 2 / 3
    ? '药工朝门外挪了两步，篓底磕上石阶。'
    : '药工双手撑膝，试着站起来。';
});
const previousExchange = computed(() => {
  if (!d.value?.turn) return null;
  const last = props.game.adventure.result;
  const incoming = rescueEnemy.pattern[(d.value.turn - 1) % rescueEnemy.pattern.length];
  return incoming === d.value.effect ? { lead: '', rest: last } : readingLead(last, 48, 1);
});
const requested=ref<CombatArt>(), art=ref<CombatArt>();
watch(()=>d.value?.turn,()=>{art.value=requested.value;requested.value=undefined;});
const snapshot=computed(()=>props.terminal ?? rescueSnapshot(props.game));
const autoBattle = computed(() => d.value && snapshot.value
  ? autoBattleContext(props.game, snapshot.value.id, d.value.effect, snapshot.value.tell === 'guard')
  : undefined);
const outcome = computed(() => {
  if (!props.terminal) return;
  const { step } = props.game.adventure;
  if (step === 'home') return 'escaped';
  return step === 'apothecary' ? 'withdrawn' : 'blocked';
});
const options=computed(()=>[...Object.entries(moves).map(([id])=>{
  const forecast=rescueExchange(props.game,id as Move);
  const p=forecast?.exchange;
  const purpose = {guard:'撑住断门，挡住冲力',discern:'循落尘辨出真流',strike:'趁阵光回落斩断残纹'}[id as Move];
  return {id, forecast:forecast ?? undefined, detail:purpose + (p?.herbs ? ' · 耗草 ' + p.herbs : ''),label:rescueMoves[id as Move],preview:p?`削减阵流 ${p.damage} · 承伤 ${p.incoming}${p.healing ? ` · 回气 ${p.healing}` : ''}${p.herbs ? ` · 耗草 ${p.herbs}` : ''}`:''};
}),...artOptions(rescueArts(props.game),id=>rescueExchange(props.game,combatArts[id].move,id))]);
function move(id:string){
  if(props.busy)return;
  const a=selectedArt(rescueArts(props.game),id);
  if(!a && !(id in moves))return;
  requested.value=a?.id;
  emit('act',{type:'adventure',action:a?.move??id as Move,...(a?{art:a.id}:{})});
}
</script>
<template>
  <div v-if="snapshot" class="rescue-combat">
    <CombatField :equipment="game" :realm="game.realm" :snapshot="snapshot" :art="terminal ? terminalArt : art" :aftermath="result?.receipt.tone" :hero="heroArt(game)" :hero-name="game.name" @skip="emit('skip')">
      <template #field-effect="{ beat }">
        <ShrineThreshold :method="game.adventure.method" :tell="snapshot.tell" :remaining="snapshot.enemy" :maximum="rescueEnemy.hp" :beat="beat" :outcome="outcome" />
      </template>
    </CombatField>
    <CombatBar v-if="d" :auto-battle="autoBattle" :turn="d.turn" :player="d.hp" :player-max="rescuePower.hp" :enemy="d.enemy" :enemy-max="rescueEnemy.hp" enemy-name="失控阵流" :tell="rescueTell(game)" :last-exchange="previousExchange?.rest" :options="options" :busy="busy" retreat-label="撤回药庐" @move="move" @retreat="emit('act',{type:'adventure',action:'retreat'})">
      <template #result><p class="worker-signal" role="status">{{ previousExchange?.lead || workerLine }}</p></template>
    </CombatBar>
    <BattleSettlement v-if="result" :receipt="result.receipt" :final="terminal" :next-label="result.nextLabel" @continue="continueBattle" />
  </div>
</template>
<style scoped>
.rescue-combat { position:absolute; inset:0; z-index:8; background:linear-gradient(180deg,#141a1210 24%,#101e174d 70%,#0d1c17cc); color:#f5e8cd; }
.rescue-combat :deep(.shrine-threshold) { translate:0 calc(-1 * var(--rescue-rise, 0px)); }
.rescue-combat :deep(.combat-enemy) { right:31%; bottom:51%; height:30%; width:17%; transform:none; }
.rescue-combat :deep(.combat-player) { left:21%; bottom:47%; height:31%; }
.rescue-combat :deep(.combat-name) { bottom:0; font-size:13px; padding:2px 8px; }
.rescue-combat :deep(.combat-enemy .combat-name),
.rescue-combat :deep(.exchange-contact) { display:none; }
.rescue-combat :deep(.combat-loss) { z-index:1; }
.rescue-combat :deep(.combat-enemy .combat-loss) { top:26%; }
.rescue-combat :deep(.combat-bar) {
  left:5%; right:5%; bottom:68px; max-height:36%; padding:8px 14px;
  border-top-color:#c2ae7e;
}
.rescue-combat:has(:deep(.combat-field[data-phase]:not([data-phase="ready"]))) :deep(.combat-bar) { visibility:hidden; }
.rescue-combat :deep(.combat-tell) { margin:0 0 4px; }
.rescue-combat :deep(.combat-vitals) { margin-bottom:3px; }
.rescue-combat :deep(.combat-reference) { min-height:24px; max-height:min(72px, 10vh); }
.rescue-combat :deep(.combat-help) { margin:3px 0; }
.rescue-combat :deep(.battle-settlement) { bottom:68px; }
.rescue-combat :deep(.duel-plan) { bottom:68px; }
.rescue-combat:has(.duel-plan.running) :deep(.combat-skip) { display:none; }
.rescue-combat :deep(.combat-commands) { grid-template-columns:repeat(3, minmax(0,1fr)) auto; }
.rescue-combat :deep(.combat-commands > button) { min-height:49px; padding:5px 10px; }
.rescue-combat :deep(.combat-retreat) { grid-column:auto; align-self:stretch; justify-self:stretch; align-content:center; }
.worker-signal { margin:1px 0 5px; color:#e6d7af; font-size:14px; line-height:1.4; }
@media(min-width:1100px) {
  .rescue-combat :deep(.battle-settlement) {
    left:auto; right:24px; width:min(340px, 27%); translate:none; box-sizing:border-box;
  }
}
@media(max-width:900px) {
  .rescue-combat :deep(.combat-player) { left:7%; width:30%; height:25%; bottom:42%; }
  .rescue-combat :deep(.combat-enemy) { right:19%; width:16%; height:21%; bottom:42%; }
  .rescue-combat :deep(.combat-bar) { bottom:68px; left:2%; right:2%; max-height:43%; }
  .rescue-combat :deep(.combat-commands) { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .rescue-combat :deep(.combat-retreat) { grid-column:1/-1; justify-self:end; }
}
@media(max-height:650px) {
  .rescue-combat :deep(.combat-bar) { bottom:60px; max-height:42%; }
  .rescue-combat :deep(.combat-player), .rescue-combat :deep(.combat-enemy) { bottom:49%; }
}
</style>
