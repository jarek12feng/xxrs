<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import type { VolumeResultData } from "./volume-result";
const props = defineProps<{ result: VolumeResultData }>();
const story = computed(() => {
  const { departure, gain, body } = props.result;
  return departure && gain.startsWith("闭关 ")
    ? body.replace(/^收功出关，已过[^。]+。\s*/, "") : body;
});
const emit = defineEmits<{ done: [] }>();
const sheet = ref<HTMLDialogElement>();
onMounted(() => sheet.value?.showModal());
function blockRepeat(event: KeyboardEvent) {
  if (event.repeat && ["Enter", " ", "Escape"].includes(event.key))
    event.preventDefault();
}
let leaving = false;
async function done() {
  const dialog = sheet.value;
  if (!dialog || leaving) return;
  leaving = true;
  const card = dialog.querySelector("section");
  if (card?.animate && !document.hidden && window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches) {
    // Keep the modal active while its card recedes, so another Enter or
    // a double click cannot choose the first action in the next scene.
    const fade = card.animate([{ opacity: 0, translate: "0 4px" }], {
      duration: 140, easing: "ease-in", fill: "forwards",
    });
    await fade.finished.catch(() => {});
    if (sheet.value !== dialog) return;
  }
  dialog.close();
  emit("done");
}
</script>
<template>
  <Teleport to="body">
    <dialog
      ref="sheet"
      class="volume-result"
      :class="{ retreat: !!result.departure, visit: !!result.visitor }"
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
      <img v-if="result.hero" class="returning" :src="result.hero" alt="" />
      <img v-if="result.visitor" class="visitor" :class="{ flip: result.visitor.mirror }" :src="result.visitor.src" alt="" />
      <section>
        <small v-if="!result.departure">{{ result.title }}　{{ result.rounds }}</small>
        <h2 id="volume-outcome">{{ result.heading }}</h2>
        <strong v-if="result.gain">{{ result.gain }}</strong>
        <p v-if="story">{{ story }}</p>
        <p v-if="result.departure" class="omen">{{ result.departure[0] }}</p>
        <details v-if="result.detail">
          <summary>查看末招</summary>
          <p>{{ result.detail }}</p>
        </details>
        <button autofocus data-continue @click="done">
          <template v-if="result.departure">{{ result.departure[1] }}</template>
          <template v-else-if="result.returnLabel">{{ result.returnLabel }}</template>
          <template v-else>继续<span v-if="result.destination"> · {{ result.destination }}</span></template>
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
.retreat[open] {
  background:linear-gradient(90deg,#0315141a,#031514b8),var(--place) center/cover;
  grid-template-columns:45% 55%;
}
.returning {
  width:70%;
  height:53vh;
  object-fit:contain;
  object-position:bottom;
  align-self:end;
  margin:0 0 11vh 34%;
  filter:drop-shadow(1px 5px 4px #02161799);
}
.retreat section { width:min(34em,94%); background:#092523e6; }
.retreat .omen { color:#ffe3a1; }
.visit[open] {
  background:linear-gradient(90deg,#03151499,#03151420),var(--place) center/cover;
  grid-template-columns:55% 45%;
}
.visitor {
  grid-column:2;
  grid-row:1;
  width:86%;
  height:56vh;
  object-fit:contain;
  object-position:bottom;
  margin:0 25% 10vh 0;
  align-self:end;
  filter:drop-shadow(1px 5px 4px #02161799);
}
.visitor.flip { transform:scaleX(-1) }
.visit section { grid-column:1; grid-row:1; width:min(34em,94%); background:#092523e6; }
@media (max-width:850px) {
  .visit[open] { grid-template-columns:1fr; grid-template-rows:minmax(0,1fr) auto; }
  .visitor { grid-column:1; height:100%; max-height:38vh; margin:0 }
  .visit section { grid-row:2; max-height:60dvh; padding:.6em 1em; margin-bottom:2vh; font-size:15px }
  .retreat[open] { grid-template-columns:1fr; grid-template-rows:minmax(0,1fr) auto; }
  .retreat section { max-height:65dvh; padding: .6em 1em; margin-bottom:2vh; font-size:15px }
  .returning { height:100%; max-height:40vh; margin:0 }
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
  .volume-result:not([data-held])[open] { animation: arrive .26s ease-out both; }
  section {
    animation: settle .3s ease-out both;
  }
}
@keyframes arrive { from { opacity:0 } }
@keyframes settle {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
</style>
