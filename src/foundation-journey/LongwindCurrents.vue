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
  position:absolute;
  top:43%;
  left:62%;
  width:clamp(54px, 8vw, 135px);
  aspect-ratio:1;
  translate:-50% -50%;
  border:1px solid currentColor;
  border-inline-color:transparent;
  border-radius:50%;
  color:#aeeddf;
  background:radial-gradient(ellipse, #fff9ce 1%,currentColor 4%,#083b3fc9 12%,#2251526b 42%,transparent 70%);
  box-shadow:inset 0 0 22px #bbfff549;
  filter:drop-shadow(0 2px 4px #062c2a);
}
[data-current="hidden"] .stream { opacity:0; transition:none; }
[data-current="hidden"] .eye { filter:blur(5px); opacity:.7; }
.eye::before,.eye::after {
  content:"";
  position:absolute;
  inset:12%;
  border-radius:50%;
  border:2px solid currentColor;
  border-block-color:transparent;
  rotate:30deg;
}
.eye::after { inset:25%; rotate:-25deg; }
[data-current="discern"] .eye { color:#a4daff; }
[data-current="discern"] .eye::after { border-radius:15%; rotate:45deg; }
[data-current="strike"] .eye { color:#ffda85; }
[data-current="strike"] .eye::before { border-style:double; border-width:4px; }
@media(prefers-reduced-motion:no-preference) {
  .eye::before { animation:channel-flow 9s linear infinite; }
  [data-current="strike"] .eye::after { animation:open-core 1.2s ease-in-out infinite alternate; }
  @keyframes channel-flow { to { rotate:390deg; } }
  @keyframes open-core { to { scale:1.45; opacity:.6; } }
}
.stream { position:absolute; width:80%; height:36%; left:5%; top:22%; border-top:2px solid #d2e1ccbc; border-radius:50%; box-shadow:inset 0 4px 6px -7px #edf9dc; filter:drop-shadow(0 1px 2px #152b24); transform:rotate(13deg); }
.stream:nth-child(2) { top:38%; left:14%; transform:rotate(17deg); }
.stream:nth-child(3) { top:54%; transform:rotate(19deg); }
.stream b { position:absolute; left:22%; top:-12%; height:5px; width:13px; border-radius:1px 90% 1px 90%; background:#bb9e58; transform:rotate(16deg); }
.stream:nth-child(2) b { left:58%; background:#acbc83; }
.stream:nth-child(3) b { left:74%; }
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
  @keyframes leaf-drift { to { transform:translate(18px,3px) rotate(48deg); } }
}
</style>
