<script setup lang="ts">
import type { Mist } from "../mist";
import { itemArt } from "../presentation/art";
defineProps<{ mist: Mist }>();
</script>
<template>
  <div v-if="mist.stage === 'gate'" class="gate-tether" :data-vow="mist.vow" role="img" :aria-label="mist.vow === 'steady' ? '收紧的归绳扣在阵外石桩上' : '旧药队的归绳牵向雾里的断桥'">
    <i class="stake"></i><i class="tether"></i><i class="tether-knot"></i>
    <img v-if="mist.garden" class="lamp-leaf" :src="itemArt('herbs')" alt="" />
  </div>
  <div v-if="mist.stage === 'archive' || mist.stage === 'home'" class="record-table" :class="mist.stage" role="img" :aria-label="mist.stage === 'archive' ? '灯座旁压着陈渡留下的旧册' : '茶摊矮案上摊着带回的探灵灯和护送记录'">
    <div class="legs"></div><div class="board"></div>
    <div class="open-record"><i></i><i></i></div>
    <img class="record-lamp" :src="itemArt('lamp')" alt="" />
  </div>
  <div v-if="mist.stage === 'shrine'" class="old-wall" :class="{ lit:mist.revisited }" role="img" :aria-label="mist.revisited ? '避难室归灯长明，墙上誓言可辨' : '旧墙刻痕尚未照亮'">
    <span v-if="mist.revisited" class="inscription">若我未归<br>先带其他人下山</span>
  </div>
</template>
<style scoped>
.gate-tether { position:absolute; left:46%; bottom:14%; width:34%; height:20%; }
.stake { position:absolute; left:5%; bottom:0; width:5%; height:56%; background:linear-gradient(100deg,#4f452f,#817052 52%,#433a29 85%); clip-path:polygon(0 7%,65% 0,100% 9%,95% 100%,6% 98%); }
.tether { position:absolute; left:7%; bottom:29%; width:91%; height:38%; border-bottom:3px solid #96815d; border-radius:0 0 55% 43%; transform-origin:left bottom; transform:rotate(-12deg); filter:drop-shadow(0 2px 1px #252319aa); }
[data-vow="steady"] .tether { height:13%; border-radius:0 0 32% 35%; }
.tether-knot { position:absolute; bottom:25%; left:4%; width:9%; height:10%; border-block:2px solid #ac9268; transform:rotate(-8deg); }
.lamp-leaf { position:absolute; width:12%; height:32%; object-fit:contain; left:8%; bottom:22%; filter:drop-shadow(0 0 2px #c8cb84); }
.record-table { position:absolute; left:48%; bottom:20%; width:22%; height:16%; transform-origin:center bottom; filter:drop-shadow(0 3px 2px #17160866); }
.record-table.home { left:61%; bottom:9%; width:19%; }
.record-table.archive { bottom:13%; }
.legs { position:absolute; left:7%; right:5%; bottom:0; height:42%; border-inline:clamp(4px,.6vw,9px) solid #483422; transform:skewX(-3deg); }
.board { position:absolute; left:0; right:0; bottom:34%; height:18%; background:linear-gradient(174deg,#8c7050,#594832 72%,#352d23 74%); transform:skewX(-13deg); border-bottom:2px solid #382c1d; }
.open-record { position:absolute; left:6%; bottom:44%; width:55%; height:22%; display:flex; transform:skewX(-19deg) rotate(-5deg); }
.open-record i { width:50%; background:repeating-linear-gradient(90deg,transparent 0 13%,#806b4d77 14% 17%,transparent 18% 26%) center / 80% 62% no-repeat,linear-gradient(105deg,#b69a71,#ddc79b 85%,#9c805d); border-bottom:2px solid #8d7352; }
.open-record i+i { transform:skewY(5deg); background-color:#a18c65; }
.record-lamp { position:absolute; right:6%; bottom:46%; width:32%; height:90%; object-fit:contain; object-position:center bottom; filter:drop-shadow(0 0 5px #ffbb5366); }
.old-wall { position:absolute; left:34%; top:29%; width:12%; height:31%; }
.inscription { position:absolute; inset:5% 0 auto auto; writing-mode:vertical-rl; letter-spacing:.18em; font:600 clamp(9px,1.2vw,17px)/1.5 "Songti SC",serif; color:#e7d4a2; text-shadow:0 1px 2px #251a09; transform:rotate(3deg); }
</style>
