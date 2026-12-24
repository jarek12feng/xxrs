<script setup lang="ts">
import { ref } from "vue";
defineProps<{ label: string; title: string }>();
const sheet = ref<HTMLDialogElement>();
const open = ref(false);
</script>
<template>
  <button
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
    :aria-label="title"
    class="sheet"
    @close="open = false"
    @keydown.stop
    @click.self="sheet?.close()"
  >
    <section>
      <div>
        <strong>{{ title }}</strong
        ><button type="button" class="inspect" @click="sheet?.close()">
          返回 · Esc
        </button>
      </div>
      <slot v-if="open" />
    </section>
  </dialog>
</template>
<style scoped>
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
  padding: 0;
  background: #102824;
  color: #f6ecd4;
  border: 1px solid #c9ab75;
  font:
    17px/1.65 "Songti SC",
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
section :slotted(p) {
  margin: 10px 0;
}
</style>
