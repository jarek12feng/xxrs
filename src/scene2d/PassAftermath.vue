<script setup lang="ts">
import type { Road } from "../road";
defineProps<{ route: Exclude<Road["solution"], "none" | "legacy">; stage: Road["stage"] }>();
</script>
<template>
  <div class="pass-aftermath" :data-route="route" :data-location="stage">
    <div v-if="route === 'medicine'" class="root-path" role="img" aria-label="镇风草从石缝里生出，脚夫沿草根外侧走过">
      <img v-for="n in 3" :key="n" src="/art/scene2d/spring-crack-herb.webp" alt="" />
      <i class="porter"></i>
    </div>
    <div v-else-if="route === 'sword'" class="open-pass" role="img" aria-label="脚夫拉着第一辆药车，驶过新开的风口">
      <img class="cart" src="/art/escort/cart.webp" alt="" />
      <img class="load" src="/art/items/herbs.webp" alt="" />
      <i class="porter"></i>
    </div>
    <div v-else-if="route === 'array'" class="restored-array" role="img" aria-label="石阶边立着通行石牌，脚夫在牌旁候着第三声木杖">
      <i class="porter"></i>
      <span class="timetable" aria-hidden="true">三响通行</span>
    </div>
  </div>
</template>
<style scoped>
.pass-aftermath { position:absolute; inset:0; pointer-events:none; }
.root-path,.open-pass,.restored-array { position:absolute; bottom:16%; left:20%; width:21%; height:25%; }
.porter { position:absolute; left:50%; bottom:0; height:88%; aspect-ratio:1; background:url("/art/escort/snow-porter.webp") left center / 200% 100% no-repeat; filter:drop-shadow(0 2px 1px #29271980); }
.root-path { left:12%; bottom:10%; }
.root-path img { position:absolute; left:-24%; bottom:-18%; width:50%; filter:brightness(.85) saturate(.86) drop-shadow(0 1px 2px #211e1255); }
.root-path img:nth-child(2) { left:9%; bottom:-5%; width:34%; transform:scaleX(-1); }
.root-path img:nth-child(3) { left:30%; bottom:2%; width:23%; }
.root-path .porter { left:41%; bottom:12%; height:77%; }
.open-pass { left:66%; bottom:6%; width:21%; }
.cart { position:absolute; left:0; bottom:0; width:88%; transform:scaleX(-1); filter:drop-shadow(0 2px 1px #30251399); }
.load { position:absolute; left:5%; bottom:23%; width:22%; filter:brightness(.82); }
.open-pass .porter { left:60%; height:97%; }
.restored-array .porter { left:2%; height:82%; }
.timetable { position:absolute; bottom:0; left:61%; height:62%; display:grid; place-content:center; padding:.14em .44em; writing-mode:vertical-rl; font:bold clamp(10px,1.35vw,17px)/1.15 serif; letter-spacing:.17em; color:#e2d8bc; background:linear-gradient(103deg,#a49a83 0 10%,#666758 12% 72%,#53574c 85%); clip-path:polygon(0 8%,12% 0,74% 1%,95% 8%,100% 99%,3% 100%); text-shadow:0 1px #33362d; }
[data-location="pass"] .root-path { left:37%; bottom:35%; width:16%; height:18%; }
[data-location="pass"] .restored-array { left:47%; bottom:37%; width:15%; height:20%; }
[data-location="pass"] .open-pass { left:28%; bottom:28%; width:17%; height:21%; }
</style>
