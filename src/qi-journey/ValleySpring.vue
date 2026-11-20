<script setup lang="ts">
import { computed, watch } from 'vue';
import { useActorPlayback } from '../presentation/actor-action/use-actor-playback';
import { springBeat, springHarvestRoute } from './valley-trial';
import SpringHerb from './SpringHerb.vue';
import type { State } from '../world';
const props = defineProps<{game: State; disabled?: boolean}>();
const emit = defineEmits<{ harvest: [] }>();
const valley = computed(() => props.game.qiJourney.valleyTrial!);
const playback = useActorPlayback<'cast' | 'drift' | 'swim'>();
watch(() => valley.value?.lured, (lured, previous) => {
  if (lured && previous === false) playback.play([
    {value:'cast', durationMs:420}, {value:'drift', durationMs:760}, {value:'swim', durationMs:850},
  ]);
  else playback.stop();
});
const phase = computed(() => playback.frame.value ?? (valley.value.lured ? 'downstream' : 'watch'));
const departed = computed(() => phase.value === 'swim' || phase.value === 'downstream');
const reachable = computed(() => ['steady','press'].includes(springHarvestRoute(props.game) ?? ''));
const current = computed(() => springBeat(props.game.qiJourney.duel?.turn ?? 0));
const label = computed(() => departed.value || reachable.value ? '可沿缝取草' : valley.value.observed === 2 ? '水脉已明' : '泉眼石缝');
</script>
<template>
  <div class="valley-spring" :data-lure="phase" :data-current="current.downstream ? 'out' : 'back'">
    <span v-if="!valley.lured" class="drifting-leaf" aria-hidden="true"></span>
    <div class="spring-roots"><SpringHerb :exposed="departed || reachable"/><span>{{label}}</span>
      <button v-if="departed || reachable" class="pick-herb" aria-label="采下泉眼中的药草" :disabled="disabled" @click="emit('harvest')"></button></div>
    <div v-if="valley.lured" class="water-bait" aria-label="随水漂向下游的药引"><img src="/art/items/herbs.webp" alt=""><span>药引</span></div>
  </div>
</template>
<style scoped>
.valley-spring { position: absolute; inset: 0; }
.drifting-leaf{position:absolute;left:55%;bottom:calc(var(--spring-bank-bottom,36%) + 1%);width:16px;height:7px;border-radius:95% 0 95% 0;background:#a3a369;border-right:2px solid #635d42;box-shadow:0 3px 1px #c5e1d57a;pointer-events:none}
[data-current="out"] .drifting-leaf{left:65%;rotate:-20deg;animation:float-out 3.2s ease-out infinite}
[data-current="back"] .drifting-leaf{animation:eddy 3.6s ease-in-out infinite}
@keyframes float-out{from{transform:translate(-24px,-5px)}to{transform:translate(26px,3px)}}
@keyframes eddy{0%,100%{transform:translate(0,0) rotate(0deg)}50%{transform:translate(-9px,4px) rotate(-65deg)}}
@media(prefers-reduced-motion:reduce){.drifting-leaf{animation:none!important}}
.spring-roots { position:absolute; left:44%; bottom:max(47%,var(--spring-bank-bottom,324px)); width:clamp(100px,8vw,130px); transform:translateX(-50%); text-align:center; font-size:12px; color:#f3e7cb; }
.pick-herb {position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;pointer-events:auto;cursor:pointer}
.spring-roots:has(.pick-herb:is(:hover,:focus-visible)) span {background:#385d42;color:#fff5cf}
.spring-roots span { display:inline-block; padding:3px 8px; background:#16342be6; }
.water-bait { position:absolute; left:86.8%; bottom:calc(var(--spring-bank-bottom, 36%) + 3%); width:clamp(34px,3.2vw,52px); transition:left .8s ease-in-out, bottom .8s ease-in-out; }
.water-bait img {width:100%; transform: rotate(68deg) scaleY(.68); filter:sepia(.3) brightness(.95);}
.water-bait span {position:absolute;left:50%;bottom:93%;translate:-50% 0;font-size:12px;white-space:nowrap;color:#fff1c7;text-shadow:0 1px 3px #0b221f,0 1px 4px #0b221f;}
.water-bait::before {content:"";position:absolute;inset:48% -45% 14%;border-bottom:2px solid #c2dedbb0;border-radius:50%;box-shadow:0 3px 2px #173d3a75;}
[data-lure="cast"] .water-bait {left:40%; bottom:calc(var(--spring-bank-bottom, 36%) + 16%);}
[data-lure="drift"] .water-bait {left:73%; bottom:calc(var(--spring-bank-bottom, 36%) + 4%);}
@media(prefers-reduced-motion:reduce){.water-bait{transition:none}}
</style>
