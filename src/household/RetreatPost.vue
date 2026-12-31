<script setup lang="ts">
import { computed, ref, nextTick } from "vue";
import type { keepsakes } from "./keepsakes";
const props = defineProps<{
  mail: ReturnType<typeof keepsakes>;
  hall: boolean;
}>();
defineEmits<{ hall: [] }>();
const chosen = ref(-1);
const letter = computed(() => props.mail[chosen.value]);
const sheet = ref<HTMLElement>();
let sender: HTMLElement | null;
async function open(i: number, event: Event) {
  sender = event.currentTarget as HTMLElement;
  chosen.value = i;
  await nextTick();
  sheet.value?.focus();
}
function close() {
  chosen.value = -1;
  sender?.focus();
}
</script>
<template>
  <section class="post" aria-label="出关时的旧物" @keydown.esc.stop="close">
    <button
      v-for="(item, i) in mail"
      :key="item.title"
      :data-letter="i"
      @click="open(i, $event)"
    >
      <img :src="'/art/' + item.art + '.webp'" alt="" />
      <span>{{ item.title }}</span>
    </button>
    <article v-if="letter" ref="sheet" tabindex="-1">
      <b>{{ letter.title }}　·　第 {{ letter.month }} 月</b>
      <p>{{ letter.text }}</p>
      <button v-if="letter.school && hall" @click="$emit('hall')">
        回师门看旧课
      </button>
      <button @click="close">收好，继续修行</button>
    </article>
  </section>
</template>
<style scoped>
.post {
  position: absolute;
  inset: 30% 0 21%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  pointer-events: none;
  z-index: 3;
}
button {
  font: inherit;
  color: #ffe5a4;
  cursor: pointer;
  pointer-events: auto;
  border: none;
  background: none;
}
button:hover,
button:focus-visible {
  outline: 1px solid #ffe6a7;
  filter: brightness(1.25);
}
img {
  display: block;
  object-fit: contain;
  height: 11vh;
  width: 100%;
  filter: drop-shadow(0 0 12px #ffd984aa);
}
span,
article button {
  padding: 0.3em 0.65em;
  background: #132c2aef;
  border: 1px solid #b09b6c;
  border-radius: 3px;
}
article {
  position: absolute;
  background: #0d2424fa;
  width: 72%;
  padding: 1em 1.4em;
  pointer-events: auto;
  border: 1px solid #dcbd89;
  text-align: center;
  max-height: 100%;
  overflow: auto;
}
article button {
  margin: 0.2em;
}
p {
  text-align: left;
  margin: 0.75em 0;
}
b {
  color: #ffdf93;
}
article:focus {
  outline: none;
}
</style>
