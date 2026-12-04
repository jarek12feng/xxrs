<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { skyLetterReply } from "./ending-legacy";
import { endingScene } from "./ending-scene";
import { projectAfterword } from "./project-anchor";
import SuChartFigure from "./SuChartFigure.vue";

const props = defineProps<{ game: State; animate: boolean }>();
const scene = computed(() => endingScene(props.game));
const legacy = computed(() => props.game.nascentJourney.ending.legacy);
const chartAtHome = computed(() => legacy.value.companion === "mapsAtHome" && !!legacy.value.chart);
const gifts = {
  blade: { name: "黑石舟楔", reading: "细针划过两道剑痕，在舟楔背面碰到了船客凿下的吃水线。" },
  root: { name: "根须药囊", reading: "根结松开，木珠滚进掌心。每救醒一个人，船上便添一颗。" },
  star: { name: "天舟返标", reading: "亮面被遮住，两枚铜标的背光在纸上合成了一条回舟的路。" },
};
const gift = computed(() => legacy.value.gift === "none" ? null : gifts[legacy.value.gift]);
const reply = computed(() => skyLetterReply(props.game));
const mapHandoff = computed(() => {
  const journey = props.game.nascentJourney;
  return journey.works.plan === "beacon" ? projectAfterword(journey) : "";
});
</script>

<template>
  <figure v-if="gift" class="letter-moment" :class="{still:!animate}" :data-gift="legacy.gift">
    <img class="receiving-bank" :src="scene.image" alt="">
    <div class="bank-shade"></div>
    <SuChartFigure v-if="chartAtHome" class="letter-reader" pose="unfold" label="苏婉宁在归航台验看信匣"/>
    <div class="proof" aria-hidden="true">
      <img :src="scene.prop" alt="">
      <span class="inspection"></span>
    </div>
    <figcaption>
      <small>{{ gift.name }}</small>
      <p>{{ gift.reading }}</p>
      <p class="reply">{{ reply }}</p>
      <p v-if="mapHandoff" class="reply map-handoff">{{ mapHandoff }}</p>
    </figcaption>
  </figure>
</template>

<style scoped>
.letter-moment { isolation:isolate; position:relative; overflow:hidden; margin:0; min-height:clamp(260px,46vh,480px); color:#fff3ce; background:#172924 }
.receiving-bank,.bank-shade { position:absolute; inset:0; width:100%; height:100%; z-index:-1; object-fit:cover }
.bank-shade { background:linear-gradient(0deg,#10251ff5,transparent 70%),linear-gradient(90deg,#16231c66,transparent 70%) }
.letter-reader { position:absolute; left:39%; top:28%; width:17%; height:43% }
.proof { position:absolute; right:12%; top:14%; width:clamp(96px,22%,185px); filter:drop-shadow(0 12px 10px #0c191acc); animation:unpack 1s ease-out both }
.proof img { width:100%; display:block }
.inspection { position:absolute; left:36%; top:36%; width:29%; height:1px; background:#f3dfb3; box-shadow:0 0 5px #ffdb88; transform:rotate(-32deg); animation:trace 2s .55s both }
[data-gift=root] .inspection { width:6px; height:6px; border-radius:50%; background:#a48759; box-shadow:8px 2px #ac926e,15px -2px #bfa888; animation:beads 1s .8s both }
[data-gift=star] .inspection { width:36%; box-shadow:5px 2px 5px #e9deb8; animation:trace 2.5s .55s both }
figcaption { position:absolute; inset:auto 5% 5%; text-shadow:0 1px 5px #071712 }
figcaption small { color:#e8d19d; letter-spacing:.12em }
figcaption p { margin:.3em 0 0; line-height:1.6; max-width:39em }
.reply { animation:ink-in 1s 2s both }
@keyframes unpack { from { opacity:0; transform:translateY(10%) rotate(-7deg) } }
@keyframes trace { 0%,100% { opacity:0 } 45% { opacity:1 } 85% { transform:translate(64%,65%) rotate(-32deg) } }
@keyframes beads { from { opacity:0; transform:translateY(-100%) } to { transform:translate(3px,10px) } }
@keyframes ink-in { from { opacity:0 } }
.still * { animation:none!important } .still .inspection { display:none }
@media(prefers-reduced-motion:reduce) { .letter-moment * { animation:none!important } .inspection { display:none } }
</style>
