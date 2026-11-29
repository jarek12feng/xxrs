<script setup lang="ts">
import { computed, watch } from 'vue';
import { useActorPlayback } from '../presentation/actor-action/use-actor-playback';
import { baitHerbs, springBeat, springHarvestRoute } from './valley-trial';
import { springBaitBeats, type SpringBaitPhase } from './scene-performance';
import SpringHerb from './SpringHerb.vue';
import type { State } from '../world';
const props = withDefaults(defineProps<{game: State; disabled?: boolean; closingBait?: boolean}>(), {closingBait: undefined});
const emit = defineEmits<{ harvest: []; skip: [] }>();
const valley = computed(() => props.game.qiJourney.valleyTrial!);
const playback = useActorPlayback<SpringBaitPhase>();
// A settled field action leaves no combat stance. Observing raises observed, and harvesting ends the duel.
const scattered = computed(() => {
  if (props.closingBait !== undefined) return !props.closingBait;
  const d = props.game.qiJourney.duel;
  return !!d && d.turn > 0 && d.effect === 'none' && valley.value.observed === 0 && !valley.value.lured;
});
// Compare accepted exchanges. Observing the current and casting both use the fieldwork pose.
watch(() => props.game, (after, before) => {
  const last = before.qiJourney.duel, next = after.qiJourney.duel;
  if (last?.turn === next?.turn) return;
  playback.stop();
  if (!last || !next || next.turn !== last.turn + 1 || next.effect !== 'none' ||
      before.herbs - after.herbs !== baitHerbs || !after.qiJourney.valleyTrial) return;
  playback.play(springBaitBeats(!scattered.value));
});
watch(() => props.closingBait, drifts => {
  if (drifts !== undefined) playback.play(springBaitBeats(drifts));
});
const phase = computed(() => playback.frame.value ?? (valley.value.lured ? 'downstream' : scattered.value ? 'bank' : 'watch'));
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
    <div v-if="valley.lured || scattered || closingBait !== undefined" class="water-bait" role="img"
      :aria-label="scattered ? '碎草随回水卷向岸边' : '碎草随外湾水流漂向下游'">
      <i></i><i></i><i></i><span>{{ phase === 'bank' || phase === 'snap' ? '靴边的碎草' : '药引' }}</span></div>
    <button v-if="closingBait !== undefined && playback.frame.value" class="bait-skip" @click="emit('skip')">跳过投药演出</button>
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
.bait-skip {position:absolute;left:50%;top:19%;transform:translateX(-50%);z-index:4;pointer-events:auto;cursor:pointer;padding:7px 12px;color:#e8ddc1;border:1px solid #b39b69;background:#112821d9}
.spring-roots:has(.pick-herb:is(:hover,:focus-visible)) span {background:#385d42;color:#fff5cf}
.spring-roots span { display:inline-block; padding:3px 8px; background:#16342be6; }
.water-bait { position:absolute; left:86.8%; bottom:calc(var(--spring-bank-bottom, 36%) + 3%); width:clamp(34px,3.2vw,52px); transition:left .8s ease-in-out, bottom .8s ease-in-out; }
.water-bait { height:clamp(15px,1.4vw,22px); z-index:3; pointer-events:none; }
.water-bait i {position:absolute;left:35%;top:30%;width:36%;height:34%;background:linear-gradient(10deg,#45572a,#c3b46c 65%,#e8d09a);border-radius:85% 5% 82% 12%;rotate:13deg;box-shadow:0 2px 1px #163526a1;}
.water-bait i:nth-child(2) {left:12%;top:56%;rotate:-35deg;scale:.78;}
.water-bait i:nth-child(3) {left:62%;top:63%;rotate:48deg;scale:.63;}
.water-bait span {position:absolute;left:50%;bottom:93%;translate:-50% 0;font-size:12px;white-space:nowrap;color:#fff1c7;background:#152b24df;padding:1px 5px;text-shadow:0 1px 3px #0b221f,0 1px 4px #0b221f;}
.water-bait::before {content:"";position:absolute;inset:48% -45% 14%;border-bottom:2px solid #c2dedbb0;border-radius:50%;box-shadow:0 3px 2px #173d3a75;}
[data-lure="cast"] .water-bait {left:40%; bottom:calc(var(--spring-bank-bottom, 36%) + 16%);}
[data-lure="drift"] .water-bait {left:73%; bottom:calc(var(--spring-bank-bottom, 36%) + 4%);}
[data-lure="eddy"] .water-bait {left:53%;bottom:calc(var(--spring-bank-bottom,36%) + 2%);transition-duration:.45s;}
[data-lure="snap"] .water-bait, [data-lure="bank"] .water-bait {left:37%;bottom:calc(var(--spring-bank-bottom,36%) + 1%);transition-duration:.4s;}
[data-lure="snap"] .water-bait span, [data-lure="bank"] .water-bait span {left:auto;right:115%;bottom:20%;translate:0 0;}
[data-lure="snap"] .water-bait::before {animation:bank-splash .6s ease-out both;}
@keyframes bank-splash {from {scale:.5;opacity:.95;} to {scale:1.8;opacity:.2;}}
[data-lure="snap"] .water-bait i:nth-child(2), [data-lure="bank"] .water-bait i:nth-child(2) {translate:-65% 100%;}
[data-lure="snap"] .water-bait i:nth-child(3), [data-lure="bank"] .water-bait i:nth-child(3) {translate:90% -80%;}
@media(prefers-reduced-motion:reduce){.water-bait{transition:none}}
</style>
