<script setup lang="ts">
import { computed, ref, nextTick } from "vue";
import type { Choice } from "./actions";
const props = defineProps<{
  choices: Omit<Choice, "run">[];
  forge: boolean;
  locked: boolean;
}>();
defineEmits<{ take: [id: string] }>();
const items = computed(() =>
  props.choices.filter((a) =>
    (props.forge ? ["sword", "vial"] : ["blade", "spring", "breath"]).includes(
      a.id,
    ),
  ),
);
const chosen = ref("");
const item = computed(() => items.value.find((a) => a.id === chosen.value));
const read = ref<HTMLElement>();
let origin: HTMLElement | null;
async function inspect(id: string, event: Event) {
  origin = event.currentTarget as HTMLElement;
  chosen.value = id;
  await nextTick();
  read.value?.focus();
}
function close() {
  chosen.value = "";
  origin?.focus();
}
const examples: Record<string, string> = {
  blade: "你照图追了一剑。剑尖够到了落叶，胸前却露出一片空门。",
  spring: "你拈下一叶含在舌底。掌心的伤口不再疼了，草叶也枯了。",
  breath: "你守住第一口气。风揭起书角，一道气刃沿着虚影追了出去。",
};
</script>
<template>
  <div class="objects" :class="{ forge }" @keydown.esc.stop="close">
    <button
      v-for="a in items"
      :key="a.id"
      :data-examine="a.id"
      @click="inspect(a.id, $event)"
      :aria-expanded="chosen === a.id"
    >
      <img
        :src="'/art/items/' + (forge ? '' : 'manual-') + a.id + '.webp'"
        alt=""
      />
      <span>{{ forge ? a.text.slice(1) : a.text }}</span>
    </button>
    <article v-if="item" ref="read" tabindex="-1" aria-live="polite">
      <p v-if="!forge">{{ examples[item.id] }}</p>
      <p>{{ item.hint }}</p>
      <button @click="close">再看一看</button>
      <button
        :disabled="locked || !!item.blocked"
        @click="$emit('take', item.id)"
      >
        {{ item.blocked || (forge ? item.text : "主修" + item.text) }}
      </button>
    </article>
  </div>
</template>
<style scoped>
.objects {
  position: absolute;
  inset: 0;
  display: flex;
  justify-content: center;
  align-items: end;
  padding: 0 0 23vh 9%;
  pointer-events: none;
  gap: 0.45vw;
  z-index: 2;
}
.objects.forge {
  padding: 0 49% 24vh 0;
}
button {
  pointer-events: auto;
  cursor: pointer;
  font: inherit;
  background: none;
  border: none;
  padding: 0;
  color: #ffefc4;
}
img {
  display: block;
  object-fit: contain;
  height: 11vh;
  width: 100%;
  max-width: 6vw;
  filter: drop-shadow(0 4px 4px #251418);
}
span {
  padding: 0.2em 0.36em;
  font-size: 0.87em;
  white-space: nowrap;
  background: #0c2628e6;
}
article {
  position: absolute;
  bottom: 18%;
  left: 15%;
  width: 70%;
  box-sizing: border-box;
  pointer-events: auto;
  padding: 1em;
  background: #0a2322f5;
  border: 1px solid #bd9c5f;
  text-align: center;
  max-height: 52%;
  overflow: auto;
}
article:focus {
  outline: none;
}
article button {
  margin: 0.3em;
  padding: 0.35em 0.8em;
  border: 1px solid #b99668;
  background: #15413e;
}
article button:disabled {
  opacity: 0.7;
}
button:hover,
button:focus-visible {
  outline: 1px solid #fcce88;
  filter: brightness(1.25);
}
p {
  margin: 0.2em 0 0.7em;
}
</style>
