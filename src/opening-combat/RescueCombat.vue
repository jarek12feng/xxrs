<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { State, Intent } from '../core';
import { moves, combatArts, type Move, type CombatArt } from '../combat';
import CombatField from '../scene2d/combat/CombatField.vue';
import CombatBar from '../scene2d/combat/CombatBar.vue';
import { artOptions, selectedArt } from '../scene2d/combat/art-options';
import { heroArt } from '../presentation/art';
import { rescueArts, rescuePreview, rescueTell, rescuePower, rescueEnemy } from './rules';
const props=defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[intent:Intent]}>();
const d=computed(()=>props.game.adventure.rescue);
const requested=ref<CombatArt>(), art=ref<CombatArt>();
watch(()=>d.value?.turn,()=>{art.value=requested.value;requested.value=undefined;});
const snapshot=computed(()=>d.value?{id:`rescue-${props.game.adventure.attempts}`,turn:d.value.turn,player:d.value.hp,enemy:d.value.enemy,enemyName:'失控阵流',tell:rescueEnemy.pattern[d.value.turn%rescueEnemy.pattern.length],effect:d.value.effect}:null);
const options=computed(()=>[...Object.entries(moves).map(([id])=>{
  const p=rescuePreview(props.game,id as Move);
  const purpose = {guard:'撑住断门，挡住冲力',discern:'循着红绳认出真流',strike:'趁阵光回落斩断残纹'}[id as Move];
  return {id,detail:purpose + (p?.herbs ? ' · 耗草 ' + p.herbs : ''),label:{guard:'稳住断门',strike:'截断残纹',discern:'辨清阵流'}[id as Move],preview:p?`削减阵流 ${p.damage} · 承伤 ${p.incoming} · 耗草 ${p.herbs}`:''};
}),...artOptions(rescueArts(props.game),id=>rescuePreview(props.game,combatArts[id].move,id))]);
function move(id:string){
  if(props.busy)return;
  const a=selectedArt(rescueArts(props.game),id);
  if(!a && !(id in moves))return;
  requested.value=a?.id;
  emit('act',{type:'adventure',action:a?.move??id as Move,...(a?{art:a.id}:{})});
}
</script>
<template>
  <div v-if="d" class="rescue-combat">
    <div class="broken-current" aria-hidden="true"><i/><i/><i/></div>
    <CombatField :realm="game.realm" :snapshot="snapshot" :art="art" :hero="heroArt(game.social.gender,game.realm)" :hero-name="game.name" />
    <p v-if="!d.turn" class="rescue-report">守祠妖修撑住了另一扇门。药工的红绳还在门下。</p>
    <CombatBar :turn="d.turn" :player="d.hp" :player-max="rescuePower.hp" :enemy="d.enemy" :enemy-max="rescueEnemy.hp" enemy-name="失控阵流" :tell="rescueTell(game)" :last-exchange="d.turn ? game.adventure.result : undefined" :options="options" :busy="busy" retreat-label="牵绳撤回药庐" @move="move" @retreat="emit('act',{type:'adventure',action:'retreat'})" />
  </div>
</template>
<style scoped>
.rescue-combat{position:absolute;inset:0;z-index:8;background:linear-gradient(#10221b55,#10221bb8);color:#f5e8cd}
.rescue-combat :deep(.combat-enemy::before),.rescue-combat :deep(.combat-enemy::after) {
  content:""; position:absolute; inset:10% 7% 20%; border:4px double #a6ddca;
  border-radius:48% 24%; transform:rotate(30deg); filter:drop-shadow(0 0 10px #91d9c7);
}
.rescue-combat :deep(.combat-enemy::after) {inset:23% 21% 32%;transform:rotate(-25deg);}
.rescue-combat :deep(.enemy-hit .combat-enemy::before) {transform:rotate(46deg) scale(.85);}
.rescue-report{position:absolute;left:8%;right:8%;top:11%;padding:10px;background:#12271edd;font-size:14px;line-height:1.6}
</style>
