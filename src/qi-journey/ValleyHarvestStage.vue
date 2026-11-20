<script setup lang="ts">
import SpringHerb from './SpringHerb.vue';
defineProps<{ route:'lure'|'steady'|'press'|'repel'; phase:number; playing:boolean }>();
</script>
<template>
  <div class="harvest-stage" :class="{wide:playing}" :data-route="route" :data-phase="phase" aria-label="俯身取草的泉岸">
    <div class="bank">
      <img class="spring-python" src="/art/scene2d/spring-python-v1.png" alt="泉中青蟒">
      <SpringHerb class="crevice" exposed :lifted="phase===2"/>
      <img class="gatherer" src="/art/scene2d/valley-herb-reach.webp" alt="主角俯身托住药草根茎">
    </div>
  </div>
</template>
<style scoped>
.harvest-stage { position:relative; width:100%; aspect-ratio:2.8; overflow:hidden; background:#19342d; }
.bank {position:absolute; inset:0; background:linear-gradient(#142b291c,#172b2530),url(/art/qi-progression/medicine-valley-spring.webp) center/cover;}
.harvest-stage:not(.wide) .bank {inset:-32% 0;}
.wide {position:absolute;inset:0;aspect-ratio:auto;}
.crevice {position:absolute; width:11%; left:38.5%; bottom:46%;}
.gatherer {position:absolute;right:54.8%;bottom:47.3%;width:25%;transform-origin:18% 96%;filter:brightness(.91) drop-shadow(1px 3px 2px #15231c66);transition:transform .65s;}
[data-phase="0"] .gatherer {transform:translate(-3%,0) rotate(-4deg);}
[data-phase="2"] .gatherer {transform:rotate(-6deg);}
.spring-python {position:absolute;width:16%;right:21%;bottom:45%;mask-image:linear-gradient(black 62%,#0005 95%);}
[data-route="press"] .spring-python {transform:translateX(12%) rotate(5deg);transform-origin:60% 90%;}
[data-route="lure"] .spring-python {width:13%;right:12%;bottom:44%;transform:scaleX(-1);}
[data-route="repel"] .spring-python {width:13%;right:17%;bottom:47%;transform:scaleX(-1);opacity:0;}
[data-route="repel"][data-phase="0"].wide .spring-python {animation:dive .85s both;}
@keyframes dive {from{opacity:1;translate:-15% -5%;}to{opacity:0;translate:16% 12%;}}
@media(prefers-reduced-motion:reduce){.gatherer{transition:none}.spring-python{animation:none!important}}
</style>
