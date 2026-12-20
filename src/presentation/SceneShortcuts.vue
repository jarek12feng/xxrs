<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";

const props = defineProps<{ grouped: boolean; label: string; inline?: boolean }>();
const opened = ref(false);
const root = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();

function dismissOutside(event: Event) {
  if (!root.value?.contains(event.target as Node)) opened.value = false;
}
function close() {
  opened.value = false;
  trigger.value?.focus({ preventScroll: true });
}
function select(event: MouseEvent) {
  if ((event.target as Element).closest("button:enabled")) close();
}
function dismissKey(event: KeyboardEvent) {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    close();
  } else if (event.key.length === 1 && event.key !== " ") close();
}
function detach() {
  document.removeEventListener("pointerdown", dismissOutside, true);
  document.removeEventListener("focusin", dismissOutside, true);
  document.removeEventListener("keydown", dismissKey, true);
}
watch(() => props.grouped, () => { opened.value = false; });
watch(opened, active => {
  if (!active) return detach();
  document.addEventListener("pointerdown", dismissOutside, true);
  document.addEventListener("focusin", dismissOutside, true);
  document.addEventListener("keydown", dismissKey, true);
});
onBeforeUnmount(detach);
</script>

<template>
  <div v-if="grouped" ref="root" class="scene-shortcuts" :class="{ inline }">
    <button ref="trigger" type="button" :aria-expanded="opened" :aria-label="inline ? label : '切换行旅 · ' + label" @click="opened = !opened">
      <span v-show="!inline || !opened">{{ label }}</span><span aria-hidden="true" class="fold-mark"></span>
    </button>
    <div v-show="opened" class="shortcut-list" role="group" :aria-label="label" @click="select">
      <slot />
    </div>
  </div>
  <slot v-else />
</template>

<style scoped>
.scene-shortcuts { position: relative; flex: none; }
.scene-shortcuts > button { white-space: nowrap; height: 100%; }
.scene-shortcuts > button[aria-expanded=true] { background: #335949; border-color: #d6b779; }
.fold-mark {
  display: inline-block;
  width: 6px;
  height: 6px;
  margin: 0 2px 3px 11px;
  border: solid #dec48e;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}
.inline { display: flex; flex-direction: row-reverse; gap: 3px; }
.inline .fold-mark { transform: rotate(135deg); margin-bottom: 1px; }
.inline button[aria-expanded=true] .fold-mark { transform: rotate(-45deg); margin-left: 0; }
.shortcut-list {
  position: absolute;
  z-index: 3;
  top: calc(100% + 7px);
  left: 0;
  display: grid;
  gap: 4px;
  min-width: max(100%, 152px);
  width: max-content;
  padding: 6px;
  background: #0f2723;
  border: 1px solid #b89d67;
  border-radius: 6px;
  box-shadow: 0 6px 22px #06120fa8;
}
.inline .shortcut-list {
  position: static;
  display: flex;
  padding: 0;
  border: 0;
  min-width: 0;
  background: transparent;
  box-shadow: none;
}
.inline.scene-shortcuts .shortcut-list :slotted(button) {
  gap: 6px;
  padding: 6px 10px;
  background: #203d32;
  border-color: #bfa87599;
}
.scene-shortcuts .shortcut-list :slotted(button) {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  padding: 10px 13px;
  text-align: left;
  border-color: transparent;
}
.scene-shortcuts .shortcut-list :slotted(button:is(:hover,:focus-visible,[aria-pressed=true])) {
  border-color: #c6ab73;
  background: #2a4b3e;
}
</style>
