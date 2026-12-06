<script setup lang="ts">
import { ref } from "vue";
import { coveredArtworkPoint } from "./stage-geometry";
// Coordinates refer to the original painting, before the scene's centred cover crop.
const props = withDefaults(defineProps<{ points: { id: string; label: string; x: number; y: number; width: number; height: number }[]; active: string; aspect?: number }>(), { aspect:16/9 });
defineEmits<{ select: [id: string] }>();
const field = ref<HTMLElement>();
function floorPoint(x: number, y: number) {
  const width = field.value?.clientWidth, height = field.value?.clientHeight;
  if (!width || !height) return { x, y };
  const p = coveredArtworkPoint(width, height, props.aspect, 1, {x,y});
  return { x: Math.min(92, Math.max(8, p.x / width * 100)), y: Math.min(94, Math.max(15, p.y / height * 100)) };
}
defineExpose({ floorPoint });
</script>

<template>
  <div ref="field" class="painted-targets">
    <div class="painting" :style="{ '--art-aspect':aspect }">
      <button v-for="point in points" :key="point.id" type="button"
        :data-hotspot="point.id" :aria-label="point.label" :aria-pressed="active === point.id"
        :style="{ left: point.x + '%', top: point.y + '%', width: point.width + '%', height: point.height + '%' }"
        @click="$emit('select', point.id)">
        <slot :name="point.id"></slot>
        <span>{{ point.label }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.painted-targets { position:absolute; inset:0; container-type:size; pointer-events:none; overflow:clip; }
.painting { position:absolute; left:50%; top:50%; width:max(100cqw, calc(100cqh * var(--art-aspect)));
  height:max(100cqh, calc(100cqw / var(--art-aspect))); transform:translate(-50%,-50%); }
.painting button { position:absolute; transform:translate(-50%,-50%); min-width:32px; min-height:26px;
  border:0; padding:0; background:transparent; box-shadow:none; pointer-events:auto; }
.painted-targets .painting button:focus-visible { outline:none; }
.painting span { position:absolute; left:50%; bottom:0; transform:translate(-50%,65%); white-space:nowrap;
  visibility:hidden; background:#142a20ee; color:#fff1cc; padding:2px 6px; pointer-events:none; }
.painting button:is(:hover,:focus-visible) span { visibility:visible; }
.painting button:focus-visible span { text-decoration:underline; text-underline-offset:3px; }
</style>
