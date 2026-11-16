<script setup lang="ts">
import EnvironmentFilm from '../presentation/EnvironmentFilm.vue';
import { computed, ref, watch } from 'vue';
import type { State } from '../core';
import { characterArt, heroArt } from '../presentation/art';
import { useActorPlayback } from '../presentation/actor-action/use-actor-playback';
import { thunderMoment, thunderSequence, type ThunderBeat } from './thunder-performance';
const props = defineProps<{game: State; experimentalFilm?:boolean}>();
const emit = defineEmits<{performing:[value:boolean]}>();
const playback = useActorPlayback<ThunderBeat | null>({onEnd:()=>emit('performing',false)});
const enteringRealm = ref(props.game.realm);
const beat = computed(()=>playback.frame.value);
let recovery:ThunderBeat[]=[];
function resumeFilm(failed=false){
 playback.play((failed?recovery:recovery.slice(-1)).map(value=>({value,durationMs:value.durationMs})));
 if(playback.frame.value)emit('performing',true);
}
const hero = computed(()=>characterArt(heroArt(props.game.social.gender, beat.value?.stage === 'rise' ? props.game.realm : enteringRealm.value), beat.value?.stage === 'rise' ? 'idle' : 'guard'));
watch(()=>thunderMoment(props.game), (after,before)=>{
  let sequence = thunderSequence(before,after);
  recovery=sequence;
  if(props.experimentalFilm && sequence[0]?.stage==='silence')sequence=[{stage:'film',title:'劫云散尽',text:'天地归于寂静，天光渐渐照入渡劫台。',durationMs:10500},sequence[sequence.length-1]!];
  if (!sequence.length) { playback.stop(); return; }
  enteringRealm.value = before.realm;
  // Let the saved last exchange finish before changing the sky or realm portrait.
  const delay = before.kind === 'tribulation' && after.serial !== before.serial ? [{value:null,durationMs:1300}] : [];
  playback.play([...delay,...sequence.map(value=>({value,durationMs:value.durationMs}))]);
  if (!playback.reduced.value && !playback.hidden.value) emit('performing',true);
});
</script>
<template>
  <div v-if="beat" class="thunder-climax" :data-stage="beat.stage" role="region" aria-label="天劫演出">
    <EnvironmentFilm v-if="beat.stage==='film'" src="/video/thunder-cloudbreak-v1.mp4" @finished="resumeFilm()" @fallback="resumeFilm(true)"/>
    <div class="sky"/><div class="cloud cloud-left"/><div class="cloud cloud-right"/>
    <div class="heaven-light"/><div class="stone-ring"/>
    <img v-if="beat.stage!=='film'" class="climax-hero" :src="hero" alt="渡劫台上的主角"/>
    <div class="climax-caption" aria-live="polite"><small>三重天劫</small><strong>{{beat.title}}</strong><p>{{beat.text}}</p></div>
    <button class="climax-skip" @click="playback.stop()">略过演出</button>
  </div>
</template>
<style scoped>
.thunder-climax{position:absolute;inset:0;z-index:8;overflow:hidden;pointer-events:auto;background:#111d2b url('/art/nascent-tribulation/tribulation-platform-v1.webp') center/cover;color:#f8edcd;--sky-light:#a6ecff}
.sky{position:absolute;inset:0;background:linear-gradient(#060b20dc,#10172950 65%,#061019b0)}
.cloud{position:absolute;top:-20%;width:90%;height:65%;border-radius:50%;background:radial-gradient(ellipse,#111623ed 30%,#162535a0 55%,transparent 70%);transition:transform 2.2s ease,opacity 2.2s}
.cloud-left{left:-25%;animation:cloud-in 2s ease both}.cloud-right{right:-25%;animation:cloud-in 2s ease both}
.heaven-light{position:absolute;left:30%;top:-15%;width:40%;height:110%;background:linear-gradient(transparent,var(--sky-light),transparent);clip-path:polygon(45% 0,55% 0,100% 100%,0 100%);opacity:.1;transition:opacity 2s}
.stone-ring{position:absolute;left:32%;bottom:20%;width:36%;height:9%;border:2px solid var(--sky-light);border-radius:50%;box-shadow:0 0 30px #a6ecff33}
.climax-hero{position:absolute;left:39%;bottom:23%;height:48%;width:22%;object-fit:contain;filter:drop-shadow(0 8px 14px #0009)}
.climax-caption{position:absolute;bottom:max(5%,80px);left:15%;right:15%;text-align:center;text-shadow:0 2px 8px #000;background:linear-gradient(90deg,transparent,#101c2be6,transparent);padding:16px}
.climax-caption strong{display:block;font-size:clamp(24px,3vw,38px);letter-spacing:.15em}.climax-caption small{letter-spacing:.4em;color:#c7b887}.climax-caption p{margin:10px 0 0;font-size:16px;line-height:1.6}
[data-stage="film"] .sky,[data-stage="film"] .cloud,[data-stage="film"] .heaven-light,[data-stage="film"] .stone-ring{display:none}
.climax-skip{position:absolute;right:4%;top:18%;background:#10202bea;color:#fff0ce;border:1px solid #b9a77c;padding:10px 18px}
[data-stage="mind"]{--sky-light:#c4a9ff}[data-stage="mind"] .heaven-light{clip-path:polygon(15% 0,20% 0,40% 100%,35% 100%,50% 0,55% 0,85% 100%,80% 100%);opacity:.3}
[data-stage="unity"]{--sky-light:#ffe3a0}[data-stage="unity"] .stone-ring{border-style:double;border-width:5px}[data-stage="unity"] .heaven-light{opacity:.25}
[data-stage="silence"] .heaven-light{opacity:0}[data-stage="silence"] .stone-ring{opacity:.3}
[data-stage="dawn"],[data-stage="rise"]{background-image:url('/art/nascent-tribulation/tribulation-cleared-v1.webp');--sky-light:#ffe9ae}
[data-stage="dawn"] .sky,[data-stage="rise"] .sky{opacity:.2}[data-stage="dawn"] .cloud-left,[data-stage="rise"] .cloud-left{transform:translateX(-65%);opacity:.2;animation:none}[data-stage="dawn"] .cloud-right,[data-stage="rise"] .cloud-right{transform:translateX(65%);opacity:.2;animation:none}[data-stage="dawn"] .heaven-light,[data-stage="rise"] .heaven-light{opacity:.3}
[data-stage="withdraw"] .climax-hero{animation:withdraw 2.2s ease both}[data-stage="withdraw"] .stone-ring{opacity:.25}
@keyframes cloud-in{from{opacity:.3;translate:0 -12%}to{opacity:1;translate:0 0}}@keyframes withdraw{to{transform:translateX(-50%);opacity:.3}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
@media(max-height:750px){.climax-caption{bottom:max(3%,80px);padding:8px}.climax-caption p{font-size:14px}.climax-hero{bottom:26%}}
</style>
