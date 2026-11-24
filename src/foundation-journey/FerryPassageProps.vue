<script setup lang="ts">
import type { State } from "../world";
defineProps<{ outcome: State["foundationJourney"]["ferryOutcome"] }>();
</script>
<template>
  <div v-if="outcome === 'escort'" class="crossing-porter" role="img" aria-label="上船的渡客俯身接过药筐">
    <i></i><b></b>
  </div>
  <div v-else-if="outcome === 'break'" class="broken-circuit" role="img" aria-label="石桩下的铜线已断，渡板上摊着晾过的维护副联">
    <i></i><b></b><span class="copy"></span>
  </div>
  <div v-else-if="outcome === 'open'" class="public-copy" role="img" aria-label="通行渡牌挂着两堂签收的公示副本">
    <span class="copy"></span><span class="copy"></span>
  </div>
</template>
<style scoped>
.crossing-porter,.broken-circuit,.public-copy { position:absolute; pointer-events:none; }
.crossing-porter { left:6.5%; bottom:33%; height:13%; aspect-ratio:1; filter:drop-shadow(0 2px 1px #312d2866) brightness(.86); }
.crossing-porter i { position:absolute; inset:0; background:url("/art/escort/snow-porter.webp") left center / 200% 100% no-repeat; }
.crossing-porter b { position:absolute; right:-5%; bottom:2%; width:35%; height:24%; border-radius:18% 15% 40% 38%; background:repeating-linear-gradient(7deg,transparent 0 2px,#503f2677 2px 3px),repeating-linear-gradient(84deg,#715a39 0 2px,#958255 2px 4px); border-block:2px solid #625038; }
.broken-circuit { left:9%; bottom:26%; width:20%; height:7%; }
.broken-circuit i,.broken-circuit b { position:absolute; height:52%; width:36%; border-bottom:2px solid #916745; border-radius:0 0 50% 36%; filter:drop-shadow(0 1px 1px #342716); }
.broken-circuit i { left:0; bottom:12%; transform:rotate(17deg); }
.broken-circuit b { left:42%; bottom:20%; transform:rotate(-14deg); }
.copy { display:block; position:absolute; border:1px solid #9c8662; background:repeating-linear-gradient(90deg,transparent 0 12%,#765f4588 13% 15%,transparent 16% 22%) center / 75% 68% no-repeat,linear-gradient(130deg,#c4ab83,#c7b58b 66%,#aa9473); }
.broken-circuit .copy { width:39%; height:45%; left:23%; top:0; transform:rotate(4deg) skewX(-26deg); }
.public-copy { left:79%; bottom:24%; width:6%; height:14%; background:linear-gradient(90deg,#453d2b,#776443 13%,#54432f 83%,#302d22); border-block:3px solid #433a2b; filter:drop-shadow(1px 2px 1px #241b1466); }
.public-copy::after { content:""; position:absolute; left:44%; width:12%; height:22%; bottom:-23%; background:#59482f; }
.public-copy .copy { top:12%; left:7%; width:38%; height:70%; }
.public-copy .copy+.copy { left:54%; transform:rotate(4deg); }
</style>
