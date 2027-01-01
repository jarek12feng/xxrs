<script setup lang="ts">
import { ref, watch } from "vue";
import type { State } from "../world";
import { rivals } from "./encounters";

const props = defineProps<{ game: State; locked: boolean }>();
const sheet = ref<HTMLDialogElement>();
const fight = ref<{ name: string; rounds: string[] }>();

// Offer an immediate shortcut only on a real finish. The saved 行迹 remains
// available after leaving this scene or reloading, including pre-reload turns.
watch(() => props.game, (after, before) => {
  fight.value = undefined;
  const prev = before.qiJourney.volume, next = after.qiJourney.volume;
  if (prev?.scene !== "duel" || !next || next.scene === "duel" ||
      before.life !== after.life || next.step !== prev.step + 1 ||
      next.turn !== prev.turn + 1 || after.status !== "alive") return;
  fight.value = {
    name: rivals[prev.foe][0],
    rounds: after.log.slice(0, next.turn).reverse().map(e => e.text),
  };
});
</script>

<template>
  <template v-if="fight">
    <button class="review" type="button" :disabled="locked" @click="sheet?.showModal()">回看交锋</button>
    <dialog ref="sheet" aria-labelledby="exchange-title" @keydown.stop>
      <header>
        <h2 id="exchange-title">与{{ fight.name }}交锋</h2>
        <button autofocus type="button" @click="sheet?.close()">收起</button>
      </header>
      <ol>
        <li v-for="(round, i) in fight.rounds" :key="i">
          <b>第 {{ i + 1 }} 合</b>
          <p>{{ round }}</p>
        </li>
      </ol>
    </dialog>
  </template>
</template>

<style scoped>
.review {
  font: inherit;
  font-size: 0.9em;
  padding: 0.15em 0.65em;
  color: #ffdf9c;
  background: #193731;
  border: 1px solid #a28c5b;
  border-radius: 4px;
  cursor: pointer;
}
.review:hover, .review:focus-visible { background: #34564a; outline: 1px solid #f8d999; }
dialog {
  width: min(39em, 92vw);
  max-height: 78vh;
  border: 1px solid #ab956b;
  border-radius: 6px;
  color: #fffae8;
  background: #102927;
  padding: 0 1.4em 1em;
  line-height: 1.75;
}
dialog::backdrop { background: #031513aa; }
header { position: sticky; top: 0; display: flex; align-items: center; justify-content: space-between; background: #102927; }
h2 { font-size: 1.2em; }
b, h2 { color: #ffdf9c; }
ol { list-style: none; padding: 0; margin: 0; }
li { border-top: 1px solid #bda47555; padding: 0.65em 0; }
p { margin: 0.15em 0; }
dialog button { background: #214844; color: inherit; border: 1px solid #bea77c; padding: 0.3em 0.85em; font: inherit; cursor: pointer; }
dialog button:focus-visible { outline: 2px solid #f8d999; }
</style>
