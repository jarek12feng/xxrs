<script setup lang="ts">
import type { Move } from "../expedition/content";
defineProps<{ current: Move | "hidden" }>();
const descriptions = {
  hidden: "风眼隐入山雾，叶影散乱，看不清去向。",
  guard: "三股风一齐压向石阶，枯叶被贴在地面。",
  discern: "两道风从石阶两侧相交，一片叶子沿交线翻身。",
  strike: "三股风顺成一道，卷起的枯叶在风口停了一瞬。",
};
</script>

<template>
  <div class="longwind" :data-current="current" role="img" :aria-label="descriptions[current]">
    <span class="eye" aria-hidden="true"></span>
    <i v-for="n in 3" :key="n" class="stream"><b></b></i>
  </div>
</template>

<style scoped>
.longwind { position:absolute; left:40%; top:42%; width:45%; height:28%; pointer-events:none; }
.eye {
  position:absolute; top:43%; left:62%; translate:-50% -50%;
  height:88%; aspect-ratio:1;
  background:center / contain no-repeat url('/art/scene-signs/wind.webp');
  opacity:.75; filter:saturate(.28);
}
[data-current="hidden"] .stream { opacity:0; transition:none; }
[data-current="hidden"] .eye { filter:blur(7px); opacity:.25; }
[data-current="guard"] .eye { top:65%; scale:1.2 .67; }
[data-current="strike"] .eye { scale:.75 1; }
.stream { position:absolute; width:80%; height:36%; left:5%; top:22%; transform:rotate(13deg); }
.stream::before {
  content:""; position:absolute; inset:-24% 0 69%;
  background:radial-gradient(ellipse,#fff9de66,transparent 69%); }
.stream:nth-child(2) { top:38%; left:14%; transform:rotate(17deg); }
.stream:nth-child(3) { top:54%; transform:rotate(19deg); }
.stream b { position:absolute; left:22%; top:-12%; height:clamp(5px,.86vh,10px); aspect-ratio:2.6; box-shadow:0 1px 3px #201509b3; border-radius:1px 90% 1px 90%; background:linear-gradient(12deg,#85542a,#efc979); transform:rotate(16deg); }
.stream:nth-child(2) b { left:58%; background:linear-gradient(12deg,#856329,#e6db95); }
.stream:nth-child(3) b { left:74%; }
[data-current="guard"] .stream { top:63%; transform:rotate(8deg); }
[data-current="guard"] .stream:nth-child(2) { top:70%; }
[data-current="guard"] .stream:nth-child(3) { top:75%; }
[data-current="discern"] .stream:nth-child(2) { transform:rotate(-25deg); }
[data-current="discern"] .stream:nth-child(3) { top:32%; transform:rotate(-18deg); }
[data-current="strike"] .stream { top:44%; transform:rotate(-5deg); }
[data-current="strike"] .stream:nth-child(2) { top:46%; }
[data-current="strike"] .stream:nth-child(3) { top:48%; }
@media (prefers-reduced-motion:no-preference) {
  .stream { transition:transform .5s,top .5s; }
  .stream b { animation:leaf-drift 2.6s ease-in-out infinite alternate; }
  .stream:nth-child(2) b { animation-delay:-1.2s; }
  .stream:nth-child(3) b { animation-delay:-.6s; }
  [data-current="strike"] .stream b { animation:none; }
  @keyframes leaf-drift { to { transform:translate(18px,3px) rotate(48deg); } }
}
</style>
