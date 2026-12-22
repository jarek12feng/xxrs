<script setup lang="ts">
import { computed } from "vue";
import RidgeSkiff from "./RidgeSkiff.vue";
import { gateScene } from "./gate";
import type { NascentJourney } from "./state";

const props = defineProps<{ j: NascentJourney; atQuay:boolean }>();
const g = computed(() => props.j.gate);
const scene = computed(() => gateScene(props.j));
const near = computed(() => props.j.location === "ferry");
const far = computed(() => props.j.location === "trialBank");
const nearOut = computed(() => g.value.opened && props.j.fullWorks.phase < 3 && scene.value.nearDark);
const farOut = computed(() => g.value.opened && props.j.fullWorks.phase < 3 && !scene.value.nearDark);
</script>

<template>
  <div v-if="j.location==='gate'" class="gate-field" :class="{ opened:g.opened, braked:g.response==='brake' && j.fullWorks.phase<3, secured:g.response==='bank', hauled:g.response==='boat' }" aria-label="旧界闸两岸与支流">
    <div class="gate-aperture" aria-hidden="true"></div>
    <i class="leaf leaf-west" aria-hidden="true"></i><i class="leaf leaf-east" aria-hidden="true"></i>
    <div class="foam" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="gate-lights gate-near" :class="{out:nearOut}" role="img" :aria-label="nearOut?'古渡三架岸灯已暗':'古渡三架岸灯亮着'">
      <i></i><i></i><i></i><span>古渡</span>
    </div>
    <div class="gate-lights gate-far" :class="{out:farOut}" role="img" :aria-label="farOut?'药乡堤灯暗下':scene.farName+'灯仍亮'">
      <i></i><i></i><i></i><span>{{scene.farName}}</span>
    </div>
    <div v-if="g.opened && j.fullWorks.phase < 3" class="tributary" role="img" aria-label="第三处支汊由根底冒起白砂，江面未涨"><i></i><i></i><i></i></div>
    <svg v-if="j.oldSites?.ward && (g.response==='none' || (j.oldSites.bank==='both' && j.fullWorks.phase<3))" class="bank-rope" :class="{taut:j.oldSites.bank==='both'}" viewBox="0 0 360 90" aria-label="岸工已在石阶上方架好副索">
      <path d="M4 12 Q160 70 355 13" stroke="#653e24" stroke-width="5" fill="none"/>
      <path d="M4 12 Q160 70 355 13" stroke="#ffe19e" stroke-dasharray="6 2" stroke-width="2" fill="none"/>
      <g v-for="(y,i) in [30,40,30]" :key="i" :transform="'translate('+(68+i*108)+' '+y+')'">
        <path d="M0 0v38" stroke="#705536" stroke-width="3"/>
        <ellipse cy="15" rx="9" ry="13" fill="#ffc557" stroke="#944e29" stroke-width="2"/>
        <ellipse cy="15" rx="4" ry="9" fill="#fff3a5"/>
      </g>
    </svg>
    <div v-if="j.oldSites?.bank && j.fullWorks.phase<3" class="landing-lantern" :class="{dark:j.oldSites.bank==='dark',east:!scene.nearDark}" role="img" :aria-label="j.oldSites.bank==='dark'?'折在滩里的灯架':'石阶上悬灯仍亮'"><i/></div>
    <i v-if="j.oldSites?.needle && j.fullWorks.phase<3" class="whole-needle" aria-label="保住的测针"/>
    <img class="gate-probe" src="/art/nascent-journey/empty-skiff.webp" alt="门下勘测小舟" v-if="j.fullWorks.phase < 3">
    <div v-if="g.response==='bank' && j.oldSites?.bank!=='dark' && j.fullWorks.phase < 3" class="shore-guard" :class="{east:!scene.nearDark}" aria-label="岸工与灯架笼在同一片小域" role="img"></div>
  </div>
  <div v-else-if="g.opened && (near || far)" class="gate-witness" :class="{near, far, quay:atQuay, orchard:j.voyage.bank==='orchard'}">
    <div class="local-lights gate-lights" :class="{out:near?nearOut:farOut}" role="img" :aria-label="j.fullWorks.phase===3 ? '两岸灯光已稳住' : near?scene.near:scene.far"><i></i><i></i><i></i></div>
    <div class="far-lights gate-lights" :class="{out:near?farOut:nearOut}" aria-hidden="true"><i></i><i></i><i></i></div>
    <i v-if="near && g.response==='boat' && !j.oldSites?.needle" class="broken-shaft" aria-label="尺钉旁的折针"></i>
    <i v-if="far && g.response==='bank'" class="lost-flag" aria-label="桩上只剩卷断的空旗绳"></i>
  </div>
  <div v-else-if="g.opened && j.fullWorks.phase < 3 && j.location===scene.site" class="source-surge" :class="{pear:j.location==='orchard'}" :aria-label="scene.vein" role="img">
    <i></i><i></i><i></i><b></b>
  </div>
  <RidgeSkiff :j="j"/>
</template>
<style scoped src="./gate-field.css"></style>

<style scoped>
.bank-rope{position:absolute;bottom:18%;left:7%;width:38%;filter:drop-shadow(0 1px 6px #e7ab59);pointer-events:none}

@media(prefers-reduced-motion:no-preference){
.bank-rope.taut{animation:haul 1.45s ease-out}
.bank-rope.taut g{transform-box:fill-box;transform-origin:50% 0;animation:rock 1.8s ease-out}
.bank-rope.taut g:nth-of-type(2){animation-delay:.09s}
.bank-rope.taut g:nth-of-type(3){animation-delay:.18s}
@keyframes haul{0%{translate:0 18%}30%{translate:0 -24%}60%{translate:0 6%}100%{translate:0}}
@keyframes rock{0%{rotate:0deg}22%{rotate:24deg}52%{rotate:-12deg}78%{rotate:4deg}100%{rotate:0deg}}
}
.landing-lantern{position:absolute;left:25%;top:50%;height:13%;width:3px;background:#7d6244;transform:rotate(-8deg)}.landing-lantern.east{left:77%}.landing-lantern i{display:block;width:12px;height:15px;border:2px solid #8c6339;border-radius:45%;background:#ffe39f;box-shadow:0 0 18px 5px #ffcc8299}.landing-lantern.dark{transform:translateY(70%) rotate(69deg)}.landing-lantern.dark i{background:#58514c;box-shadow:none}.whole-needle{position:absolute;left:52%;top:62%;height:8%;width:4px;transform:rotate(20deg);background:repeating-linear-gradient(#e8c48a 0 18%,#6d5637 19% 23%)}
</style>
