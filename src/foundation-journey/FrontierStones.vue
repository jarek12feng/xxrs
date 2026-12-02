<script setup lang="ts">
import type { FoundationGrowth } from "./growth-state";
defineProps<{ route: FoundationGrowth["routes"]["frontier"]; floatingLeaf?: boolean }>();
</script>

<template>
  <div class="frontier-stones" :class="[route.choice, { 'float-leaf': floatingLeaf }]" aria-hidden="true">
    <template v-if="route.choice === 'careful'"><i class="pin"></i><i class="pin second"></i><b class="line"></b></template>
    <i v-else-if="route.choice === 'swift'" class="cut"></i>
    <template v-else><i class="leaf"></i><i class="leaf second"></i></template>
    <span v-if="route.revisited" class="paper"></span>
  </div>
</template>

<style scoped>
.frontier-stones { position:absolute; left:36%; bottom:15%; width:16%; height:9%; pointer-events:none; }
.frontier-stones i,.frontier-stones b,.frontier-stones span { position:absolute; display:block; }
.leaf { left:42%; bottom:55%; width:12%; height:12%; border-radius:0 80%; background:linear-gradient(17deg,#554528,#bea263 49%,#5f461c 52%,#92743b); transform:rotate(-29deg); filter:drop-shadow(1px 5px 2px #1c261c88); }
.leaf.second { left:59%; bottom:33%; width:9%; transform:rotate(28deg); }
.float-leaf .leaf:first-child { transform: translate(-120%, -98%) rotate(23deg); }
@media (prefers-reduced-motion: no-preference) {
  .float-leaf .leaf:first-child { animation: leaf-in-backflow .8s ease-out both; }
}
@keyframes leaf-in-backflow {
  0% { transform: translate(138%, 95%) rotate(28deg); }
  50% { transform: translate(8%, -82%) rotate(-16deg); }
}
.pin { left:17%; bottom:16%; width:4%; height:42%; border-radius:2px; background:linear-gradient(95deg,#433e2d,#aa9264 48%,#5a503a); transform:rotate(8deg); }
.pin.second { left:78%; bottom:31%; }
.line { left:18%; bottom:38%; width:62%; height:22%; border-radius:0 0 48% 30%; border-bottom:2px solid #8e7751; transform:rotate(-6deg); filter:drop-shadow(0 2px 1px #232719); }
.cut { inset:42% 10% 18%; clip-path:polygon(0 85%,25% 30%,46% 40%,64% 6%,86% 22%,100% 0,84% 39%,65% 23%,48% 64%,26% 50%); background:#322e26; }
.paper { left:53%; bottom:4%; width:19%; height:26%; background:repeating-linear-gradient(90deg,transparent 0 15%,#695a3e 16% 19%) center / 75% 65% no-repeat #b8a27b; transform:skew(-28deg) rotate(5deg); }
</style>
