<script setup lang="ts">
defineProps<{ image: string }>();
</script>

<template>
  <span class="field-desk prop-art" aria-hidden="true"><img :src="image" alt="" /></span>
</template>

<style scoped>
.field-desk { position:relative; display:block; width:clamp(50px,6.7vw,88px); aspect-ratio:1.55; filter:drop-shadow(0 3px 2px #241c1677); }
.field-desk::before { content:""; position:absolute; left:8%; right:6%; bottom:1%; height:47%; border-inline:4px solid #493722; transform:skewX(-3deg); }
.field-desk::after { content:""; position:absolute; left:1%; right:0; bottom:40%; height:16%; background:linear-gradient(172deg,#9b7751,#725236 68%,#4a3524 72%); border-bottom:2px solid #402c1d; transform:skewX(-13deg); }
.field-desk img { position:absolute; z-index:1; bottom:44%; left:18%; width:65%; height:56%; object-fit:contain; transform:rotate(-8deg) scaleY(.68); transform-origin:center bottom; }
</style>
