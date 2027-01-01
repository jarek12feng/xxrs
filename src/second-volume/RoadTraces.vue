<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import {letterIn} from "../high-realms/home-letter";
import {paintings} from "./letter-art";
const props = defineProps<{game: State}>();
const v = computed(()=>props.game.high!);
const h = computed(()=>v.value.homeward);
const at = computed(()=>h.value?.path?.at(-1)?.split(":")[1] ?? "start");
const scene = computed(()=>v.value.scene);
const reflection = computed(()=>scene.value==="one" && (!h.value?.answer && at.value!=="start" || ["after","own"].includes(at.value) && !h.value?.path?.[0]?.startsWith("~")));
const orchard = computed(()=>scene.value==="oldHome");
const page = computed(()=>scene.value==="one" && at.value==="wish" &&
  h.value?.path?.includes("brookLetter:wish") && letterIn(props.game,h.value.reply));
const picture = computed(()=>page.value && !page.value.turned ? paintings[page.value.keep.id] : undefined);
const inWood = computed(()=>orchard.value && ["rings","echo","other"].includes(at.value));
const pupils = computed(()=>scene.value==="oldHall" && !["start","seat"].includes(at.value));
const ferry = computed(()=>scene.value==="oldFerry");
const ferrywoman = computed(()=>ferry.value && ["boat","grip","name","learn","pill","speak","letters","near","sound","pair","solo"].includes(at.value));
const onRiver = computed(()=>ferry.value && ["far","near","sound","pair","solo","send","leave"].includes(at.value));
</script>

<template>
  <div class="road-traces" aria-hidden="true" :data-place="scene">
    <img v-if="reflection" class="younger" :class="{near:h?.child}" src="/art/hero-life/youth-idle.webp" alt="">
    <div v-if="page" class="home-dream" :class="{turned:page.turned,memory:picture}" :style="{backgroundPosition:picture}">
      <img v-if="!page.turned && !picture" :src="'/art/'+page.keep.subject+'.webp'" alt="">
    </div>
    <img v-if="inWood" class="rings" src="/art/memory-cinema/rings.webp" alt="">
    <img v-if="orchard && ['house','interval'].includes(at)" class="register" src="/art/memory-cinema/register.webp" alt="">
    <img v-if="orchard && h?.pear==='nursePear'" class="branch" src="/art/scene-signs/branch.webp" alt="">
    <img v-if="ferrywoman" class="boatwoman" src="/art/scene-people/qingshi-ferrywoman.webp" alt="">
    <img v-if="onRiver && !ferrywoman" class="skiff" :class="{away:['send','leave'].includes(at)}" src="/art/nascent-journey/empty-skiff.webp" alt="">
    <img v-if="ferry && at==='after'" class="tea" src="/art/nascent-crossing/ceremony-tea-v1.webp" alt="">
    <i v-if="pupils" class="disciple" :class="{bow:at==='end'}"></i>
    <img v-if="scene==='oldHall'" class="lamp" src="/art/items/spirit-lantern.webp" alt="">
  </div>
</template>

<style scoped>
.road-traces {position:absolute;inset:0;pointer-events:none}
.home-dream{position:absolute;left:64%;width:35%;top:24%;aspect-ratio:1.6;mask-image:radial-gradient(ellipse,black 34%,transparent 73%);opacity:.88}
.home-dream.turned{background:url(/art/memory-cinema/pear-reply.webp) 0 100% / 200% 200%}
.home-dream.memory{background-image:url(/art/memory-cinema/home-scenes.webp);background-size:200% 200%;aspect-ratio:1;width:30%;top:22%}
.home-dream img{height:123%;width:100%;object-fit:contain}
img,.disciple {position:absolute;object-fit:contain;pointer-events:none}
.rings,.register {width:40%;left:42%;top:34%;height:43%;filter:drop-shadow(0 8px 8px #07131380)}
.rings {object-fit:cover;mask-image:radial-gradient(ellipse,#000 33%,#0009 55%,transparent 72%)}
.branch {left:70%;width:18%;bottom:44%;filter:drop-shadow(0 3px 3px #21311180)}
.boatwoman {height:46%;width:23%;bottom:21.5%;left:72%;filter:drop-shadow(2px 6px 4px #011b1f99)}
.skiff {left:73%;bottom:30%;width:24%;filter:brightness(.9) drop-shadow(0 5px 5px #06252b87)}
.skiff.away {left:84%;bottom:35%;width:13%}
.tea {left:44%;width:28%;bottom:21%;filter:drop-shadow(0 6px 6px #0718379e)}
.disciple {height:41%;aspect-ratio:1;bottom:26%;left:80%;transform:translateX(-50%) scaleX(-1);background:url(/art/sect-return/disciples.webp) 0 100%/300% 200%;filter:drop-shadow(0 4px 4px #08181870)}
.disciple.bow {background-position:100% 100%}
.younger.near {left:29%;height:30%;bottom:22%}
.younger {left:49%;width:24%;height:36%;bottom:34%;transform:scaleX(-1);opacity:.78;filter:saturate(.5) brightness(1.2) drop-shadow(0 0 14px #acfaff);mask-image:linear-gradient(#000 58%,transparent)}
.lamp {left:53.5%;top:43%;height:16%;width:12%;filter:drop-shadow(0 0 17px #ffcc62)}
@media(prefers-reduced-motion:no-preference){
  .younger,.lamp,.rings,.register,.branch,.disciple,.tea,.boatwoman {animation:surface 1.5s ease-out}
  .skiff {transition:left 2s ease,width 2s ease,bottom 2s ease;animation:tide 4s ease-in-out infinite alternate}
  @keyframes tide {to {translate:0 3px;rotate:.8deg}}
  @keyframes surface {from {translate:0 12px;opacity:0}}
}
</style>
