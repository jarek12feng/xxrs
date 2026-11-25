<script setup lang="ts">
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { heroArt } from "../presentation/art";
import type { State } from "../world";
defineProps<{ game: State; resting: boolean }>();
</script>

<template>
  <div v-if="game.spirit.trial || game.spirit.manual !== 'none'" class="echo-water" aria-hidden="true">
    <i v-for="n in 6" :key="n" :class="{ clear: n <= (game.spirit.trial?.progress ?? 6) }"
      :style="{ width: (25 + n * 12) + '%', height: (24 + n * 11) + '%' }" />
  </div>
  <CharacterSprite class="well-listener" :character="heroArt(game.social.gender, game.realm)"
    :pose="game.spirit.trial || resting ? 'meditate' : 'idle'" :facing="1" :label="game.name" />
</template>

<style scoped>
.well-listener { position:absolute; left:17%; bottom:10%; width:22%; height:48%; filter:drop-shadow(2px 5px 3px #101b20ad); }
.echo-water { position:absolute; left:53%; top:65%; width:25%; height:7%; transform:translate(-50%,-50%) rotate(-3deg); pointer-events:none; }
.echo-water i { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); border-radius:50%; border:1px solid transparent; }
.echo-water .clear { border-color:#b7decdad; box-shadow:0 1px 4px #bddbd766; }
@media (prefers-reduced-motion:no-preference) { .echo-water i { transition:border-color .45s,box-shadow .45s; } }
</style>
