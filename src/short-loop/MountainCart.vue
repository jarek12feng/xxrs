<template>
  <div class="mountain-cart" aria-hidden="true">
    <i class="porter" />
    <img class="wheels" src="/art/escort/cart.webp" alt="" />
    <img class="load" src="/art/items/herbs.webp" alt="" />
  </div>
</template>

<style scoped>
.mountain-cart { position:absolute; aspect-ratio:2; filter:drop-shadow(1px 6px 3px #291e1680); }
.wheels { display:block; width:100%; }
.load { position:absolute; right:8%; top:0; width:26%; transform-origin:bottom; transform:rotate(var(--tilt,0deg)); transition:transform 450ms 260ms; }
.porter { position:absolute; width:74%; aspect-ratio:1; left:-39%; top:-25%; transform:scaleX(-1); background:url('/art/escort/snow-porter.webp') left bottom/200% 100%; animation:pull 960ms steps(1) var(--strides,1); }
@keyframes pull { 50% { background-position:right bottom; } }
@media (prefers-reduced-motion:reduce) { .porter { animation:none; } .load { transition:none; } }
</style>
