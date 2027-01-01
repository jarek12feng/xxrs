<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ d: string; width: number; tone?: "hemp" | "red" | "jade"; fray?: "start" | "end" }>();
const colors = computed(() => ({
  hemp: ["#6a472d", "#b18a58", "#e4bf86"],
  red: ["#78281e", "#ca5135", "#ff9860"],
  jade: ["#294337", "#74a68a", "#c9ebc5"],
})[props.tone ?? "hemp"]);

// Lay the twists across the local tangent, even where the rope curls back on itself.
// Only the geometry changes the weave. Sway and recoil move the whole group.
const weave = computed(() => {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", props.d);
  if (!path.getTotalLength) return;
  const length = path.getTotalLength();
  const w = props.width;
  const count = Math.max(1, Math.round(length / (w * .64)));
  let seams = "", glints = "";
  for (let i = 0; i < count; i++) {
    const at = (i + .5) * length / count;
    const a = path.getPointAtLength(at - .18 * w);
    const b = path.getPointAtLength(at + .18 * w);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const dx = w * Math.cos(angle), dy = w * Math.sin(angle);
    const point = (x: number, y: number) =>
      [(a.x + b.x) / 2 + dx * x - dy * y, (a.y + b.y) / 2 + dy * x + dx * y]
        .map(n => n.toFixed(1)).join(" ");
    seams += `M${point(-.29, .43)}Q${point(-.19, -.16)} ${point(.29, -.43)}`;
    glints += `M${point(-.01, .17)}Q${point(.12, -.19)} ${point(.39, -.29)}`;
  }
  const start = props.fray === "start";
  const tip = path.getPointAtLength(start ? 0 : length);
  const inner = path.getPointAtLength(start ? w : length - w);
  const angle = Math.atan2(tip.y - inner.y, tip.x - inner.x) * 180 / Math.PI;
  return { seams, glints, end: `translate(${tip.x} ${tip.y}) rotate(${angle}) scale(${w / 10})` };
});
</script>

<template>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="d" :stroke-width="width * 1.13" stroke="#21150f" />
    <path :d="d" :stroke-width="width * .94" :stroke="colors[0]" />
    <path :d="d" :stroke-width="width * .67" :transform="`translate(0 ${-width * .11})`"
      :stroke="colors[1]" />
    <path :d="d" :stroke-width="width * .21" :transform="`translate(0 ${-width * .28})`"
      :stroke="colors[2]" />
    <template v-if="weave">
      <path :d="weave.seams" :stroke-width="width * .17" stroke="#361e10" opacity=".8" />
      <path :d="weave.glints" :stroke-width="width * .11" stroke="#ffe2ac" opacity=".65" />
      <g v-if="fray" :transform="weave.end">
        <path fill="#805434" d="M-3-4Q6-2 15-8L10-3 21-2 9 1 16 6 7 4 9 9-3 4Z" />
        <path stroke="#d5ad76" stroke-width="1.6" d="M-2-3Q9-2 17-9M1-1Q8-3 18-1M2 1Q11 2 15 6M1 3L9 9" />
        <path stroke="#f8d59b" stroke-width=".8" d="M4-3L10-7 14-7M9-1Q14 0 21-3M4 1L16 3 20 7M7 4L11 10" />
      </g>
    </template>
  </g>
</template>
