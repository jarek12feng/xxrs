<script setup lang="ts">
import type { Road } from "../road";
defineProps<{ obstacle: Road["obstacle"]; marks: boolean }>();
</script>

<template>
  <div class="pass-weather" :data-wind="obstacle" aria-hidden="true">
    <i class="bank"></i><i class="drift"></i>
    <span v-if="marks" class="notches"><i></i><i></i><i></i></span>
  </div>
</template>

<style scoped>
.pass-weather { position:absolute; inset:0; overflow:hidden; }
.bank,.drift { position:absolute; pointer-events:none; }
.bank { left:32%; top:34%; width:43%; height:21%; opacity:.27; background:radial-gradient(ellipse,#e7e9e1bb,transparent 68%); animation:mountain-mist 11s ease-in-out infinite alternate; }
.drift { left:29%; top:57%; width:25%; height:3px; background:linear-gradient(90deg,transparent,#ede0b3bb 45%,transparent); filter:blur(1px); transform:rotate(-7deg); animation:crosswind 4s ease-out infinite; }
[data-wind="mist"] .bank { opacity:.83; height:30%; }
[data-wind="mist"] .drift { opacity:.35; }
[data-wind="gale"] .drift { height:5px; animation-duration:1.8s; }
.notches { position:absolute; left:var(--wind-marks-x,49%); top:var(--wind-marks-y,52%); display:flex; gap:4px; transform:rotate(13deg); }
.notches i { width:2px; height:clamp(5px,1vw,14px); transform:skew(-22deg); background:#594b3d; box-shadow:1px 0 1px #e1d1aa; }
@keyframes mountain-mist { from{transform:translateX(-12%)} to{transform:translateX(10%)} }
@keyframes crosswind { 0%{opacity:0;transform:translate(-25%,8px) rotate(-7deg)} 38%{opacity:.65} 78%,100%{opacity:0;transform:translate(45%,-7px) rotate(-7deg)} }
@media(prefers-reduced-motion:reduce){.bank,.drift{animation:none}}
</style>
