<script setup lang="ts">
import { worldSeason } from "./landscapes";

defineProps<{ month: number }>();
</script>

<template>
  <div class="season-air" aria-hidden="true" :data-season="worldSeason(month)">
    <i v-for="n in 12" :key="n" :style="{ '--n': n }"></i>
  </div>
</template>

<style scoped>
.season-air { position:absolute; inset:0; overflow:hidden; pointer-events:none; }
[data-season="spring"] { background:linear-gradient(#e6ffab0d,transparent 55%); }
[data-season="summer"] { background:linear-gradient(#ffe7a311,transparent 45%); }
[data-season="autumn"] { background:linear-gradient(125deg,#ffad4224,transparent 65%); }
[data-season="winter"] { background:linear-gradient(#b0d9fa33,#c8e3fa0a); }
@media (prefers-reduced-motion:no-preference) {
  i {
    position:absolute; width:7px; height:4px; border-radius:80% 5% 80% 5%;
    top:-3%; left:calc(var(--n) * 8% - 7%); background:#ffd9dd;
    animation:drift calc(9s + var(--n) * .51s) calc(-4.7s * var(--n)) linear infinite;
  }
  [data-season="summer"] i { background:#fff4b6; width:3px; height:3px; border-radius:50%; animation-direction:reverse; }
  [data-season="autumn"] i { background:#e67827; width:9px; }
  [data-season="winter"] i { background:#f6fcff; width:4px; border-radius:50%; box-shadow:3vw 12vh #fff9,-4vw 5vh #fffa; }
}
@keyframes drift {
  0% { transform:translate(0,0) rotate(30deg); opacity:0; }
  12% { opacity:.85; }
  34% { transform:translate(6vw,23vh) rotate(200deg) scaleY(.6); }
  63% { transform:translate(3vw,39vh) rotate(380deg); opacity:.75; }
  100% { transform:translate(12vw,65vh) rotate(540deg); opacity:0; }
}
</style>
