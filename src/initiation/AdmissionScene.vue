<script setup lang="ts">
import {computed, ref} from 'vue';
import type {State,Intent} from '../core';
import NarrativeStage from '../scene2d/NarrativeStage.vue';
import RopeTrial from "./RopeTrial.vue";
import AdmissionChoices from './AdmissionChoices.vue';
import {heroArt} from '../presentation/art';
import CharacterSprite from '../presentation/CharacterSprite.vue';
import {admissionReferral, hasCultivationKit} from './rules';
import {teacherAt} from './teacher';
const props=defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[intent:Intent];close:[]}>();
const active=ref('teacher');
const trial = computed(() => props.game.qiJourney.narrative.initiation);
const teacher = computed(() => teacherAt(props.game, 'dan'));
const swordsman = computed(() => teacherAt(props.game, 'jian'));
const teacherLines = computed(() => {
  const { admission, practice } = props.game.qiJourney.narrative.initiation;
  if (teacher.value.successor) {
    switch (admission) {
      case 'seeking': return [admissionReferral(props.game)];
      case 'recommended': return ['执事已在引荐纸上落印。请过目，这是两堂共守的护路旧约。'];
      case 'pledged': return ['丹堂习药理，剑院传剑术。您今日在哪一堂记名，两处的功法都能学。'];
      default: return ['药坪的旧簿都收在这里。您今日是来青岳宗入门的么？'];
    }
  }
  switch (admission) {
    case 'none': return [
       "救人的事，药工同我说了。" + ({
        medicine:"他说闻到一股清甜，才敢睁眼。你袖口还有那股药香呢。",
        guide:"陆迟把归绳拿来了。瞧，这绳结上还沾着山祠的灰。",
        ward:"来，让我瞧瞧肩膀。那一扇石门可不轻。",
        none:"你坐下，我也想听你讲讲。",
      })[props.game.adventure.method],
      '药工托我把这张旧航图交给你。陆迟来问过，图背后这半枚印，他也认得。看见这道险弯了么？再往里就是青嶂关的风壁。炼气时可别往里闯，等筑了基，再御剑过去。',
    ];
    case 'recommended': return ['执事把门册拿来了。你先听听，入门以后要担哪些差事。'];
    case 'pledged': return ['丹堂习药理，剑院研剑术。拜在哪一堂，两处的功法都能学。你想好了么？'];
    case 'deferred':
      if (hasCultivationKit(props.game)) return ['药队的契纸还收着吧？今日来，是想再议拜师的事？'];
      if (practice === 'passed') return ['药队的契纸就在篓边。接哪一趟差，往后由你自己定。'];
      break;
    case 'seeking':
      if (practice === 'passed' || hasCultivationKit(props.game)) return [admissionReferral(props.game)];
      break;
  }
  return [practice === 'retry' ? '且慢。篓底往哪边歪了？再瞧瞧横木上的印子。' : '我在这头接着。你同季衡试试，怎样把空篓稳稳送过来？'];
});
</script>
<template>
  <NarrativeStage stage-key="admission" title="听松山下 · 药坪求学" image="/art/initiation/tingsong-admission-court.webp" eyebrow="我的入道之路" goal="在药坪求学。你可拜入青岳宗，也可与药队立约。" :hotspots="[
    {id:'teacher',label:teacher.speaker+' · 药坪求学',speaker:teacher.speaker,kind:'person',speechTurns:teacherLines,x:24,y:82},
    {id:'swordsman',label:swordsman.speaker+' · 护路绳阵',kind:'person',speaker:swordsman.speaker,speech:hasCultivationKit(game) ? '绳阵还在老地方。青岳宗的护路簿上，至今还画着当年的绳结。' : trial.practice === 'passed' ? '这回送得稳。押车过石梁，也给后队留一圈松绳。' : '站横木这边。篓一离地，先别使劲，听听哪根绳在响。',x:37,y:54}
  ]" before-choice :active="active" @select="active=$event" @close="active=''">
    <template #world>
      <RopeTrial v-if="['seeking','deferred'].includes(trial.admission) && !hasCultivationKit(game)" :practice="trial.practice" :busy="busy" @act="emit('act',$event)" />
      <CharacterSprite class="seeker" :character="heroArt(game)" :facing="1" :label="game.name" />
    </template>
    <template #prop-teacher><img class="teacher prop-art" :src="teacher.actor" :alt="teacher.speaker" /></template>
    <template #prop-swordsman><img class="prop-art" :src="swordsman.actor" :alt="swordsman.speaker" /></template>
    <AdmissionChoices :game="game" :busy="busy" @act="emit('act',$event)" />
    <template #notes><p>棚下叠着几只药篓，篓底还烙着家乡的字号。旁边一张护路簿上，丹堂签了收药的日子，剑院签了押车人的名字。</p></template>
  </NarrativeStage>
</template>
<style scoped>
.seeker{position:absolute;left:2%;bottom:16%;height:38%;width:17%;object-fit:contain;object-position:center bottom;pointer-events:none;filter:drop-shadow(0 5px 3px #251d1a66)}
[data-stage="admission"] :deep(.narrative-hotspot.person-point) {
  height:34%; width:auto; max-width:17%; transform:translate(-50%,-100%); opacity:1;
}
[data-stage="admission"] :deep(.narrative-hotspot[data-hotspot="swordsman"]) { height:36%; }
.prop-art {height:100%; min-height:0; max-width:100%; object-fit:contain; object-position:center bottom; filter:drop-shadow(0 5px 3px #251d1a66)}
.teacher {transform:scaleX(-1)}
@media(max-width:900px){
  .seeker{bottom:45%;height:28%}
  [data-stage="admission"] :deep(.narrative-hotspot.person-point) { top:55% !important; height:28%; }
}
</style>
