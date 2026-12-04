<script setup lang="ts">
import {ref} from 'vue';
import type {State,Intent} from '../core';
import NarrativeStage from '../scene2d/NarrativeStage.vue';
import AdmissionChoices from './AdmissionChoices.vue';
import {heroArt} from '../presentation/art';
import CharacterSprite from '../presentation/CharacterSprite.vue';
defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[intent:Intent];close:[]}>();
const active=ref('teacher');
</script>
<template>
  <NarrativeStage compact-inspector stage-key="admission" title="听松山下 · 药坪求学" image="/art/initiation/tingsong-admission-court.webp" eyebrow="我的入道之路" goal="在药坪求学。你可拜入听松，也可与药队立约。" :hotspots="[{id:'teacher',hitArea:{x:24,y:65,width:10,height:33},label:'温蘅 · 药坪求学',speaker:'温蘅',kind:'person',speech:game.qiJourney.narrative.initiation.admission === 'none' ? '救人的事，药工同我说了。你坐下，我也想听你讲讲。' : undefined,speechAnchor:{x:24,y:48},x:24,y:82},{id:'swordsman',hitArea:{x:35,y:69,width:10,height:33},label:'季衡 · 护路绳阵',kind:'person',speaker:'季衡',speech:game.qiJourney.narrative.initiation.practice === 'passed' ? '这回送得稳。下回换了真药篓，手里也留一圈松绳。' : '来，站横木这边。药篓一离地，你听听哪根绳在响。',speechAnchor:{x:35,y:50},x:35,y:87}]" :active="active" @select="active=$event" @close="active=''">
    <template #world>
      <CharacterSprite class="seeker" :character="heroArt(game.social.gender,game.realm)" :facing="1" :label="game.name" />
      <img class="teacher" src="/art/characters/wenheng.webp" alt="温蘅" />
      <img class="swordsman" src="/art/initiation/jiheng-standing.webp" alt="季衡" />
    </template>
    <AdmissionChoices :game="game" :busy="busy" @act="emit('act',$event)" />
    <template #notes><p>药乡供给草药，听松宗护路、炼药与传法。凡俗生计与修行彼此相连；丹堂和剑院同属听松，入门以后仍可兼修。</p></template>
  </NarrativeStage>
</template>
<style scoped>
.seeker,.teacher,.swordsman{position:absolute;bottom:16%;height:38%;width:17%;object-fit:contain;object-position:center bottom;pointer-events:none;filter:drop-shadow(0 5px 3px #251d1a66)}
.seeker{left:2%}.teacher{left:15.5%;bottom:18%;height:34%;transform:scaleX(-1)}
.swordsman{left:26.5%;bottom:13%;height:36%}
@media(min-width:1200px){
  .narrative-stage[data-stage="admission"] > :deep(.npc-speech.speech-bubble){
    top:max(142px,19%);bottom:auto;left:max(280px,22%);width:min(290px,24%);
  }
  [data-stage="admission"] :deep(.npc-speech .speech-content){max-height:min(160px,22vh)}
  [data-stage="admission"] :deep(.npc-speech::after){content:none}
}
@media(max-width:900px){.seeker,.teacher,.swordsman{bottom:45%;height:28%}}
</style>
