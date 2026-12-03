<script setup lang="ts">
import { computed } from "vue";
import { firstLampEnd, lockWindow } from "./works-rules";
import { prototypeTerms } from "./works-state";
import type { NascentJourney } from "./state";
const props = defineProps<{j: NascentJourney; nearForge:boolean; atQuay:boolean}>();
const w = computed(() => props.j.works);
const farBank = computed(() => props.j.location === "trialBank");
const showLockTrial = computed(() =>
  w.value.paid && w.value.plan === "locks" && w.value.installed === prototypeTerms.locks.months &&
  (farBank.value
    ? w.value.phase > 0
    : props.j.location === "ferry" && props.atQuay && !w.value.failed && !w.value.complete),
);
const nearFirst = computed(() => firstLampEnd(props.j) === "near");
const endGlow = (near:boolean) => {
  if (w.value.phase === 0 || w.value.complete || w.value.phase===2 && near===nearFirst.value) return "lit";
  return near===nearFirst.value ? "out" : "ember";
};
</script>
<template>
  <div v-if="w.paid && w.plan==='lamp' && j.location==='orchard' && w.installed===prototypeTerms.lamp.months" class="prototype-field root-lamps" :data-phase="w.phase" :data-failed="w.failed">
    <i class="root-line" aria-hidden="true"></i>
    <div class="lamp near" :data-glow="endGlow(true)" role="img" :aria-label="'梨园近灯'+({lit:'已亮',out:'全暗',ember:'仅余一点灯芯'})[endGlow(true)]"><i></i></div>
    <div class="lamp far" :data-glow="endGlow(false)" role="img" :aria-label="'药畦远灯'+({lit:'已亮',out:'全暗',ember:'仅余一点灯芯'})[endGlow(false)]"><i></i></div>
  </div>
  <div v-if="w.paid && w.plan==='beacon' && j.location==='furnace' && nearForge && w.installed===prototypeTerms.beacon.months" class="prototype-field beacon-field" :data-phase="w.phase" :data-failed="w.failed" :data-main-down="w.phase>=3 || w.failed && w.phase===1">
    <div class="star-marker main" role="img" :aria-label="w.phase>=3?'主标撤下，原空位仍有残光':'主标投出强光'"><i></i></div>
    <div class="star-marker spare" :class="{engraved:w.phase>=2}" role="img" :aria-label="w.phase>=2?'副架刻痕遥应':'副星偏离原位'"><i></i></div>
    <i class="silver-token" :class="{sent:w.phase>0 && !w.complete,back:w.complete}" role="img" :aria-label="w.complete?'银叶回到炉沿':'银叶随主标问路'"></i>
  </div>
  <div v-if="showLockTrial" class="prototype-field relay-field" :class="{far:farBank,stalled:w.failed}" :data-phase="w.phase">
    <img class="sounder first" src="/art/nascent-journey/empty-skiff.webp" alt="头舟尾部悬着白漆水尺">
    <img class="sounder second" src="/art/nascent-journey/empty-skiff.webp" alt="副闸应答的第二只量潮空舟">
    <div v-if="farBank" class="clock-staff" role="img" :aria-label="'尾水退到第'+lockWindow(j)+'格露出干桩'">
      <i v-for="n in 3" :key="n" :class="{dry:n===lockWindow(j)}"></i>
    </div>
    <i class="bell-lamp" aria-hidden="true"></i>
  </div>
</template>
<style scoped>
.prototype-field {position:absolute;inset:0;overflow:hidden;pointer-events:none;}
.lamp {position:absolute;width:2.2%;height:5%;border:1px solid #5a492a;border-radius:25% 25% 50% 50%;background:linear-gradient(90deg,#292d26,#a2864b,#302a24);box-shadow:0 1px 3px #1d211e;}
.lamp.near {left:54%;top:63%;}.lamp.far {left:76%;top:50%;width:1.4%;height:3.4%;}
.lamp i {position:absolute;left:25%;top:-30%;width:50%;height:60%;border-radius:90% 15% 80% 40%;transform:rotate(-12deg);transition:background .5s,box-shadow .5s;}
.lamp[data-glow="lit"] i {background:#fff9b9;box-shadow:0 0 7px 4px #ffd77a,0 0 16px 8px #eeb04a9a;}
.lamp[data-glow="out"] i {background:#403d38;transform:scale(.45);}
.lamp[data-glow="ember"] i {background:#c97547;transform:scale(.6);box-shadow:0 0 3px #ef875d;}
.root-line {position:absolute;left:54.9%;top:51%;width:22%;height:18%;border-bottom:1px solid #e6d19344;border-radius:50%;transform:rotate(-19deg);}
[data-phase="3"] .root-line {border-bottom-color:#d4f1c3;box-shadow:0 1px 8px #e8fcc260;}
.star-marker {position:absolute;width:2.5%;height:9%;background:linear-gradient(90deg,transparent 37%,#50666c 39%,#cab98a 50%,#53574c 59%,transparent 61%);transform:rotate(4deg);}
.star-marker.main {left:65%;top:53%;}.star-marker.spare {left:82%;top:49%;height:7%;}
.star-marker i {position:absolute;top:-1px;left:34%;width:32%;aspect-ratio:1;transform:rotate(45deg);background:#efffff;box-shadow:0 0 8px 4px #9ddfff;}
.star-marker.spare i {background:#cfd6c6;box-shadow:0 0 2px 1px #d1e6c9;}
.star-marker.engraved i {background:#d3ffe9;box-shadow:0 0 6px 3px #8dffdd;}
[data-main-down="true"] .main {background:none;}
[data-main-down="true"] .main i {background:transparent;outline:1px dotted #e9e1bf88;box-shadow:0 0 5px 2px #f3ebca33;}
.silver-token {position:absolute;left:63%;top:72%;width:1.5%;height:1.4%;border-radius:100% 0;background:linear-gradient(35deg,#627579,#fcffff 65%,#a0ced1);transform:rotate(-28deg);filter:drop-shadow(0 0 3px #ceffee);transition:left 1.5s,top 1.5s;}
.silver-token.sent {left:40%;top:34%;}.silver-token.back {left:79%;top:65%;}
.sounder {position:absolute;left:23%;top:65%;width:10%;transition:left 2s ease,top 2s ease,width 2s ease;filter:drop-shadow(0 2px 1px #293534);}
.sounder.second {left:38%;top:74%;}
[data-phase="1"] .first {left:57%;top:50%;width:3.8%;}
.relay-field.far .first {left:49%;top:65%;width:8%;} .relay-field.far .second {left:21%;top:50%;width:2.7%;}
.relay-field.far.stalled .second {left:47%;top:63%;width:6%;}
.relay-field.far[data-phase="2"] .second {left:35%;top:56%;width:4.3%;}
.clock-staff {position:absolute;left:72%;top:48%;width:1.4%;height:14%;background:linear-gradient(90deg,#413b2d,#b5a78b,#5c4f3d);display:flex;gap:12%;flex-direction:column;padding-top:.4%;transform:rotate(2deg);}
.clock-staff i {width:80%;height:9%;border-top:2px solid #6b5a42;background:#506f7066;}.clock-staff i.dry {border-top:2px solid #ffeac7;background:#e6c28c99;}
.bell-lamp {position:absolute;right:18%;top:50%;width:4px;height:4px;border-radius:50%;background:#e5bb6e;box-shadow:0 0 4px 2px #fdecb1;}
@media(prefers-reduced-motion:no-preference) {.star-marker.engraved i,.lamp[data-glow="ember"] i {animation:signal-from-afar 2s ease-in-out infinite alternate;} @keyframes signal-from-afar {to {opacity:.45;}}}
@media(prefers-reduced-motion:reduce) {.prototype-field * {transition:none!important;animation:none!important;}}
</style>
