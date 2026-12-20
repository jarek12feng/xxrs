<script setup lang="ts">
import { ref } from "vue";

const emit = defineEmits<{ gaze: [direction: 1 | -1 | 0] }>();
const ready = ref(false);
</script>
<template>
  <div class="passing" :class="{ ready }">
    <div class="sword-run" aria-hidden="true">
      <i></i><img src="/art/wayfaring/foundation-flight.webp" alt="" @load="ready = true" @error="ready = true" />
    </div>
    <svg aria-hidden="true" viewBox="0 0 350 160" preserveAspectRatio="none" @animationstart.self="emit('gaze', -1)">
      <path d="M310 5 Q83 28 21 125 L-24 156" stroke="#bafaff" stroke-width="5"/>
      <path d="M310 6 Q120 22 18 98 L-22 113 M286 9 Q60 49 28 144" stroke="#f4ffff" stroke-width="2"/>
      <path d="M96 56 Q51 32 0 46 Q72 47 63 65 M51 86 Q29 58 0 68" stroke="#fbffff" stroke-width="3"/>
    </svg>
    <b v-for="n in 15" :key="n" :style="{left:(n%6)*1.8+'%', top:60+(n%4)*3+'%', '--dx':((n*7)%17-8)+'vw','--lift':-5-(n*3)%12+'vh','--delay':5.35+n*.028+'s'}" />
    <p role="status" @animationstart="emit('gaze', 1)" @animationend="emit('gaze', 0)">那人……踩着剑在飞！</p>
  </div>
</template>
<style scoped>
.passing { position:absolute; inset:0; z-index:2; overflow:hidden; pointer-events:none; container-type:size; }
.passing:not(.ready) > * { animation:none; opacity:0; }
.sword-run { position:absolute; width:min(24%,36vh); opacity:0; animation:fly 6.6s linear both }
.sword-run img { width:100%; display:block; transform:scaleX(-1); filter:drop-shadow(0 4px 5px #c1fffc); }
.sword-run i { position:absolute; bottom:16%; width:170%; left:6%; height:2%; border-radius:60%;
  background:linear-gradient(90deg,white 5%,#a8fcff,transparent); box-shadow:-2vw 0 1vw #95e5ffb5; }
.passing svg { position:absolute; width:29%; height:20%; top:49%; left:0; fill:none; stroke-linecap:round;
  stroke-dasharray:450; opacity:0; filter:drop-shadow(0 0 4px #c6fbff); animation:wake 3.4s 3.35s ease-out; }
.passing b { position:absolute; width:3px; height:7px; background:white; border-radius:50%; opacity:0;
  box-shadow:0 0 5px #97e9fc; animation:splash 1.2s var(--delay); }
.passing p { position:absolute; left:45%; bottom:calc(20% + min(19.1cqw,30.2cqh) + 12px); margin:0; white-space:nowrap;
  padding:8px 16px; color:#fff4cd; transform:translateX(-50%); border:1px solid #d7c69299; border-radius:6px;
  background:#10272cee; font-size:clamp(15px,1.15vw,20px); letter-spacing:.06em;
  text-shadow:0 1px 3px black; opacity:0; animation:line 6s 1.15s; }
.passing p::after { content:""; position:absolute; top:100%; left:50%; transform:translateX(-50%); border:7px solid transparent; border-top-color:#10272cee; }
@keyframes fly {
  0% { left:56%; top:15%; transform:rotate(-6deg) scale(.23); opacity:0 }
  13% { opacity:1 }
  32% { left:44%; top:17%; transform:rotate(-5deg) scale(.62) }
  55% { left:31%; top:20%; transform:rotate(-8deg) scale(.83) }
  75% { left:15%; top:24%; transform:rotate(-10deg) scale(1) }
  88% { left:0; top:29%; transform:rotate(-9deg) scale(1.1); opacity:1 }
  100% { left:-36%; top:38%; transform:rotate(-6deg) scale(1.25); opacity:0 }
}
@keyframes splash { 0% {opacity:0} 25% {opacity:.94} 50% {transform:translate(calc(var(--dx)*.55),var(--lift)) rotate(35deg)} 100% {transform:translate(var(--dx),2vh);opacity:0} }
@keyframes wake { 0%,44% {stroke-dashoffset:450;opacity:0} 68% {opacity:.9} to {stroke-dashoffset:0;opacity:0} }
@keyframes line { 0%,10%,88%,100% {opacity:0} 18%,75% { opacity:1 } }
@media(prefers-reduced-motion:reduce) {
  .passing :is(.sword-run,b,svg) { animation:none }
  .passing p { animation-delay:0s; animation-duration:4s }
}
</style>
