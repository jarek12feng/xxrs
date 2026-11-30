<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

interface DisplayControls {
  getFullscreen(): Promise<boolean>;
  setFullscreen(value: boolean): Promise<void>;
  onFullscreenChange(callback: (value: boolean) => void): () => void;
}

const controls = (window as Window & { xxrsDisplay?: DisplayControls }).xxrsDisplay;
const fullscreen = ref<boolean>();
let unsubscribe: (() => void) | undefined;
onMounted(() => {
  if (!controls) return;
  let changed = false;
  unsubscribe = controls.onFullscreenChange(value => { changed = true; fullscreen.value = value; });
  void controls.getFullscreen().then(value => { if (unsubscribe && !changed) fullscreen.value = value; }).catch(() => undefined);
});
onUnmounted(() => { unsubscribe?.(); unsubscribe = undefined; });
function toggle() {
  if (controls && fullscreen.value !== undefined) void controls.setFullscreen(!fullscreen.value).catch(() => undefined);
}
</script>

<template>
  <p v-if="controls">
    <button v-if="fullscreen !== undefined" type="button" @click="toggle">
      {{ fullscreen ? "切换为窗口" : "进入全屏" }}
    </button>
    <span> F11 切换全屏和窗口</span>
  </p>
</template>
