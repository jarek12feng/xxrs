<script setup lang="ts">
import type { State } from "../../world";
import ReturnCord from "./ReturnCord.vue";
import { returnCord } from "./return-cord";

defineProps<{ game: State }>();
</script>

<template>
  <div v-if="game.conclave.duel?.kind === 'vault' && game.conclave.duel.index === 0 &&
      game.conclave.duel.turn === 2 && returnCord(game)" class="bank">
    <img src="/art/secret-pact/he-chong-field-v1.webp" alt="贺崇" />
    <ReturnCord class="cast" :taut="game.secretPact.preparation === 'anchor'" />
  </div>
</template>

<style scoped>
.bank { position:absolute; inset:0; pointer-events:none; }
.bank img { position:absolute; height:26%; width:auto; left:50%; translate:-50%; bottom:56%; filter:drop-shadow(0 3px 4px #081e29aa); }
.bank .cast { width:19%; top:28%; right:50%; height:26%; }
.bank .cast:not(.loose) { width:10.5%; height:32%; }
@media (prefers-reduced-motion:no-preference) {
  .cast { transform-origin:right top; animation:cast .48s ease-out; }
  @keyframes cast {
    from { transform:scale(.12,.24) rotate(21deg); }
    70% { transform:scale(1.01,.82); }
  }
}
</style>
