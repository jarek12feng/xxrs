<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef } from "vue";
import ImprintCast from "../scene2d/combat/ImprintCast.vue";
import type { CombatPhase } from "../scene2d/combat/sequence";
import { createPlayback } from "../presentation/actor-action/playback";
import { observeActionEnvironment } from "../presentation/actor-action/environment";

defineProps<{ name: string }>();
// Rehearsal has no combat lock. Another stroke replaces this brief cast immediately.
const frame = shallowRef<{ phase: CombatPhase; ms: number }>();
let environment: ReturnType<typeof observeActionEnvironment>;
const player = createPlayback<NonNullable<typeof frame.value>, number>({
  schedule: (ms, cb) => window.setTimeout(cb, ms),
  cancel: id => window.clearTimeout(id),
  reduced: () => document.hidden || environment.reduced(),
  show: value => { frame.value = value; },
  end: () => { frame.value = undefined; },
});
onMounted(() => {
  environment = observeActionEnvironment(() => player.stop());
  const phases: CombatPhase[] = ["approach", "strike", "impact", "return"];
  player.play(phases.map((phase, i) => {
    const ms = [125, 220, 220, 110][i]!;
    return { value: { phase, ms }, durationMs: ms };
  }));
});
onBeforeUnmount(() => { player.dispose(); environment?.dispose(); });
</script>
<template>
  <ImprintCast v-if="frame" :name="name" :phase="frame.phase"
    :style="{ '--beat-time': frame.ms + 'ms', '--impact-time': '330ms',
      '--cast-left': '28%', '--cast-right': '28%', '--cast-top': '23%', '--cast-bottom': '14%' }" />
</template>
