<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import type { Choice } from "./actions";
const props = defineProps<{
  choice: Omit<Choice, "run">;
  school: string;
  title: string;
  locked: boolean;
}>();
defineEmits<{ take: [id: string] }>();
const open = ref(false);
const book = ref<HTMLButtonElement>();
const confirm = ref<HTMLButtonElement>();
const close = ref<HTMLButtonElement>();
async function toggle(show: boolean) {
  open.value = show;
  await nextTick();
  (show ? props.choice.blocked ? close : confirm : book).value?.focus();
}
watch(() => props.choice, () => { open.value = false; });
function dismiss(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null))
    open.value = false;
}
</script>
<template>
  <div class="desk" @focusout="dismiss" @keydown.esc.stop.prevent="toggle(false)">
    <button class="book" ref="book" :disabled="locked" :aria-expanded="open"
      :aria-label="'翻看' + title" @click="toggle(!open)">
      <img :src="'/art/items/manual-' + school + '.webp'" alt="" />
      <span v-if="!open">{{ title }}</span>
    </button>
    <section v-if="open" class="leaf" :aria-label="title">
      <strong v-if="choice.id !== 'learn'">{{ title }}</strong>
      <p id="practice-price">{{ choice.hint }} {{ choice.blocked }}</p>
      <button ref="confirm" :disabled="locked || !!choice.blocked" aria-describedby="practice-price"
        @click="$emit('take', choice.id)">{{ choice.text }}</button>
      <button ref="close" @click="toggle(false)">合卷</button>
    </section>
  </div>
</template>
<style scoped>
.desk {
  position:absolute; left:20.5%; bottom:36%; width:12%; height:9%;
  display:grid; place-items:center;
}
button {
  background:#17403b; color:#ffefc6; font:inherit; cursor:pointer;
  border:1px solid #b69e6f; padding:.26em .6em;
}
button:is(:focus-visible,:hover):enabled { outline:2px solid #ffdf97; }
button:disabled {opacity:.7; cursor:default}
.book {
  position:absolute; inset:0; border:0; padding:0; background:none;
}
img {
  width:100%; height:100%; object-fit:contain;
  transform:perspective(12em) rotateX(63deg) rotateZ(-35deg) scale(1.55);
  filter:drop-shadow(0 5px 2px #301c12b3);
}
span {
  position:absolute; bottom:110%; left:50%; translate:-50% 0;
  white-space:nowrap; background:#102726eb; font-size:.87em;
  padding:.1em .62em; border-block:1px solid #dac086ad;
}
.leaf {
  position:absolute; bottom:112%; width:min(33vw,23em);
  background:#0d2423f7; border:1px solid #ccae73; color:#fff4dd;
  text-align:center; padding:.75em; box-shadow:0 .55em 1.6em #06110f57;
  max-height:30vh; overflow:auto;
}
strong {color:#ffda87; letter-spacing:.15em}
p {margin:.3em 0 .6em; font-size:.92em}
.leaf button + button {margin-left:.5em; background:transparent}
@media (max-width:850px) {
  .leaf {width:52vw; max-height:18vh}
}
</style>
