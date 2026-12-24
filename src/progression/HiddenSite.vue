<script setup lang="ts">
import { computed, ref } from "vue";
import { hiddenSite, type SeekCommand } from "./hidden-sites";
import type { State } from "../world";
const props = defineProps<{ game: State; busy: boolean; inline?: boolean }>();
const emit = defineEmits<{ act: [c: Omit<SeekCommand, "id">] }>();
const dialog = ref<HTMLDialogElement>();
const points = ref<number[]>([]);
const q = computed(() => hiddenSite(props.game));
const seen = ref<number>();
function show() {
  points.value = [];
  seen.value = undefined;
  dialog.value?.showModal();
}
function pick(i: number) {
  const a = points.value;
  seen.value = i;
  if (a.includes(i)) a.splice(a.indexOf(i), 1);
  else if (q.value) {
    if (a.length === q.value.count) a.shift();
    a.push(i);
  }
}
function take(route: SeekCommand["route"]) {
  const a = q.value;
  if (!a || !a.valid(points.value) || props.busy) return;
  dialog.value?.close();
  emit("act", {
    type: "seekSite",
    site: a.key,
    points: [...points.value],
    route,
  });
}
</script>
<template>
  <button
    v-if="q"
    class="trail"
    :class="{ inline }"
    :disabled="busy"
    @click.stop="show"
  >
    探幽 · {{ q.name
    }}<template v-if="inline"
      >　{{ q.months }} 月 · {{ game.realm === 2 ? "丹元" : "修为" }}最高 +{{
        q.gain("drink")
      }}　›</template
    >
  </button>
  <Teleport to="body"
    ><dialog
      ref="dialog"
      class="hidden-site"
      aria-label="秘境探幽"
      @click.stop
      @keydown.stop
    >
      <section
        v-if="q"
        :style="{ backgroundImage: 'url(/art/' + q.art + '.webp)' }"
      >
        <header>
          <button style="float: right" @click="dialog?.close()">
            收念 · 不耗时</button
          ><b>{{ q.name }}　·　{{ q.technique[0] }}</b>
          <p>{{ q.clue }}</p>
        </header>
        <button
          v-for="(name, i) in q.signs"
          :key="name"
          class="mark"
          :style="{ left: [21, 50, 79][i] + '%', top: [48, 35, 55][i] + '%' }"
          :aria-pressed="points.includes(i)"
          @click="pick(i)"
        >
          {{ points.includes(i) ? points.indexOf(i) + 1 + " · " : ""
          }}{{ name }}
        </button>
        <div class="decision">
          <p>
            {{
              seen === undefined
                ? "以神识探查三处。再点同处可撤回。"
                : q.reads[seen]
            }}
          </p>
          <div class="actions">
            <div>
              <b>{{ q.technique[1] }}</b>
              <small
                >{{ q.previous ? q.previous + "引路 · " : ""
                }}{{ q.focus ? "定神珠护持 · " : "" }}走通 {{ q.months }} 月 ·
                误入 1 月</small
              >
            </div>
            <button :disabled="busy || !q.valid(points)" @click="take('keep')">
              留下{{ q.gift }} · {{ game.realm === 2 ? "丹元" : "修为" }} +{{
                q.gain("keep")
              }}<small
                >{{ q.benefit }} ·
                {{ q.key === "husk" ? "神游省一月" : "探幽省时" }}</small
              >
            </button>
            <button :disabled="busy || !q.valid(points)" @click="take('drink')">
              当场炼化 · {{ game.realm === 2 ? "丹元" : "修为" }} +{{
                q.gain("drink")
              }}<small>不留引路之物</small>
            </button>
          </div>
        </div>
      </section>
    </dialog></Teleport
  >
</template>
<style scoped>
.trail,
.hidden-site button {
  background: #0c2928ec;
  color: #ffe5a4;
  cursor: pointer;
  border: 1px solid #caaf77;
  border-radius: 4px;
  font: inherit;
  padding: 0.5em 1em;
}
.trail {
  position: absolute;
  left: 14%;
  top: 31%;
  pointer-events: auto;
  z-index: 5;
}
.trail.inline {
  position: static;
  width: 100%;
  margin-bottom: 0.45em;
  text-align: left;
}
.trail.result {
  max-width: 40%;
  line-height: 1.6;
  text-align: left;
}
.hidden-site {
  width: min(92vw, 160vh);
  aspect-ratio: 16/9;
  background: #112529;
  border: 1px solid #c9ae70;
  padding: 0;
  color: #fff3cc;
  font-size: clamp(14px, 1.32vw, 24px);
}
.hidden-site::backdrop {
  background: #011413d9;
}
section {
  position: absolute;
  inset: 0;
  background: center/cover;
}
header,
.decision {
  position: absolute;
  left: 0;
  right: 0;
  padding: 2% 3%;
  background: linear-gradient(#071c1efd, #081e20bd, transparent);
  text-shadow: 1px 2px 4px black;
}
header b {
  font-size: 1.32em;
}
p {
  margin: 0.6em 0;
}
.decision {
  bottom: 0;
  background: #081e20ed;
}
.decision p {
  margin: 0 0 0.7em;
  color: #ffdf91;
}
.mark {
  position: absolute;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 24px #fff7b47a;
}
.hidden-site button[aria-pressed="true"] {
  background: #f7df96;
  color: #182d2a;
}
.actions {
  display: flex;
  gap: 1em;
  align-items: center;
  flex-wrap: wrap;
}
.actions > div {
  flex: 1;
  min-width: 15em;
}
small {
  display: block;
  margin-top: 0.3em;
  color: #dceada;
}
button:disabled {
  opacity: 0.68;
  cursor: default;
}
</style>
