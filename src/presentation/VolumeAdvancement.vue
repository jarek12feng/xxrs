<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import type { SoundCue } from "../sound-cues";
import AdvancementStage from "./AdvancementStage.vue";
import { advancementFrames, advancementSoundBeats, type AdvancementPresentation } from "./advancement";
import { useActorPlayback } from "./actor-action/use-actor-playback";

defineProps<{ growth: AdvancementPresentation; hint: string; passage: string }>();
const emit = defineEmits<{ close: []; cue: [cue: SoundCue] }>();
const sheet = ref<HTMLDialogElement>();
const { frame, play, stop } = useActorPlayback<number>();
const playing = computed(() => frame.value !== null);
watch(frame, (now, old) => {
  if (now === null) return;
  for (const beat of advancementSoundBeats)
    if ((old ?? -1) < beat.at && now >= beat.at) emit("cue", beat.cue);
}, { flush: "sync" });
onMounted(() => {
  sheet.value?.showModal();
  play(advancementFrames());
});
function proceed() {
  if (playing.value) stop();
  else {
    sheet.value?.close();
    emit("close");
  }
}
</script>
<template>
  <dialog ref="sheet" class="volume-rise" aria-label="小境界突破" @cancel.prevent="proceed"
    @keydown.stop @keydown.esc.prevent="proceed">
    <AdvancementStage :growth="growth" :playing="playing" :progress="frame ?? 1" />
    <footer>
      <span role="status">{{ [passage, playing ? growth.from : growth.to, !playing && hint].filter(Boolean).join(" · ") }}</span>
      <button autofocus @click="proceed">{{ playing ? "看提升" : "收功" }}</button>
    </footer>
  </dialog>
</template>
<style scoped>
.volume-rise {
  width:min(94vw,1160px); max-height:94dvh; padding:0; margin:auto;
  background:#0d2524; color:#ffe7b3; border:1px solid #bd995b; box-shadow:0 12px 66px #000b;
  font:clamp(16px,1.2vw,22px)/1.6 "Songti SC","SimSun",serif;
}
.volume-rise::backdrop { background:#021210db; }
.volume-rise :deep(.advancement-stage) { min-height:min(70dvh,640px) }
.volume-rise :deep(.advancement-stats) { align-self:center }
footer { margin:0; font:inherit; color:inherit; display:flex;align-items:center;justify-content:space-between;padding:12px 4%;gap:1em;border-top:1px solid #cdb17177 }
button { min-height:42px; cursor:pointer; background:#4d3921;color:#ffe6b8;border:1px solid #cbad74;font:inherit;padding:.35em 1.6em;white-space:nowrap }
button:hover, button:focus-visible { background:#71502b; outline:2px solid #ffda93 }
@media (max-height:670px) {
  .volume-rise :deep(.advancement-stat) {padding-block:4px}
  .volume-rise :deep(.advancement-stats) {gap:4px;margin-block:10px}
}
</style>
