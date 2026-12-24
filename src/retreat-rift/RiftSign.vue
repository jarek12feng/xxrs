<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { seals, sealEffect } from "./tempering";
import { ferrySkill } from "./encounter";
import { opening, refreshedAt } from "./rules";
defineEmits<{ inspect: [] }>();
const props = defineProps<{ game: State; busy: boolean; room?: boolean }>();
const skill = computed(() => ferrySkill(props.game));
const sign = computed(() => opening(props.game));
</script>
<template>
  <button
    v-if="sign"
    class="omen"
    :class="{ room }"
    :disabled="busy || !!game.injury"
    @click="$emit('inspect')"
  >
    <i v-if="room" aria-hidden="true">探</i>
    <span
      >{{ sign.retry ? "再探" : "异象" }} · {{ sign.ground.name
      }}<span class="risk">{{
        game.injury ? "调养至无伤再入" : (skill ? "试招 · " + skill.name : sign.ground.sign) + " · 败退会受伤"
      }}</span></span
    >
  </button>
  <small v-else-if="!room && game.rift?.realm === game.realm && game.rift?.phase === 'taken'">{{
    refreshedAt(game)
  }}</small>
  <small v-if="!room && game.realm && game.riftSeals?.includes(game.realm)">逆炼 · {{seals[game.realm].name}} · {{sealEffect(game.realm,game.thunderSeal)}}</small>
</template>
<style scoped>
button.omen {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: #fce4a7;
  background: #102822e8;
  border: 1px solid #c9ab69;
  padding: 7px 14px;
  cursor: pointer;
  font:
    17px/1.5 "Songti SC",
    serif;
  letter-spacing: 0.04em;
  text-align: left;
  box-shadow: 0 6px 24px #09171238;
}
.omen.room {
  position: absolute;
  top: 47%;
  left: 6%;
  z-index: 2;
  padding: 12px 17px;
  background: linear-gradient(110deg, #102823fa, #142723cd);
}
.omen:hover:enabled,
.omen:focus-visible {
  background: #33594b;
  outline: 1px solid #ffdf8b;
  outline-offset: 3px;
}
.omen:disabled {
  cursor: default;
  color: #dac9a0;
}
.omen:not(.room) {
  margin-top: 8px;
}
.omen span .risk {
  display: block;
  color: #f3e8d0;
  font-size: 13px;
}
i {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  aspect-ratio: 1;
  border: 1px solid #f5db92;
  border-radius: 50%;
  color: #fff3bc;
  font: 22px serif;
  box-shadow:
    0 0 14px #fcc44b55,
    inset 0 0 12px #dda845aa;
}
i::before {
  content: "";
  position: absolute;
  inset: 2px;
  border: 1px solid #e4bd67;
  transform: rotate(45deg);
}
@media (prefers-reduced-motion: no-preference) {
  i::before {
    animation: spin 25s linear infinite;
  }
}
@keyframes spin {
  to {
    transform: rotate(405deg);
  }
}
@media (max-width: 800px) {
  .omen.room {
    left: 8px;
    padding: 7px;
  }
  .room i {
    display: none;
  }
}
</style>
