<script setup lang="ts">
import { ref, watch } from "vue";
import { noteLimit, type PersonalNote } from "./personal-note";

const props = defineProps<{ note?: PersonalNote; busy?: boolean; editable: boolean }>();
const emit = defineEmits<{ write: [text: string] }>();
const editing = ref(false);
const draft = ref("");
watch(() => props.note, () => { editing.value = false; });
function edit() {
  draft.value = props.note?.text ?? "";
  editing.value = true;
}
</script>
<template>
  <section class="personal-note" aria-label="我的手记">
    <template v-if="editing">
      <form @submit.prevent="emit('write', draft.trim())">
        <label>我的手记<input v-model="draft" type="text" :maxlength="noteLimit" autocomplete="off"></label>
        <button :disabled="busy || !draft.trim() || draft.trim() === note?.text">记下</button>
        <button type="button" :disabled="busy" @click="editing=false">收笔</button>
      </form>
    </template>
    <template v-else>
      <template v-if="note">
        <small>我的手记 · 第 {{ note.month }} 月 · {{ note.place }}</small>
        <p>{{ note.text }}</p>
      </template>
      <button v-if="editable" :disabled="busy" @click="edit">{{ note ? '改写手记' : '给下次的自己留一句话' }}</button>
      <button v-if="editable && note" :disabled="busy" @click="emit('write', '')">划去此记</button>
    </template>
  </section>
</template>
<style scoped>
.personal-note { margin: 12px 0; }
.personal-note p { white-space:pre-wrap; overflow-wrap:anywhere; }
.personal-note label { display:grid; gap:6px; margin-bottom:8px; }
.personal-note input { padding:8px; }
.personal-note button + button { margin-left:8px; }
</style>
