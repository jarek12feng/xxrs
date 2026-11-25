<template>
  <div aria-hidden="true" class="snow-papers">
    <span class="slab"></span>
    <img class="order" src="/art/items/family-letter.webp" alt="" />
    <img class="casebook" src="/art/items/manual-herb.webp" alt="" />
  </div>
</template>
<style scoped>
.snow-papers {position:absolute;left:51%;bottom:20%;width:clamp(55px,10%,105px);height:8%;transform:translateX(-50%);pointer-events:none}
.slab {position:absolute;inset:32% 0 0;background:linear-gradient(162deg,#d0cec1 0 25%,#92948b 31%,#69716d 47%,#494e4a 77%);clip-path:polygon(9% 6%,87% 0,100% 31%,96% 85%,80% 100%,4% 78%,0 33%);filter:brightness(.87)}
.snow-papers img {position:absolute;width:51%;bottom:37%;filter:brightness(.77) saturate(.6) drop-shadow(1px 2px 1px #292e2b99)}
.order {left:2%;transform:rotate(-11deg) scaleY(.55);transform-origin:bottom}
.casebook {right:2%;transform:rotate(9deg) scaleY(.5);transform-origin:bottom}
</style>
