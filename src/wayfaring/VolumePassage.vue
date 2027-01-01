<script setup lang="ts">
import { onMounted, ref } from "vue";
import type { State } from "../world";
import type { Passage } from "./volume-passage";
import TravelJourneyScene from "./TravelJourneyScene.vue";

defineProps<{ game: State; route: Passage; audible: boolean }>();
defineEmits<{ done: []; sound: [] }>();
const root = ref<HTMLElement>();
onMounted(() => root.value?.focus({ preventScroll: true }));
</script>

<template>
  <div
    ref="root"
    class="passage"
    role="dialog"
    :aria-label="route.toName + '途中'"
    tabindex="-1"
    @keydown.esc.prevent.stop="$emit('done')"
  >
    <TravelJourneyScene
      :game="game"
      :scenery="route.scenery"
      match-entry
      :from-name="route.fromName"
      :to-name="route.toName"
      :class="{ projection: route.projection }"
      @finished="$emit('done')"
      @close="$emit('done')"
    >
      <template #route-note>
        <button class="sound" @click="$emit('sound')">
          {{ audible ? "静音" : "开声" }}
        </button>
      </template>
      <template v-if="route.scenery.mode !== 'walk'" #caption="{ phase, label }">
        <p>
          {{
            route.projection && phase === "takeoff"
              ? "分念出窍"
              : route.projection && phase === "landing"
                ? "神念凝形"
                : label
          }}
        </p>
        <span>{{
          phase === "takeoff" && route.scenery.departureNote
            ? route.scenery.departureNote
            : route.scenery.verse
        }}</span>
      </template>
    </TravelJourneyScene>
  </div>
</template>

<style scoped>
.passage {
  outline: none;
}
.sound {
  position: absolute;
  top: 4vh;
  right: 3vw;
  padding: 0.45em 1em;
  background: #092627be;
  color: #fff4d9;
  border: 1px solid #c7a96b;
}
.projection :deep(.flight-rider),
.projection :deep(.flight-grounded) {
  filter: drop-shadow(0 0 12px #c0edffcc);
  opacity: 0.83;
}
.projection :deep(.landing-shadow) {
  display: none;
}
.passage :deep(.flight-heading) {
  padding: 10px 22px 6px 14px;
  background: linear-gradient(100deg, #061f27ca, #061f2760 85%, transparent);
}
@media (min-width: 901px) {
  .passage :deep(.flight-grounded),
  .passage :deep(.voyage-landing) {
    width: 22vw;
    height: 44vh;
  }
}
/* Match the chapter's field beside the action bank and below the status bar. */
.passage :deep([data-mode="walk"] .flight-grounded) {
  --field-width: calc(100vw - clamp(292px, 25vw, 420px));
  --field-height: calc(100vh - 58px);
  width: calc(var(--field-width) * .29);
  height: calc(var(--field-height) * .48);
  top: calc(100% - var(--field-height) * .21);
}
.passage :deep([data-mode="walk"] .flight-grounded:not(.central-entry)) {
  left: calc(var(--field-width) * .295);
}
@media (max-width: 850px) {
  .passage :deep([data-mode="walk"] .flight-grounded) {
    --field-width: 100vw;
    --field-height: calc(69vh - 110px);
    height: calc(var(--field-height) * .39);
    top: calc(69% - var(--field-height) * .21);
  }
}
.passage :deep(.flight-caption) {
  max-width: 44%;
  line-height: 1.5;
}
</style>
