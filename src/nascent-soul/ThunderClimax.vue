<script setup lang="ts">
import EnvironmentFilm from '../presentation/EnvironmentFilm.vue';
import CombatGrowth from '../feedback/CombatGrowth.vue';
import { breakthroughSample, strikeSample } from '../feedback/combat-growth';
import { useCinema } from '../presentation/cinema';
import { useRealmResultMusic } from '../presentation/reveal-music';
import { useBattleTempo } from '../scene2d/combat/battle-tempo';
import { computed, ref, watch, onBeforeUnmount } from 'vue';
import type { State } from '../core';
import { characterArt, heroArt } from '../presentation/art';
import { useActorPlayback } from '../presentation/actor-action/use-actor-playback';
import { thunderMoment, thunderSequence, thunderGrowth, thunderBeatSound, type ThunderBeat } from './thunder-performance';
const props = defineProps<{game: State; inspecting?: boolean; experimentalFilm?:boolean}>();
const emit = defineEmits<{performing:[value:boolean];sound:[cue:import('../sound-cues').SoundCue];stopSound:[cue:import('../sound-cues').SoundCue]}>();
const growth=ref<ReturnType<typeof thunderGrowth>>([]);
const sample=ref<ReturnType<typeof breakthroughSample>>();
const growthProgress=ref(0);
const showCinema = useCinema();
const tempo = useBattleTempo();
const settled=ref(false);
const activeCues=new Set<import('../sound-cues').SoundCue>();
function stopSounds(){ for(const cue of activeCues)emit('stopSound',cue); activeCues.clear(); }
onBeforeUnmount(stopSounds);
function playSound(cue:import('../sound-cues').SoundCue){activeCues.add(cue);emit('sound',cue);}
const playback = useActorPlayback<(ThunderBeat & {progress?:number}) | null>({onEnd:reason=>{settled.value=true;emit('performing',false); if(reason!=='completed')stopSounds(); growthProgress.value=1;}});
const enteringRealm = ref(props.game.realm);
const beat = computed(()=>playback.frame.value);
const showGrowth = computed(() => !beat.value && settled.value && growth.value.length > 0 &&
  !props.inspecting && !props.game.nascentSoul.emerged);
useRealmResultMusic(() => showGrowth.value);
function frames(sequence:ThunderBeat[]){ return sequence.flatMap(value=>value.stage==='rise' ? Array.from({length:44},(_,i)=>({value:{...value,progress:i/43},durationMs:value.durationMs/44})) : [{value,durationMs:value.durationMs}]); }
watch(beat,(value,old)=>{
 if(!value)return;
 if(value.stage!==old?.stage){ const cue=thunderBeatSound(value.stage);if(cue)playSound(cue); }
 if(value.stage==='rise'){
   growthProgress.value=Math.min(1,(value.progress ?? 0)*2);
   if(growthProgress.value===1 && (old?.progress ?? 0)<.5)playSound('minor-settle');
 }
},{flush:'sync'});
let recovery:ThunderBeat[]=[];
function resumeFilm(failed=false){
 playback.play(frames(failed?recovery:recovery.slice(-1).map(value=>({...value,durationMs:4400}))));
 if(!failed && playback.frame.value)playSound('nascent-breakthrough');
 if(playback.frame.value)emit('performing',true);
}
const hero = computed(()=>characterArt(heroArt(props.game.social.gender, beat.value?.stage === 'rise' ? props.game.realm : enteringRealm.value), beat.value?.stage === 'rise' ? 'idle' : 'guard'));
watch(()=>({ ...thunderMoment(props.game), strike: strikeSample(props.game) }), (after,before,onCleanup)=>{
  let sequence = thunderSequence(before,after);
  recovery=sequence;
  if(sequence.length) {
    growth.value=thunderGrowth(before,after);
    sample.value=growth.value.length ? breakthroughSample(before.strike,after.strike) : undefined;
  }
  growthProgress.value=0;
  if(props.experimentalFilm && sequence[0]?.stage==='silence')sequence=[{stage:'film',title:'劫云散尽',text:'天地归于寂静，天光渐渐照入渡劫台。',durationMs:10500},sequence[sequence.length-1]!];
  if (!sequence.length) { playback.stop(); return; }
  // Only the short inter-wave cue follows battle speed. The breakthrough keeps its own reveal.
  const betweenWaves = before.kind === "tribulation" && after.kind === "tribulation";
  const rate = tempo?.rate.value ?? 1;
  if (betweenWaves && !rate) { playback.stop(); return; }
  if (betweenWaves && rate !== 1) sequence = sequence.map(beat => ({ ...beat, durationMs: beat.durationMs / rate }));
  enteringRealm.value = before.realm;
  // Let the saved last exchange finish before changing the sky or realm portrait.
  const exchangeMs = rate ? 1300 / rate : 0;
  const delay = exchangeMs && before.kind === 'tribulation' && after.serial !== before.serial ? [{value:null,durationMs:exchangeMs}] : [];
  if (showCinema && sequence[0]?.stage === 'silence' && growth.value.length &&
      !playback.reduced.value && !playback.hidden.value) {
    playback.stop();
    settled.value = false;
    emit('performing', true);
    const last = props.game.nascentSoul.thunder.last;
    if (last) playSound(last.move);
    const reveal = () => {
      settled.value = true;
      emit('performing', false);
    };
    const timer = setTimeout(() => {
      const years = (after.limit - before.limit) / 12;
      if (!showCinema({kind: 'nascent', years}, reveal)) reveal();
    }, exchangeMs);
    onCleanup(() => { clearTimeout(timer); emit('performing', false); });
    return;
  }
  playback.play([...delay,...frames(sequence)]);
  settled.value=playback.reduced.value || playback.hidden.value;
  const last = props.game.nascentSoul.thunder.last;
  if(delay.length && growth.value.length && last && !playback.reduced.value && !playback.hidden.value)playSound(last.move);
  if(playback.reduced.value && !playback.hidden.value && growth.value.length)playSound('minor-settle');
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
    <div v-if="beat.stage==='rise' && growth.length" class="growth-reward" aria-label="元婴突破属性变化">
      <div v-for="row in growth" :key="row.label"><small>{{row.label}}</small><span>{{row.before}} → <strong>{{Math.round(row.before+(row.after-row.before)*(1-(1-growthProgress)**3))}}</strong></span><b v-if="growthProgress===1">+{{row.after-row.before}}</b></div>
    </div>
    <button class="climax-skip" @click="playback.stop()">略过演出</button>
  </div>
  <aside v-else-if="showGrowth" class="growth-summary" aria-label="元婴突破所得">
    <strong>元婴初成 · 本次精进</strong>
    <CombatGrowth v-if="sample" :sample="sample" />
    <p v-for="row in growth" :key="row.label">{{row.label}}：{{row.before}} → {{row.after}}（+{{row.after-row.before}}）</p>
    <small>战力为下场交锋初始值；寿元增加的是上限。</small><button @click="growth=[]">收起</button>
  </aside>
</template>
<style scoped>
[data-stage="rise"] .climax-caption{bottom:210px}
.growth-reward{position:absolute;left:8%;right:8%;bottom:88px;display:flex;justify-content:center;gap:20px;background:#10202bea;padding:12px;border:1px solid #b9a77c}.growth-reward div{display:grid;gap:4px}.growth-reward small{color:#c7b887}.growth-reward strong,.growth-reward b{color:#ffe3a0}.growth-reward b{font-size:14px}.growth-summary{position:absolute;right:3%;bottom:88px;z-index:9;padding:16px;background:#10202bf5;color:#f8edcd;border:1px solid #b9a77c;max-width:90%;pointer-events:auto}.growth-summary p{margin:5px 0;font-size:14px}.growth-summary small{display:block}.growth-summary button{margin-top:8px;padding:8px 18px;background:#183b38;color:#fff0ce;border:1px solid #b9a77c;cursor:pointer}.thunder-climax{position:absolute;inset:0;z-index:8;overflow:hidden;pointer-events:auto;background:#111d2b url('/art/nascent-tribulation/tribulation-platform-v1.webp') center/cover;color:#f8edcd;--sky-light:#a6ecff}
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

<style scoped>
@media (max-width: 760px) { .growth-reward { left:4%;right:4%;gap:10px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr)); } [data-stage="rise"] .climax-caption {bottom:270px} }
</style>
