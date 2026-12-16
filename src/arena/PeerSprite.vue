<script setup lang="ts">
import { computed } from "vue";
import type { Peer } from "./peers";
import { characterArt } from "../presentation/art";
import { opponentFlip } from "../scene2d/combat/facing";

const props = defineProps<{
  stage?: "qi" | "foundation" | "golden";
  peer: Peer;
  name: string;
  pose: "talk" | "step" | "idle";
}>();
const later = computed(
  () => props.peer === "peizhufeng" && props.stage && props.stage !== "qi",
);
const sprite = computed(() =>
  later.value
    ? `/art/arena-peers/pei-${props.stage}-${props.pose}.webp`
    : props.pose === "idle"
      ? characterArt(props.peer)
      : `/art/arena-peers/${props.peer}-${props.pose}.webp`,
);
</script>

<template>
  <img
    :data-character="peer"
    :data-pose="pose"
    :alt="name"
    decoding="sync"
    :src="sprite"
    :data-stage="stage ?? 'qi'"
    :style="
      !later && pose === 'idle'
        ? { transform: 'scaleX(' + opponentFlip(characterArt(peer)) + ')' }
        : undefined
    "
  />
</template>

<style scoped>
img {
  display: block;
  height: 100%;
  width: 100%;
  object-fit: contain;
  object-position: center bottom;
}
</style>
