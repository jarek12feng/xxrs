<script setup lang="ts">
import { computed, ref } from "vue";
import type { Intent, State } from "../core";
import type { Move } from "../combat";
import { moves } from "../expedition/content";
import { heroArt } from "../presentation/art";
import { usePracticeScore } from "../presentation/practice-score";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import CombatField from "../scene2d/combat/CombatField.vue";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { peerExchange, peerLetters, peerWon, type Peer } from "./peer-invitations";
const props=defineProps<{game:State; busy:boolean; opponent:Peer}>();
const emit=defineEmits<{act:[intent:Intent]; close:[]}>();
const letter=computed(()=>peerLetters(props.game).find(l=>l.choice===props.opponent));
const sequence=ref<Move[]>([]);
const result=computed(()=>peerExchange(props.game,props.opponent,sequence.value)!);
const d=computed(()=>result.value.battle);
const done=computed(()=>peerWon(props.game,props.opponent));
const options=Object.entries(moves).map(([id,label])=>({id,label}));
const snapshot=computed(()=>({
  id:props.opponent,turn:d.value.turn,player:d.value.hp,playerMax:d.value.maxHp,
  enemy:d.value.enemy,enemyMax:d.value.maxEnemy,enemyName:letter.value!.name,enemyImage:letter.value!.image,
  effect:result.value.previous,tell:result.value.tell,
}));
usePracticeScore(()=>result.value.outcome==="ongoing"?{battle:d.value,danger:false,practice:true}:undefined);
function play(id:string) {
  if(props.busy || result.value.outcome!=="ongoing" || !Object.hasOwn(moves,id))return;
  sequence.value.push(id as Move);
}
function hang() {
  if(!props.busy && result.value.outcome==="win" && !done.value)
    emit("act",{type:"proofChronicle",action:{kind:"peer",choice:props.opponent,moves:[...sequence.value]}});
}
</script>
<template>
  <NarrativeStage v-if="letter" :stage-key="opponent" :title="'诸宗试剑 · '+letter.name" image="/scenes/sect-arena.png" :hotspots="[]" battle :battle-inspector="false">
    <template #world>
      <CombatField :scene-speech="d.turn === 0 ? { speaker: opponent === 'peiStone' ? '逐风剑帖' : letter.name, text: letter.line } : null" :equipment="game" :realm="game.realm" :snapshot="snapshot" :hero="heroArt(game)" :hero-name="game.name"/>
      <CombatBar v-if="result.outcome==='ongoing'" :turn="d.turn" :battle="d" :player="d.hp" :player-max="d.maxHp!" :enemy="d.enemy"
        :enemy-max="d.maxEnemy!" :enemy-name="letter.name" :options="options" :tell="result.clue || ''"
        :help="opponent==='peiStone' ? '三合内破尽剑痕，留意收剑时的空隙。' : '五合定胜负。守住重击，辨清虚招，趁势回击。'"
        :busy="busy" retreat-label="收手" @move="play" @retreat="emit('close')">
        <template #result><p :key="d.turn" class="peer-note" role="status">{{result.note || (opponent==='peiStone' ? '剑影留痕 · 三合' : '点到为止 · 五合')}}</p></template>
      </CombatBar>
      <aside v-else class="peer-end" role="status">
        <strong>{{done ? game.foundationJourney.board.last : result.outcome==='win' ? '剑势已破，台下有人叫好。' : '铜锣已响，对手仍有余力。'}}</strong>
        <p>{{result.note}}</p>
        <button v-if="result.outcome==='loss'" @click="sequence=[]">换一招，再来</button>
        <button v-else-if="!done" :disabled="busy" @click="hang">挂上胜帖</button>
        <button v-if="done || result.outcome==='loss'" @click="emit('close')">回到榜前</button>
      </aside>
    </template>
  </NarrativeStage>
</template>
<style scoped>
.stone-ring :deep(.combat-field .combat-enemy[data-defeated] > img) { opacity:1; translate:5% 0; }
.peer-end {position:absolute;z-index:10;bottom:4%;left:50%;transform:translateX(-50%);box-sizing:border-box;width:min(92%,38em);max-height:29%;overflow:auto;text-align:center;color:#f5dfae;background:#122e2bf5;border:1px solid #c4aa73;padding:12px;pointer-events:auto;}
.peer-end p,.peer-note{margin:4px auto;line-height:1.5}
.peer-end button{margin:4px;padding:8px 16px}
@media(prefers-reduced-motion:no-preference){.peer-end,.peer-note{animation:peer-note .26s ease-out backwards}@keyframes peer-note{from{opacity:0}}}
</style>
