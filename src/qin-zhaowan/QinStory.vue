<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import { computed, nextTick, ref, shallowRef, watch } from "vue";
import type { State, Intent } from "../world";
import type { SoundCue } from "../sound-cues";
import { characterArt, heroArt } from "../presentation/art";
import { suAttire } from "../presentation/su-attire";
import { useSceneScore } from "../presentation/scene-score";
import SceneVeil from "../presentation/SceneVeil.vue";
import { rivalCast } from "../combat";
import { selectedArt } from "../scene2d/combat/art-options";
import { moves } from "../expedition/content";
import CombatField from "../scene2d/combat/CombatField.vue";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { qinOffer, qinResult, remembers, type Offer } from "./rules";
import { settings, dialogue, choices } from "./story";
import { qinFacts, type QinFact } from "./facts";
import { qinLead } from "./history";
import { qinArts, qinFight, type QinMove } from "./fight";

const props=defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[Intent];sound:[SoundCue]}>();
const available=computed(()=>qinOffer(props.game));
const stage=shallowRef<Offer>();
const panel=ref<HTMLDialogElement>();
const line=ref(0), fighting=ref(false), playing=ref(false);
const path=ref<QinMove[]>([]);
const change=ref("");
const waiting=ref<QinFact>(), result=ref<QinFact>(), confirm=ref<QinFact>();
const page=computed(()=>stage.value?.page);
const set=computed(()=>page.value && settings[page.value]);
const rows=computed(()=>stage.value ? dialogue(props.game,stage.value):[]);
const phrase=computed(()=>rows.value[line.value]);
const more=computed(()=>line.value<rows.value.length-1);
const labels=computed(()=>stage.value?choices(props.game):{});
const match=computed(()=>fighting.value && stage.value?.fight ? qinFight(props.game,stage.value.fight,path.value):undefined);
const battle=computed(()=>match.value?.battle);
const opponent=computed(()=>match.value?.opponent ?? "");
const snapshot=computed(()=>{
  const b=battle.value;
  return b ? {id:"qin-"+page.value,turn:b.turn,player:b.hp,playerMax:b.maxHp,enemy:b.enemy,enemyMax:b.maxEnemy,
    enemyName:opponent.value,enemyImage:page.value==="shadow"?"/art/qin-zhaowan/ambush.png":(outfit("秦照晚", "ready") ?? "/art/qin-zhaowan/saber.png"),
    rival:match.value?.outcome==="ongoing"?rivalCast(b,opponent.value,b.maxEnemy!):undefined,
    answered:match.value?.answered, effect:match.value?.previous??"none",tell:match.value?.tell}:null;
});
const pose=computed(()=>{
  switch(page.value){
    case "late":return "apprentice";
    case "blades":case "shadow":case "grudge":return "saber";
    case "forge":return line.value<4 ? "inspect":"forge";
    case "question":return result.value==="qinReturn" ? "inspect":"forge";
    case "fire":return line.value>0 || result.value ? "hurt":"forge";
    case "sunset":return result.value==="qinFriends" ? "saber":"cup";
    case "farewell":return more.value ? "forge":"farewell";
    default:return "forge";
  }
});
const art=computed(()=>{
  if(pose.value==="apprentice")return "/art/nascent-journey/stay-apprentice-wait.webp";
  const dressed = outfit("秦照晚", pose.value === "saber" ? "ready" : "talk");
  if (dressed) return dressed;
  const ext=pose.value==="saber" || pose.value==="forge" ? "png":"webp";
  return "/art/qin-zhaowan/"+pose.value+"."+ext;
});
const arts = computed(() => stage.value?.fight && match.value
  ? qinArts(props.game, stage.value.fight, match.value.battle, match.value.previous) : []);
const options = computed(() => [
  ...Object.entries(moves).map(([id,label])=>({id,label})),
  ...arts.value.map(a => ({ id: a.id, label: a.name, category: "art" as const, disabled: !!a.error, detail: a.error || a.hint })),
]);
const left=computed(()=>page.value==="tea"?"苏婉宁":props.game.name);
const leftArt=computed(()=>page.value==="tea"?(outfit("苏婉宁","tea") ?? suAttire.jade):characterArt(heroArt(props.game)));
const dangerous=computed(()=>page.value==="grudge" && !!stage.value?.fight);
const disabled=computed(()=>props.busy || !!waiting.value || playing.value);
const actor=computed(()=>phrase.value?.[0]===left.value?"left":phrase.value?.[0]==="俞枭"?"center":"right");
const outcome=computed(()=>result.value ? qinResult(props.game,result.value):"");
const actions=computed(()=>stage.value?.choices.filter(key=>labels.value[key] &&
  (!stage.value?.fight || (match.value?.outcome==="win" ? key!=="qinGrudge" : key==="qinGrudge")))??[]);
const cue=computed(()=>result.value ? (["qinLost","qinKilled","qinSlay","qinCover"].includes(result.value)?"silent-thunder":"one-brush"):
  fighting.value?"crossing-blades":set.value?.[2]);
useSceneScore(()=>cue.value?{chapter:"practice",music:cue.value,dialogue:!fighting.value}:undefined,"panel");
function show(){
  if(props.busy || !available.value)return;
  stage.value=available.value;
  line.value=0;
  playing.value=fighting.value=false;
  result.value=confirm.value=waiting.value=undefined;
  path.value=[];
  change.value="";
  if(!panel.value?.open)panel.value?.showModal();
  emit("sound",page.value==="forge"?"vault-bronze":page.value==="fire"?"old-thunder":"map-brush");
  nextTick(()=>panel.value?.focus());
}
function leave(){
  if(waiting.value || (fighting.value && (dangerous.value || match.value?.outcome==="win")))return;
  panel.value?.close();
  stage.value=undefined;
}
function advance(){
  if(!disabled.value && more.value && !result.value && !fighting.value)line.value++;
}
function act(key:QinFact){
  if(disabled.value || result.value)return;
  if((key==="qinKilled"||key==="qinSlay"||key==="qinLeave") && confirm.value!==key){confirm.value=key;return;}
  waiting.value=key;
  emit("act",{type:"proofChronicle",action:{kind:"qin",choice:key,...(fighting.value?{moves:[...path.value]}:{})}});
}
watch(()=>props.game,(game,before)=>{
  if(!stage.value)return;
  if(game.status!=="alive"){
    panel.value?.close();
    stage.value=undefined;
    return;
  }
  if(waiting.value && remembers(game,waiting.value)){
    const delta=game.workshop.iron-before.workshop.iron;
    change.value=delta>0 ? "玄铁料 +"+delta : game.workshop.ward<before.workshop.ward ? "护脉丹 −1" :
      game.injury>before.injury ? "伤势 +1" : "";
    result.value=waiting.value;
    waiting.value=confirm.value=undefined;
    playing.value=fighting.value=false;
    nextTick(()=>panel.value?.focus());
  } else if(available.value?.page!==page.value)leave();
});
watch(()=>props.busy,busy=>{if(!busy && waiting.value && !remembers(props.game,waiting.value))waiting.value=undefined;},{flush:"post"});
function start(){
  if(disabled.value)return;
  fighting.value=true;
  emit("sound","sword-parry");
}
function play(id:string){
  if(disabled.value || match.value?.outcome!=="ongoing" ||
      (!Object.hasOwn(moves,id) && !selectedArt(arts.value,id)))return;
  path.value.push(id as QinMove);
  if(match.value && String(match.value.outcome)==="loss")act(page.value==="grudge"?"qinFall":page.value==="shadow"?"qinCover":"qinLost");
}
function keydown(e:KeyboardEvent){
  if((e.key===" "||e.key==="Enter") && !e.repeat && more.value && !(e.target instanceof HTMLButtonElement)){
    e.preventDefault();advance();
  }
}
</script>

<template>
  <button v-if="available" class="qin-entry" :disabled="busy" @click="show">
    {{ available.page==="forge"?"炉边 · 秦照晚":"故人刀 · "+settings[available.page][0] }}
  </button>
  <Teleport to="body">
    <dialog ref="panel" class="old-blade" aria-label="故人刀" @keydown.stop="keydown" @cancel.prevent="leave">
      <SceneVeil :scene="page??'away'" :seed="game.seed" :covered="!stage"/>
      <section v-if="stage && set" :key="page" :data-page="page" class="blade-yard"
        :style="{backgroundImage:'linear-gradient(#071619ad,transparent 40%,#091b2055), url('+set[1]+')'}">
        <header>
          <h2><small>故人刀</small>{{ set[0] }}</h2>
          <button v-if="!fighting" :disabled="!!waiting" @click="leave">离开　×</button>
        </header>
        <template v-if="match && battle && snapshot">
          <CombatField class="blade-duel" :terrain="page === 'shadow' ? 'mirror' : undefined" :scene-speech="null" :equipment="game" :realm="game.realm" :snapshot="snapshot"
            :hero="heroArt(game)" :hero-name="game.name" :art="match.art" :healing="match.healing" @playing="playing=$event"/>
          <CombatBar v-if="match.outcome==='ongoing'" :turn="battle.turn" :battle="battle"
            :player="battle.hp" :player-max="battle.maxHp!" :enemy="battle.enemy" :enemy-max="battle.maxEnemy!"
            :enemy-name="opponent" :options="options" :tell="match.clue" :busy="disabled"
            :help="dangerous?'六合限满或气势耗尽，身死道消。':'六合内破势。刀重则守，虚招须辨，露隙便攻。'"
            :retreat-disabled="dangerous" :retreat-label="dangerous?'生死战 · 不可退':'收招退出'" @retreat="leave" @move="play">
            <template #result><p class="contact" :key="battle.turn">{{match.note || (dangerous?'已越生死线 · 不可退':'胜负未定，随时可收手')}}</p></template>
          </CombatBar>
        </template>
        <template v-else>
          <img class="actor left" :class="{flip:page==='tea'}" :src="leftArt" :alt="left"/>
          <img v-if="page==='forge'" class="actor center" :src="outfit('俞枭') ?? characterArt('raider')" alt="俞枭"/>
          <img v-if="page!=='parcel' && (!result || !['qinLeave','qinPart','qinFar','qinSlay','qinKilled','qinTea'].includes(result))" class="actor right" :data-pose="pose" :key="pose" :src="art" :alt="page==='late'?'炉前学徒':'秦照晚'"/>
          <img v-if="page==='parcel'" class="parcel" src="/art/workshop/spirit-iron.webp" alt="匣中玄铁"/>
          <div v-if="page==='fire' && !result" class="fire" aria-hidden="true"></div>
          <button v-if="phrase?.[0] && !result" :disabled="!more" :key="line" :data-side="actor" class="blade-words" @click="advance">
            <strong>{{phrase[0]}}</strong>“{{phrase[1]}}”
          </button>
        </template>
        <aside v-if="result" class="verdict" role="status">
          <strong>{{qinFacts[result][0]}}</strong>
          <p>{{outcome}}</p>
          <small v-if="!available && qinLead(game,result)">{{qinLead(game,result)}}</small>
          <small v-if="change">{{change}}</small>
          <button v-if="available && available.page!==page" :disabled="busy" @click="show">接着看 · {{settings[available.page][0]}}</button>
          <button @click="leave">返回</button>
        </aside>
        <aside v-else-if="fighting && match?.outcome==='loss' && !waiting && !busy" class="blade-actions">
          <p>此战尚未记入卷宗。</p>
          <button @click="act(page==='grudge'?'qinFall':page==='shadow'?'qinCover':'qinLost')">重试保存</button>
        </aside>
        <aside v-else-if="!fighting || match?.outcome==='win' && !playing" class="blade-actions" :key="line+'-'+fighting">
          <small v-if="!fighting">{{ page==='late'?'旧铺':"秦照晚 · "+stage.life.label }}　·　{{line+1}} / {{rows.length}}</small>
          <p v-if="!fighting && !phrase?.[0]">{{phrase?.[1]}}</p>
          <button v-if="more && !fighting" @click="advance">下一句　›</button>
          <template v-else-if="confirm">
            <p>{{labels[confirm]}}。此去不可挽回。</p>
            <button @click="act(confirm)">就这样做</button><button @click="confirm=undefined">再想想</button>
          </template>
          <template v-else>
            <p v-if="match">{{match.note}}</p>
            <template v-if="stage.fight && !fighting">
              <p v-if="dangerous">六合定生死。败则身死，越线后不能收手。</p>
              <p v-else>六合内决胜，败退伤势 +1，至多六。{{page==='shadow'?'她替你挡住第一击。':'胜后可收手。'}}</p>
              <button :disabled="disabled" @click="start">{{dangerous?'越线，接下生死战':page==='shadow'?'迎击伏弩客':'接她一刀'}}</button>
            </template>
            <button v-for="id in actions" :key="id" :disabled="disabled" @click="act(id)">{{labels[id]}}</button>
            <small v-if="page==='fire' && !labels.qinBoth">若要两全，可用护脉丹，或以剑修佩剑、长春携瓶、吐纳御灵宝相助。</small>
          </template>
        </aside>
      </section>
    </dialog>
  </Teleport>
</template>
<style scoped src="./qin.css"></style>
