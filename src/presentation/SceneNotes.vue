<script setup lang="ts">
import { ref } from "vue";
defineProps<{ label: string; title?: string; group?: string }>();
const disclosure = ref<HTMLDetailsElement | HTMLDivElement>();
const sheet = ref<HTMLDialogElement>();
const open = ref(false);
function toggle() {
  if (disclosure.value instanceof HTMLDetailsElement && disclosure.value.open && sheet.value?.isConnected) sheet.value.showModal();
  else sheet.value?.close();
}
function closed() {
  open.value = false;
  if (disclosure.value instanceof HTMLDetailsElement) disclosure.value.open = false;
}
</script>
<template>
  <component
    :is="group ? 'details' : 'div'"
    :class="group ? 'notes-disclosure' : 'notes-trigger'"
    ref="disclosure"
    :name="group"
    @toggle.self="toggle"
  >
    <summary v-if="group" aria-haspopup="dialog">{{ label }}</summary>
    <button
      v-else
      class="inspect"
      type="button"
      aria-haspopup="dialog"
      @click="
        open = true;
        sheet?.showModal();
      "
    >
      {{ label }}
    </button>
    <dialog
      ref="sheet"
      :aria-label="title || label"
      class="sheet"
      @close="closed"
      @keydown.stop
      @click.self="sheet?.close()"
    >
      <section>
        <div>
          <strong>{{ title || label }}</strong
          ><button type="button" class="inspect" @click="sheet?.close()">
            返回 · Esc
          </button>
        </div>
        <slot v-if="open || group" />
      </section>
    </dialog>
  </component>
</template>
<style scoped>
.notes-trigger {
  display: contents;
}
summary {
  color: #f1d899;
  cursor: pointer;
  line-height: 1.45;
}
.inspect {
  background: #102824e6;
  color: #f4d9a2;
  font:
    15px/1.4 "Songti SC",
    serif;
  border: 1px solid #ae945e;
  padding: 5px 14px;
  border-radius: 4px;
  cursor: pointer;
}
.inspect:is(:hover, :focus-visible) {
  background: #efdaac;
  color: #152822;
}
.sheet {
  margin: auto;
  width: min(640px, 90vw);
  max-height: 76dvh;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  text-align:left;
  overflow-wrap:anywhere;
  padding: 0;
  background: #102824;
  color: #f6ecd4;
  border: 1px solid #c9ab75;
  font:
    max(17px, var(--scene-panel-text, 16px))/1.65 "Songti SC",
    serif;
}
.sheet::backdrop {
  background: #061614aa;
}
section {
  padding: 20px 24px;
}
section > div:first-child {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #ffdd96;
  font-size: 21px;
  border-bottom: 1px solid #e2c58666;
  padding-bottom: 10px;
  margin-bottom: 14px;
}
/* Inspector command grids can otherwise stretch the return control over the title. */
.sheet section > div:first-child > button.inspect {
  flex: none;
  width: max-content;
  margin: 0 0 0 12px;
  text-align: center;
}
section :slotted(p) {
  margin: 10px 0;
}
</style>
