<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef } from "vue";
import ImprintCast from "../scene2d/combat/ImprintCast.vue";
import { realmCastArt, type CombatPhase } from "../scene2d/combat/sequence";
import { createPlayback } from "../presentation/actor-action/playback";
import { observeActionEnvironment } from "../presentation/actor-action/environment";

import { atEscapeThreshold } from "../combat";
import type { State } from "../world";
import type { Bout } from "./shadow-duel";
import { refinedTool } from "../sect-return/reward";
import { useStyleSound } from "../scene2d/combat/style-sound";
import { artifactEffects, artImplement, handTools } from "../scene2d/combat/artifact-effects";
import AscendantCast from "../scene2d/combat/AscendantCast.vue";
import ArtifactCast from "../scene2d/combat/ArtifactCast.vue";
import { battleImplementImage } from "../scene2d/combat/battle-implement";
import EquipmentCast from "../scene2d/combat/EquipmentCast.vue";
import RealmCastField from "../scene2d/combat/RealmCastField.vue";

// The parent keys this component by the actual stroke, never by the next tell.
const { bout, game } = defineProps<{ bout: Bout; game: State }>();
const emit = defineEmits<{ impact: []; settled: [] }>();
const cast = bout.cast!;
const refined = refinedTool(bout.technique);
const art = cast.art && !(refined && artImplement(cast.art) === refined) ? cast.art : undefined;
const artifact = art && artifactEffects[art];
const tool = art && handTools[art];
const realmArt = realmCastArt(game.realm, art);
// Rehearsal has no combat lock. Another stroke replaces this brief cast immediately.
const frame = shallowRef<{ phase: CombatPhase; ms: number }>();
useStyleSound(computed(() => frame.value ? {
  phase: frame.value.phase, previousEffect: cast.setup, relic: cast.high, enemyLost: cast.damage, incomingTell: cast.incoming,
  snapshot: { effect: bout.previous, technique: bout.technique },
} : null), () => cast.art, () => undefined, computed(() => false), () => true);
let environment: ReturnType<typeof observeActionEnvironment>;
const player = createPlayback<NonNullable<typeof frame.value>, number>({
  schedule: (ms, cb) => window.setTimeout(cb, ms),
  cancel: id => window.clearTimeout(id),
  reduced: () => document.hidden || environment.reduced(),
  show: value => {
    frame.value = value;
    if (value.phase === "impact") emit("impact");
  },
  end: reason => { frame.value = undefined; if (reason !== "disposed") emit("settled"); },
});
onMounted(() => {
  environment = observeActionEnvironment(() => player.stop());
  const phases: CombatPhase[] = ["approach", "strike", "impact", "return"];
  player.play(phases.map((phase, i) => {
    const ms = (cast.high || art ? [180, 285, 315, 150] : [125, 220, 220, 110])[i]!;
    return { value: { phase, ms }, durationMs: ms };
  }));
});
onBeforeUnmount(() => { player.dispose(); environment?.dispose(); });
</script>
<template>
  <div v-if="frame" class="rehearsal" aria-hidden="true"
    :style="{ '--beat-time': frame.ms + 'ms', '--impact-time': cast.high || art ? '465ms' : '330ms' }">
    <ImprintCast v-if="bout.technique" :name="bout.technique" :phase="frame.phase" />
    <RealmCastField v-if="realmArt" :realm="game.realm" :art="realmArt" :phase="frame.phase"
      :reflected="cast.incoming === 'discern'" :sheltered="cast.setup === 'guard'" :array-target="bout.foe === 'seal'" />
    <AscendantCast v-if="cast.high" :id="cast.high" :phase="frame.phase" :layered="!!refined || !!art"
      :slipping="cast.high === 'sky' && bout.answered && atEscapeThreshold(cast.before, bout.battle.maxHp ?? 0)" />
    <ArtifactCast v-if="artifact" :effect="artifact" :phase="frame.phase" :reflected="cast.incoming === 'discern'"
      :sheltered="cast.setup === 'guard'" :array-target="bout.foe === 'seal'" />
    <EquipmentCast v-else-if="tool" :equipment="game" :array-target="bout.foe === 'seal'" :tool="tool" :image="battleImplementImage(tool, game)" :phase="frame.phase" />
  </div>
</template>
<style scoped>
.rehearsal {
  position: absolute;
  inset: 0;
  pointer-events: none;
  --cast-left: 32%;
  --cast-right: 28%;
  --cast-top: 26%;
  --cast-bottom: 14%;
}
</style>
