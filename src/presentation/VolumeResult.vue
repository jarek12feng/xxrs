<script setup lang="ts">
import { onMounted, ref } from "vue";
import type { VolumeResultData } from "./volume-result";
defineProps<{ result: VolumeResultData }>();
const emit = defineEmits<{ done: [] }>();
const sheet = ref<HTMLDialogElement>();
onMounted(() => sheet.value?.showModal());
function blockRepeat(event: KeyboardEvent) {
  if (event.repeat && ["Enter", " ", "Escape"].includes(event.key))
    event.preventDefault();
}
function done() {
  sheet.value?.close();
  emit("done");
}
</script>
<template>
  <Teleport to="body">
    <dialog
      ref="sheet"
      class="volume-result"
      :data-outcome="result.kind"
      :style="{ '--place': 'url(' + result.image + ')' }"
      aria-labelledby="volume-outcome"
      :data-held="
        (!result.destination &&
          (result.kind === 'win' || result.kind === 'loss')) ||
        undefined
      "
      @keydown.stop="blockRepeat"
      @keydown.esc.prevent="!$event.repeat && done()"
      @cancel.prevent="done"
    >
      <section>
        <small>{{ result.title }}　{{ result.rounds }}</small>
        <h2 id="volume-outcome">{{ result.heading }}</h2>
        <strong v-if="result.gain">{{ result.gain }}</strong>
        <p>{{ result.body }}</p>
        <details v-if="result.detail">
          <summary>查看末招</summary>
          <p>{{ result.detail }}</p>
        </details>
        <button autofocus data-continue @click="done">
          继续<span v-if="result.destination"> · {{ result.destination }}</span>
        </button>
      </section>
    </dialog>
  </Teleport>
</template>
<style scoped>
.volume-result {
  padding: 0;
  border: none;
  max-width: none;
  max-height: none;
  width: 100%;
  height: 100%;
  margin: auto;
  background:
    linear-gradient(#03151466, #061515ad),
    var(--place) center/cover;
  color: #fff6de;
  font:
    clamp(17px, 1.25vw, 24px)/1.7 "SimSun",
    serif;
}
.volume-result[open] {
  display: grid;
  place-items: center;
}
.volume-result::backdrop {
  background: #071c1b;
}
.volume-result[data-held] {
  background: transparent;
  place-items: end center;
  padding-bottom: 2vh;
  box-sizing: border-box;
}
.volume-result[data-held]::backdrop {
  background: linear-gradient(#02111118, #02111155 62%, #021111cc);
}
.volume-result[data-held] section {
  width: min(54em, 94vw);
  padding: 0.65em 1.3em;
  line-height: 1.45;
  max-height: 56vh;
}
.volume-result[data-held] h2 {
  display: inline-block;
  margin: 0 0.65em;
  font-size: 1.4em;
  vertical-align: middle;
}
.volume-result[data-held] strong {
  padding: 0.22em 0;
  margin: 0.3em 0;
}
.volume-result[data-held] p {
  margin: 0.35em 0;
  text-align: center;
}
.volume-result[data-held] button {
  margin: 0.2em 0;
  padding: 0.24em 2.2em;
}
section {
  box-sizing: border-box;
  width: min(34em, 92vw);
  max-height: 90vh;
  overflow: auto;
  background: #092523f5;
  border: 1px solid #c89e62;
  box-shadow: 0 16px 60px #001917a8;
  padding: 1.3em 2em;
  text-align: center;
}
small,
summary {
  color: #e0cd9c;
}
h2 {
  margin: 0.18em auto;
  color: #ffde94;
  line-height: 1.35;
}
[data-outcome="loss"] h2 {
  color: #ffb597;
}
strong {
  display: block;
  border-block: 1px solid #dcc38055;
  padding: 0.5em 0;
  margin: 0.65em 0;
  color: #ffdf9c;
}
p {
  text-align: left;
  white-space: pre-line;
  margin: 0.8em 0;
}
summary,
button {
  cursor: pointer;
}
button {
  font: inherit;
  color: #fff0c9;
  background: #344939;
  border: 1px solid #e3c277;
  border-radius: 4px;
  padding: 0.42em 1.5em;
  margin-top: 0.45em;
}
button:hover,
button:focus-visible,
summary:focus-visible {
  outline: 2px solid #f0ce80;
  outline-offset: 3px;
}
@media (prefers-reduced-motion: no-preference) {
  section {
    animation: settle 0.2s ease-out;
  }
}
@keyframes settle {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
</style>
