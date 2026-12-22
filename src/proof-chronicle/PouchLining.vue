<script setup lang="ts">
import { ref } from 'vue';
import ThreadDiagram from '../qi-cultivation/ThreadDiagram.vue';
defineProps<{ measured?:boolean }>();
const turned = ref(false);
</script>

<template>
  <div class="lining">
    <button type="button" :aria-expanded="turned" @click="turned = !turned">
      {{ turned ? '把囊口翻回去' : '沿着旧线结翻到里层' }}
    </button>
    <div v-if="turned" class="stitches">
      <p v-if="measured">囊底多了一道尺结。一丈二尺，药乡老梨树的树围。</p>
      <ThreadDiagram left-loose />
      <p>里层缝了个活结。小时候每逢晒药，阿禾总把一头留得长长的。</p>
      <p>「上回你扯那根绷紧的，我拿牙咬了半天。瞧，拎起垂下来的这一弯——开啦。」</p>
    </div>
  </div>
</template>

<style scoped>
.lining { margin:8px 0 12px; }
.stitches { padding:6px 14px; border:1px dashed #c9a876; background:#123730; color:#ffe8c1; }
.lining .stitches p { color:inherit; margin:4px 0; font-size:15px; }
</style>
