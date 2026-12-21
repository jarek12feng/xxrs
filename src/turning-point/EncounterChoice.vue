<script setup lang="ts">
import { onMounted, ref } from "vue";
import type { Choice, encounter } from "./encounter";
import { blockRepeatedCommand } from "../scene2d/combat/command-focus";

defineProps<{ moment: NonNullable<ReturnType<typeof encounter>>; auto: boolean }>();
const emit = defineEmits<{ choose: [id: Choice]; pass: [] }>();
const panel = ref<HTMLDialogElement>();
onMounted(() => panel.value?.showModal());
</script>
<template>
  <dialog
    ref="panel"
    aria-labelledby="turning-title"
    @cancel.prevent="emit('pass')"
    @keydown.stop="blockRepeatedCommand"
  >
    <header>
      <img :src="'/art/items/' + moment.image + '.webp'" alt="" />
      <div>
        <h2 id="turning-title">{{ moment.title }}</h2>
        <p>{{ moment.cue }}</p>
      </div>
    </header>
    <div class="responses">
      <button
        v-for="o in moment.offers"
        :key="o.id"
        type="button"
        :disabled="!!o.error"
        @click="emit('choose', o.id)"
      >
        <strong>{{ o.label }}</strong>
        <span>{{ o.detail }}</span>
        <small
          ><template v-if="!o.error && o.source">{{ o.source }} · </template
          >{{ o.error || (o.cost ? "气势 " + moment.hp + " → " + (moment.hp - o.cost) : "不耗气势") }}</small
        >
      </button>
    </div>
    <footer>
      <span>只此一瞬 · 择一出手，不占回合</span>
      <button type="button" autofocus @click="emit('pass')">
        放过时机，继续{{ auto ? "自动斗法" : "交锋" }}
      </button>
    </footer>
  </dialog>
</template>
<style scoped>
dialog {
  position: fixed;
  inset: auto 0 max(3vh, 12px);
  width: min(760px, 94vw);
  max-height: 88vh;
  padding: 16px 20px;
  margin: 0 auto;
  box-sizing: border-box;
  overflow: auto;
  pointer-events: auto;
  color: #f7edd4;
  border: 1px solid #b7a06a;
  border-radius: 9px;
  background: linear-gradient(125deg, #112f2cfa, #0c2324fc);
  box-shadow:
    0 12px 32px #00171688,
    inset 0 0 0 4px #a78d4f24;
  text-align: left;
}
dialog::backdrop {
  background: linear-gradient(#0419160d, #04191638);
}
header,
footer {
  background: none;
  padding: 0;
  margin: 0;
  justify-content: flex-start;
  display: flex;
  align-items: center;
  gap: 12px;
}
header img {
  width: 56px;
  height: 56px;
  object-fit: contain;
}
h2,
p {
  margin: 0;
  line-height: 1.55;
}
h2 {
  font: 600 22px serif;
  color: #ffe0a2;
  margin-bottom: 4px;
}
.responses {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(195px, 100%), 1fr));
  gap: 10px;
  margin: 14px 0;
}
button {
  padding: 9px 12px;
  white-space: normal;
  line-height: 1.5;
  text-align: left;
  font: inherit;
  color: inherit;
  border: 1px solid #9d905f;
  border-radius: 5px;
  background: #264640;
  cursor: pointer;
}
.responses button {
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: 5px;
  line-height: 1.45;
}
strong {
  color: #ffe4a5;
  font-size: 1.1em;
}
button:disabled {
  background: #263837;
  color: #c3c9c1;
  cursor: default;
  border-color: #57665c;
}
button:disabled small {
  color: #ffc1a5;
}
button:is(:hover, :focus-visible):enabled {
  border-color: #ffdf98;
  background: #385b4e;
}
footer {
  justify-content: space-between;
  flex-wrap: wrap;
}
small,
footer {
  color: #e5cc94;
  font-size: 0.92em;
}
footer button {
  background: transparent;
  color: #f7edd4;
}
</style>
