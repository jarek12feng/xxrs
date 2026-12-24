<script setup lang="ts">
import { computed, ref } from "vue";
import type { State } from "../world";
import { keepsake } from "./keepsakes";
import { acquaintances } from "./people";

const props = defineProps<{ game: State; recent?: string[] }>();
const open = ref(false);
const selection = ref("");
const people = computed(() => (open.value ? acquaintances(props.game) : []));
const current = computed(
  () =>
    people.value.find((row) => row.name === selection.value) ??
    props.recent?.map(name => people.value.find(row => row.name === name)).find(Boolean) ??
    people.value[0],
);
const object = computed(() => current.value && keepsake(props.game, current.value.name));
</script>

<template>
  <details
    class="yearbook"
    :class="{ paper: recent }"
    @toggle="open = ($event.target as HTMLDetailsElement).open"
  >
    <summary>
      {{ recent ? "看看故人今昔" : "故人今昔" }} · 离乡{{
        game.month >= 12
          ? Math.floor(game.month / 12) + "年"
          : game.month + "个月"
      }}
    </summary>
    <template v-if="open">
      <div class="names" role="group" aria-label="故人名录">
        <button
          v-for="row in people"
          :key="row.name"
          :aria-pressed="row === current"
          @click="selection = row.name"
        >
          {{ row.name }}<small v-if="recent?.includes(row.name)"> · 近讯</small>
        </button>
      </div>
      <article v-if="current" aria-live="polite">
        <strong>{{ current.name }} · {{ current.status }}</strong>
        <p v-if="current.name !== '阿禾' || !recent?.includes(current.name)">{{ current.trace }}</p>
        <p v-else-if="!object">药囊里层，青线绕开了那个绣歪的「禾」字。</p>
        <details v-if="object" :key="current.name" class="keepsake">
          <summary>{{ object.label }}</summary>
          <p><img :src="'/art/items/' + object.image + '.webp'" alt="" />{{ object.text }}</p>
        </details>
        <section v-if="current.cultivation" class="records">
          <b>修行录 · {{current.cultivation.label}}</b>
          <p v-for="line in current.cultivation.history" :key="line">{{line}}</p>
        </section>
      </article>
      <p v-else>渡口的纸还空着。</p>
    </template>
  </details>
</template>
<style scoped>
.keepsake img { width: 54px; height: 54px; object-fit: contain; }
.keepsake p { display:flex; align-items:center; gap:12px; }

.records {margin-top:.7em;border-top:1px solid #b49d605e;padding-top:.65em;line-height:1.65}
.records b {color:#fad899}
.records p {margin:.25em 0}
.yearbook {
  margin: 4px 0 10px;
  padding: 8px 10px;
  border-block: 1px solid #d5b97766;
  color: #e8dabd;
}
summary {
  cursor: pointer;
  color: #f6d594;
}
.names {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin: 9px 0;
}
.names button {
  flex: none;
  min-height: 30px;
  padding: 3px 8px;
  width: auto;
  font-size: 0.92em;
}
.names button[aria-pressed="true"] {
  border-color: #f6d594;
  background: #39665c;
  color: #fff3d4;
}
article {
  padding: 5px 0;
}
strong {
  color: #f6d594;
}
p {
  margin: 4px 0 0;
  line-height: 1.6;
}
.yearbook.paper .names button {
  background: #fcf3dc;
  border: 1px solid #a88b59;
  color: #3c3020;
}
.yearbook.paper .names button[aria-pressed="true"] {
  color: #fff9e6;
  background: #294d43;
}
.yearbook.paper .names button small { color: inherit; }
</style>
