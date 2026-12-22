<script setup lang="ts">
import { ref, watch, onMounted } from "vue";
import { usePageVisible } from "./usePageVisible";
import { drawField, type FieldState } from "./realm-field";

const props = defineProps<FieldState & { playing:boolean }>();
const canvas = ref<HTMLCanvasElement>();
const visible = usePageVisible();
onMounted(() => {
  const surface = canvas.value;
  if (!surface || typeof CanvasRenderingContext2D === "undefined") return;
  const ctx = surface.getContext("2d");
  if (!ctx) return;
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  watch(() => [props.site, props.phase, props.playing, props.serial, props.progress, visible.value], (_, last, cleanup) => {
    let frame = 0, lastDraw = -100;
    const start = performance.now();
    // A resumed save has no new gesture. Only a fresh turn emits the pulse.
    const turn = !!last && last[3] !== props.serial && last[4] !== props.progress;
    const draw = (now: number) => {
      const live = visible.value && props.playing && !media.matches;
      if (now - lastDraw > 31) {
        lastDraw = now;
        drawField(ctx, props, live ? (now-start)/1000 : 0, live && turn);
      }
      if (live) frame = requestAnimationFrame(draw);
    };
    draw(start);
    cleanup(() => cancelAnimationFrame(frame));
  }, { immediate:true });
});
</script>
<template>
  <canvas class="realm-light" ref="canvas" width="1280" height="720" aria-hidden="true" :data-field="site"/>
</template>
<style scoped>
.realm-light {position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen}
</style>
