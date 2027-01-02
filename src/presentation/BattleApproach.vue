<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

const props = defineProps<{
  scene: { from: string; to: string; sign: string };
}>();
const emit = defineEmits<{ done: [] }>();
const field = ref<HTMLButtonElement>();
let timer: ReturnType<typeof setTimeout>;
let closed = false;
function finish() {
  if (closed) return;
  closed = true;
  emit("done");
}
onMounted(() => {
  field.value?.focus({ preventScroll: true });
  timer = setTimeout(finish, 2300);
});
onUnmounted(() => clearTimeout(timer));
</script>
<template>
  <button
    ref="field"
    type="button"
    class="approach"
    :style="{ backgroundImage: 'url(' + props.scene.to + ')' }"
    @click="finish"
    @keydown.esc.stop.prevent="!$event.repeat && finish()"
    @keydown.enter.stop="$event.repeat && $event.preventDefault()"
    @keydown.space.stop="$event.repeat && $event.preventDefault()"
  >
    <i :style="{ backgroundImage: 'url(' + scene.from + ')' }"></i>
    <span>{{ scene.sign }}</span>
    <small>跳过</small>
  </button>
</template>
<style scoped>
.approach,
i {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: #0d201c center / cover no-repeat;
}
.approach {
  border: 0;
  padding: 0;
  cursor: pointer;
  color: #fff5d8;
}
i {
  animation: dissolve 0.65s ease-in-out both;
}
span {
  position: absolute;
  inset: auto 0 0;
  padding: 12vh 8vw 10vh;
  background: linear-gradient(transparent, #031411cc 65%, #041310ee);
  font:
    clamp(18px, 1.65vw, 32px)/1.7 "SimSun",
    serif;
  text-shadow: 0 2px 4px #000;
  animation: sign 2.3s both;
}
small {
  position: absolute;
  bottom: 3vh;
  right: 3vw;
  font-size: 16px;
  color: #f0deb2;
}
.approach:focus-visible small {
  text-decoration: underline;
}
@keyframes dissolve {
  to {
    opacity: 0;
  }
}
@keyframes sign {
  0%,
  100% {
    opacity: 0;
  }
  20%,
  89% {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  i {
    display: none;
  }
  span {
    animation: none;
  }
}
</style>
