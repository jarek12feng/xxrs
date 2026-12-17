<script setup lang="ts">
import {computed, shallowRef, watch, onMounted, onBeforeUnmount} from 'vue';
import type {State} from '../world';
import type {Move, CombatArt} from '../combat';
import type {CombatSnapshot} from '../scene2d/combat/sequence';
import CombatField from '../scene2d/combat/CombatField.vue';
import WorkPose from "../scene2d/WorkPose.vue";
import CharacterSprite from '../presentation/CharacterSprite.vue';
import {heroArt} from '../presentation/art';
import {observeActionEnvironment} from '../presentation/actor-action/environment';
import { useBattleTempo } from '../scene2d/combat/battle-tempo';
import {contestFoes} from './content';
import {contestPeer} from './peers';
import {contestPressure} from './last-stand';
import {contestRound} from './rules';
const props=defineProps<{game:State;guest?:ReturnType<typeof contestPeer>;lastMove?:Move;lastArt?:CombatArt}>();
const emit=defineEmits<{finishing:[active:boolean]; talk:[]}>();
const finish=shallowRef<CombatSnapshot|null>(null);
const healing=shallowRef(0);
const played=shallowRef<CombatArt>();
const answered=shallowRef<boolean>();
const tempo = useBattleTempo();
let timer:ReturnType<typeof setTimeout>|undefined;
let environment:ReturnType<typeof observeActionEnvironment>|undefined;
function clear(){if(timer!==undefined)clearTimeout(timer);timer=undefined;if(finish.value)emit('finishing',false);finish.value=null;}
function live(s:State, correct?:boolean):CombatSnapshot|null {
 const d=s.sectContest.duel, f=contestPeer(s.sectContest);
 const pressure=contestPressure(s.sectContest);
 return d&&f&&pressure ? {
   id:`contest-${s.sectContest.edition}-${s.sectContest.results.length}`,
   turn:d.turn,player:d.hp,playerMax:d.maxHp,enemy:d.enemy,enemyMax:d.maxEnemy,
   enemyName:f.name,enemyImage:f.art,effect:d.effect,
   tell:pressure.response,desperate:pressure.desperate,answered:correct,
 } : null;
}
watch(()=>props.game,(now,before)=>{
 clear();
 const prev=live(before);
 played.value=undefined;
 answered.value=undefined;
 healing.value=0;
 if(!prev||!props.lastMove||document.hidden||environment?.reduced())return;
 const p=contestRound(before,props.lastMove,props.lastArt);
 if(!p)return;
 if(now.sectContest.duel?.turn===p.battle.turn || now.sectContest.results.length===before.sectContest.results.length+1){
   played.value=props.lastArt;
   answered.value=p.exchange.correct;
   healing.value=p.healing;
 } else return;
 if(now.sectContest.duel)return;
 const speed=tempo?.rate.value ?? 1;
 if(!speed)return;
 const {battle, outcome} = p;
 if(outcome!==now.sectContest.results.at(-1))return;
 emit('finishing',true);
 finish.value={...prev,turn:battle.turn,player:battle.hp,enemy:battle.enemy,effect:props.lastMove,answered:p.exchange.correct};
 timer=setTimeout(clear,960 / speed);
});
onMounted(()=>{environment=observeActionEnvironment(clear);});
onBeforeUnmount(()=>{clear();environment?.dispose();});
const snapshot=computed(()=>live(props.game,answered.value)??finish.value);
const visibleGuest=computed(()=>props.guest ?? (props.game.sectContest.stage==='entered' ? contestPeer(props.game.sectContest) : undefined));
</script>
<template>
 <div class="contest-world" :data-stage="game.sectContest.stage" :class="{'on-stage': game.sectContest.stage === 'entered' || game.sectContest.stage === 'finished'}" aria-label="内比场上人物">
  <CombatField :art="played" :healing="healing" :equipment="game" :realm="game.realm" v-if="snapshot" @skip="clear" :snapshot="snapshot" :hero="heroArt(game.social.gender,game.realm)" :hero-name="game.name"/>
  <template v-else>
   <CharacterSprite class="contest-hero" :character="heroArt(game.social.gender,game.realm)" :facing="1" :label="game.name"/>
   <button v-if="visibleGuest" type="button" class="contest-opponent opponent-talk"
     data-hotspot="host" :aria-label="visibleGuest.name" @click="emit('talk')">
     <WorkPose v-if="game.sectContest.stage === 'invited' && visibleGuest.art === contestFoes[0].art" motion="xu-salute" />
     <img v-else :src="visibleGuest.art" :alt="visibleGuest.name"/>
     <span>{{ visibleGuest.name }}</span>
   </button>
  </template>
 </div>
</template>
<style scoped>
.contest-world{position:absolute;inset:0 50% 0 0;pointer-events:none;}
.contest-hero,.contest-opponent{position:absolute;bottom:28%;height:40%;width:30%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 10px 7px #0006);}
.contest-hero{left:30%;}.contest-opponent{right:0;}
.opponent-talk { padding:0; margin:0; background:transparent; border:0; cursor:pointer; pointer-events:auto; }
.contest-world .opponent-talk:focus-visible { outline:none; }
.opponent-talk:focus-visible span { text-decoration:underline; text-underline-offset:3px; }
.opponent-talk img { width:100%; height:100%; object-fit:contain; object-position:bottom; }
.opponent-talk span { position:absolute; bottom:0; left:50%; transform:translateX(-50%); padding:2px 6px; background:#112921ed; color:#f4e5bd; visibility:hidden; }
.opponent-talk:is(:hover,:focus-visible) span { visibility:visible; }
.on-stage .contest-hero,.on-stage .contest-opponent{bottom:45%;}
.contest-world :deep(.combat-field){--combat-reach:40px;}
@media (min-width:901px) {
  .contest-world :deep(.combat-field:has(.rival-frames) :is([data-link],[data-reversal]) strong) {top:9%;}
  .contest-world :deep(.combat-field:has([data-form]) .combat-name) { bottom: -1.9em; }
  .contest-world :deep(.combat-field:has([data-form]) .combat-enemy .combat-loss) { right: -30%; top: -6%; }
  .contest-world :deep(.combat-field:has(.hero-frames) .combat-art span) { translate: 0 9vh; }
}
@media(max-width:900px){.contest-world :deep(.combat-skip){top:4%;left:78%;bottom:auto;}}
.contest-world :deep(.combat-player),.contest-world :deep(.combat-enemy){bottom:45%;height:40%;width:30%;}
.contest-world :deep(.combat-player){left:30%;}.contest-world :deep(.combat-enemy){right:0;}
@media(min-width:901px){.contest-world[data-stage="entered"] .contest-hero{left:46%;}.contest-world[data-stage="finished"] .contest-hero{left:64%;bottom:20%;}}
@media(max-width:900px){.contest-world{right:0;}.contest-hero{left:5%;}.contest-opponent{right:5%;}.contest-world :deep(.combat-player){left:5%;}.contest-world :deep(.combat-enemy){right:5%;}.contest-hero,.contest-opponent,.contest-world :deep(.combat-player),.contest-world :deep(.combat-enemy){bottom:43%;height:29%;}}
</style>
