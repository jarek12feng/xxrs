<script setup lang="ts">
import type { caravanVisit } from "./caravan";
defineProps<{ visit: NonNullable<ReturnType<typeof caravanVisit>> }>();
</script>
<template>
  <span class="prop-art stop" :data-phase="visit.phase" aria-hidden="true">
    <svg v-if="visit.road" class="road-sign" viewBox="0 0 100 80" fill="none" stroke-linecap="round">
      <path d="M22 74L27 7M19 15L36 16" stroke="#402517" stroke-width="6"/>
      <path d="M21 73L26 7" stroke="#cf9c65" stroke-width="2"/>
      <path v-if="visit.road === 'repair'" d="M30 15Q61 30 54 50L49 58M54 50L62 56M55 50L54 62" stroke="#ffe3ad" stroke-width="3"/>
      <path v-else-if="visit.road === 'span'" d="M23 14Q47 24 99 7M23 20Q47 30 99 13" stroke="#f4d592" stroke-width="2"/>
      <path v-else-if="visit.road === 'bank'" d="M26 9Q61 1 66 41Q58 25 40 22Q52 31 45 53Q45 36 26 9" fill="#9bc279" stroke="#405f30"/>
      <path v-else d="M30 16H65L75 24L65 32H30Z" fill="#C99862" stroke="#412f23" stroke-width="2"/>
      <path d="M24 16Q30 37 17 48L23 46L29 52L30 17Z" fill="#ac3624" stroke="#e88d54"/>
    </svg>
    <span v-if="visit.phase === 'valley'" class="post">
      <span class="wood">入谷</span>
      <svg viewBox="0 0 50 56">
        <path d="M8 0Q18 41 27 36Q41 32 25 17Q10 11 22 53M15 0Q34 26 31 51" />
      </svg>
      <img v-if="visit.route" class="map" src="/art/items/route-map.webp" alt="" />
    </span>
    <span v-else class="vehicle">
      <img class="cart" src="/art/escort/cart.webp" alt="" />
      <img v-if="visit.phase === 'home' || visit.load" class="cargo" src="/art/items/herbs.webp" alt="" />
      <svg v-if="visit.sounding" class="cart-stone" viewBox="0 0 60 80">
        <path d="M10 78 7 45 24 28 44 32 51 50 48 76Z" fill="#477362" stroke="#293837" stroke-width="3"/>
        <path d="M11 46 26 31 35 36 26 55 13 63Z" fill="#93c3a5"/>
        <path d="M21 32 30 23 43 35M8 56Q25 63 52 56M31 24V4" fill="none" stroke="#cfaa68" stroke-width="4"/>
        <ellipse cx="33" cy="49" rx="6" ry="4" fill="#142520" stroke="#edcb87"/>
      </svg>
      <span v-if="visit.medicine" class="wrap"></span>
      <img v-if="visit.phase === 'loading'" class="friend" src="/art/characters/wenheng.webp" alt="" />
      <img v-else-if="visit.book" class="friend" src="/art/characters/yuqing.webp" alt="" />
      <span v-else class="porter"></span>
      <img v-if="visit.load" class="slip" src="/art/items/medicine-tag.webp" alt="" />
      <img v-if="visit.route" class="map" src="/art/items/route-map.webp" alt="" />
    </span>
  </span>
</template>

<style scoped>
.stop { position:relative; display:block; width:clamp(135px,19vw,325px); aspect-ratio:1.58; filter:drop-shadow(0 3px 2px #2817089c); }
.road-sign { position:absolute; width:57%; bottom:0; left:-14%; z-index:2; filter:drop-shadow(1px 1px 2px #231211); }
.vehicle { position:absolute; inset:0; }
.friend { position:absolute; height:127%; width:71%; bottom:2%; left:-14%; object-fit:contain; object-position:center bottom; }
.slip, .map { position:absolute; width:19%; bottom:30%; right:12%; rotate:12deg; filter:drop-shadow(1px 2px 1px #1118); }
.map { bottom:25%; right:31%; width:21%; rotate:-13deg; }
.wrap ~ .map { right:45%; bottom:19%; }
.post .map { bottom:24%; right:-220%; width:425%; max-width:none; }
.cart { position:absolute; width:81%; bottom:0; right:0; }
.cargo { position:absolute; width:40%; bottom:25%; right:1%; filter:brightness(.82); }
.cart-stone { position:absolute; width:15%; right:9%; bottom:46%; filter:drop-shadow(1px 2px 1px #1119); }
.wrap { position:absolute; bottom:30%; right:31%; width:22%; height:23%; background:linear-gradient(73deg,transparent 42%,#923622 42% 53%,transparent 54%),linear-gradient(#d5b987,#856746); border-radius:45% 48% 10% 20%; box-shadow:0 2px 2px #29160ecc; }
.porter { position:absolute; height:98%; bottom:3%; left:-9%; aspect-ratio:1; background:url('/art/escort/snow-porter.webp') 0 center/200% auto no-repeat; transform:scaleX(-1); }
[data-phase="loading"] .vehicle { transform:scaleX(-1); }
.post { position:absolute; bottom:0; left:52%; width:6%; height:86%; background:linear-gradient(90deg,#3a2218,#ad754d 46%,#4f3017); }
.wood { position:absolute; top:7%; left:-125%; background:linear-gradient(95deg,#50311d,#895d38); color:#f9dc98; border:2px ridge #c59864; font:700 clamp(13px,1.3vw,22px)/1.4 serif; writing-mode:vertical-rl; padding:4px; rotate:5deg; }
.post svg { position:absolute; width:360%; top:57%; left:-57%; fill:none; stroke:#c79b66; stroke-width:3; transform-origin:top; }
@media(prefers-reduced-motion:no-preference) {
  [data-phase="home"] .vehicle { animation:arrive 1.65s ease-out; }
  [data-phase="home"] .porter { animation:stride .45s steps(1) 3; }
  .post svg { animation:swing 3.2s ease-in-out infinite alternate; }
  @keyframes arrive { from { translate:52% -6%; scale:.85; } }
  @keyframes stride { 50% { background-position:100% center; } }
  @keyframes swing { from { rotate:7deg; } to { rotate:-9deg; } }
}
@media(max-width:900px) { .stop { width:clamp(75px,16vw,125px); } }
</style>
