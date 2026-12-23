<script setup lang="ts">
import { computed } from "vue";
import FordAnchor from "./FordAnchor.vue";
import { ridgeSkiffRecord, ridgeSkiffTell } from "./gate";
import type { NascentJourney } from "./state";

const props=defineProps<{j:NascentJourney}>();
const phase=computed(()=>props.j.gate.ridgeSkiff);
const atGate=computed(()=>props.j.location==="gate");
const intact=computed(()=>phase.value==="drifting" || phase.value==="moored" || phase.value==="hull");
</script>
<template>
  <div v-if="phase && (atGate || j.location==='trialBank')" class="second-skiff" :class="[phase,{witness:!atGate}]"
    role="img" :aria-label="phase==='drifting' ? ridgeSkiffTell(j) : ridgeSkiffRecord(j)">
    <FordAnchor v-if="atGate && phase==='drifting'" class="hand-anchor" :cut="j.voyage.ridgeAnchor==='set'" :label="j.voyage.ridgeAnchor==='set'?'岸上只剩割开的双股索':'豁齿铁锚悬在双股索的末端'"/>
    <img v-if="!atGate" class="shore-letter" src="/art/items/family-letter.webp" alt="">
    <FordAnchor v-if="!atGate && j.voyage.ridgeAnchor==='set'" cut class="shore-rope" label="石喉挂着布锚时割开的索尾"/>
    <template v-if="atGate">
      <div v-if="intact" class="narrow-hull">
        <img v-if="j.growth.cultivation<1800" class="apprentice" src="/art/nascent-journey/stay-apprentice-wait.webp" alt="">
        <img class="hull" src="/art/nascent-journey/empty-skiff.webp" alt="">
        <i v-if="phase!=='hull'" class="copper-dial"/>
      </div>
      <template v-else>
        <i v-if="phase==='dial'" class="copper-dial ashore"/><b class="wreck-plank"/><img v-if="atGate && j.growth.cultivation<1800" class="bank-worker" src="/art/nascent-journey/stay-apprentice-wait.webp" alt="">
      </template>
      <i v-if="phase==='drifting'" class="eddy-foam"/><i v-if="phase==='drifting'" class="caught-leaf"/>
      <i v-if="phase==='moored'" class="anchor-hawser"/>
    </template>
  </div>
</template>
<style scoped>
.second-skiff {position:absolute;inset:0;pointer-events:none}
.shore-letter{position:absolute;left:71%;bottom:26%;width:4%;transform:rotate(-12deg)}
.shore-rope{left:64%;bottom:24%;width:6%}
.hand-anchor{left:47%;top:75%;width:5%}
.narrow-hull{position:absolute;left:62%;top:55%;width:11%;height:9%;transform-origin:55% 66%}
.narrow-hull .hull{position:absolute;left:0;bottom:0;width:100%;height:65%;object-fit:fill;filter:drop-shadow(0 2px 1px #24403f)}
.apprentice{position:absolute;left:35%;bottom:23%;height:110%;max-width:40%;object-fit:contain}
.copper-dial{position:absolute;left:61%;bottom:21%;width:13%;height:17%;border:1px solid #e6be74;border-radius:50%;background:repeating-conic-gradient(#a7804c 0deg 38deg,#534425 39deg 44deg);box-shadow:0 1px 1px #453c26}
.ashore{left:36%;top:62%;width:1.6%;height:1.7%}
.hull.second-skiff .narrow-hull,.moored .narrow-hull{left:35%;top:57%;width:10%;transform:rotate(-5deg)}
.anchor-hawser{position:absolute;left:31.5%;top:64%;width:7%;height:.35%;background:repeating-linear-gradient(65deg,#594a37 0 4px,#ac936a 5px 7px);transform:rotate(-9deg)}
.eddy-foam,.caught-leaf{position:absolute;left:72%;top:64%;width:4%;height:1.4%;border-top:2px solid #e9eee2;border-radius:50%;transform:rotate(-18deg)}
.caught-leaf{left:61.8%;top:65.4%;width:1.3%;height:.7%;background:#a44b2e;border:0;transform:rotate(20deg);box-shadow:0 0 2px #edd29b}
.bank-worker{position:absolute;left:33%;bottom:37%;height:10%;width:5%;object-fit:contain}
.wreck-plank{position:absolute;left:74%;top:61%;width:3.1%;height:1%;background:linear-gradient(#a48e68,#493a2d);transform:rotate(18deg);clip-path:polygon(0 0,100% 23%,87% 59%,100% 100%,0 100%)}
@media(prefers-reduced-motion:no-preference){.drifting .narrow-hull{animation:skiff-sideslip 2.8s infinite alternate ease-in-out}@keyframes skiff-sideslip{to{transform:translate(9%,0) rotate(9deg)}}}
</style>
