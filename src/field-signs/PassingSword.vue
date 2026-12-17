<template>
  <div class="passing" aria-hidden="true">
    <div class="sword-run">
      <i></i><img src="/art/wayfaring/foundation-flight.webp" alt=""/>
    </div>
    <svg viewBox="0 0 350 160" preserveAspectRatio="none">
      <path d="M310 5 Q83 28 21 125 L-24 156" stroke="#bafaff" stroke-width="5"/>
      <path d="M310 6 Q120 22 18 98 L-22 113 M286 9 Q60 49 28 144" stroke="#f4ffff" stroke-width="2"/>
      <path d="M96 56 Q51 32 0 46 Q72 47 63 65 M51 86 Q29 58 0 68" stroke="#fbffff" stroke-width="3"/>
    </svg>
    <b v-for="n in 15" :key="n" :style="{left:(n%6)*1.8+'%', top:60+(n%4)*3+'%', '--dx':((n*7)%17-8)+'vw','--lift':-5-(n*3)%12+'vh','--delay':1.28+n*.028+'s'}" />
    <p>一线剑光擦过船篷。江上雨幕豁开，露出对岸半片青山。</p>
  </div>
</template>
<style scoped>
.passing { position:absolute; inset:0; z-index:2; overflow:hidden; pointer-events:none; }
.sword-run { position:absolute; width:18%; opacity:0; animation:fly 2.15s cubic-bezier(.42,.03,.77,.62) both }
.sword-run img { width:100%; display:block; transform:scaleX(-1); filter:drop-shadow(0 4px 5px #c1fffc); }
.sword-run i { position:absolute; bottom:4%; width:230%; left:6%; height:4%; border-radius:60%;
  background:linear-gradient(90deg,white 5%,#a8fcff,transparent); box-shadow:-2vw 0 1vw #95e5ffb5; }
.passing svg { position:absolute; width:29%; height:20%; top:49%; left:0; fill:none; stroke-linecap:round;
  stroke-dasharray:450; opacity:0; filter:drop-shadow(0 0 4px #c6fbff); animation:wake 1.8s 1.12s ease-out; }
.passing b { position:absolute; width:3px; height:7px; background:white; border-radius:50%; opacity:0;
  box-shadow:0 0 5px #97e9fc; animation:splash 1.2s var(--delay); }
.passing p { position:absolute; left:32%; top:15%; max-width:21em; padding:7px 12px; color:#fff4cd;
  background:linear-gradient(90deg,#152b30ed,#152b3099); font-size:clamp(14px,1.1vw,20px);
  text-shadow:0 1px 3px black; opacity:0; animation:line 4.6s 1.85s; }
@keyframes fly {
  0% { left:49%; top:19%; transform:rotate(-7deg) scale(.12) }
  18% { opacity:1 }
  62% { left:17%; top:29%; transform:rotate(-12deg) scale(.74); opacity:1 }
  90% { opacity:1 }
  100% { left:-28%; top:42%; transform:rotate(-8deg) scale(1.4) }
}
@keyframes splash { 0% {opacity:0} 25% {opacity:.94} 50% {transform:translate(calc(var(--dx)*.55),var(--lift)) rotate(35deg)} 100% {transform:translate(var(--dx),2vh);opacity:0} }
@keyframes wake { from {stroke-dashoffset:450;opacity:0} 35% {opacity:.9} to {stroke-dashoffset:0;opacity:0} }
@keyframes line { 12%,85% { opacity:1 } }
@media(prefers-reduced-motion:reduce) {
  .passing :is(.sword-run,b,svg) { animation:none }
  .passing p { animation-delay:0s }
}
</style>
