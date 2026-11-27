<script setup lang="ts">
const props = defineProps<{ immediate?: boolean }>();
let folding: Animation | undefined;
function fold(panel: Element, done: () => void) {
  if (props.immediate || !panel.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    done();
    return;
  }
  folding = panel.animate([
    { clipPath: 'inset(-10px -10px -10px)', opacity: 1 },
    { clipPath: 'inset(-10px -10px 70%)', opacity: 0.95, offset: 0.65 },
    { clipPath: 'inset(-10px -10px 100%)', opacity: 0 },
  ], { duration: 260, easing: 'ease-in-out' });
  folding.onfinish = () => { folding = undefined; done(); };
}
function cancelFold() {
  // Cancellation rejects the Web Animations completion promise.
  folding?.finished?.catch(() => {});
  folding?.cancel();
  folding = undefined;
}
</script>

<template>
  <Transition :css="false" @leave="fold" @after-leave="cancelFold" @leave-cancelled="cancelFold">
    <slot />
  </Transition>
</template>
