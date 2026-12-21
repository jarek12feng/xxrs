<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Intent, State } from "../core";
import {
  crossroads,
  type CrossroadsCommand,
} from "../progression/foundation-crossroads";
import { letterFollowUp } from "../foundation-journey/letter-practice";
import { techniques } from "../techniques/catalog";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const errand = computed(() => letterFollowUp(props.game));
const rows = computed(() => crossroads(props.game));
const opened = ref<CrossroadsCommand["stage"]>();
const scene = computed(() =>
  rows.value.find((row) => row.stage === opened.value),
);
watch(
  () => props.game,
  () => {
    opened.value = undefined;
  },
);
</script>
<template>
  <section
    v-if="rows.length || errand"
    class="crossroads"
    aria-label="洞府来信"
  >
    <p
      v-if="errand && (!scene || errand.form !== scene.form)"
      class="trace"
      role="status"
    >
      {{ techniques[errand.form].name + "旧约" }} · {{ errand.text }}
    </p>
    <div v-if="rows.length" class="letters">
      <button
        v-for="row in rows"
        :key="row.stage"
        :aria-expanded="opened === row.stage"
        :disabled="busy"
        @click="opened = opened === row.stage ? undefined : row.stage"
      >
        {{ row.title }} · {{ opened === row.stage ? "收起" : "拆信" }}
      </button>
    </div>
    <div v-if="scene" class="reply">
      <p>{{ scene.scene }}</p>
      <small
        >{{ techniques[scene.form].name }} ·
        每封信只能回一次，结丹前可暂缓</small
      >
      <small v-if="scene.follow" class="next"
        >{{ scene.unlock ? "选「" + scene.unlock + "」后，" : ""
        }}{{ scene.follow }}</small
      >
      <button
        v-for="o in scene.options"
        :key="o.choice"
        :disabled="busy || !!o.error"
        @click="
          emit('act', {
            type: 'crossroads',
            form: scene.form,
            stage: scene.stage,
            choice: o.choice,
          })
        "
      >
        {{ o.label
        }}<small :class="{ blocked: o.error }"
          >{{ o.error ? o.error + " · " : "" }}{{ o.detail }}</small
        >
      </button>
      <small v-if="scene.bonus">{{ scene.bonus }}</small>
    </div>
  </section>
</template>
<style scoped>
.crossroads {
  margin: 0 0 6px;
  color: #f0e4c6;
}
.letters {
  display: flex;
  gap: 5px;
}
.crossroads button {
  flex: 1;
  margin: 0;
  padding: 5px 8px;
  height: auto;
  min-height: 34px;
  white-space: normal;
  line-height: 1.45;
}
.letters button {
  color: #f9deb1;
  border-color: #99805a;
}
.letters button[aria-expanded="true"] {
  background: #4b503c;
}
.reply {
  display: grid;
  gap: 5px;
  background: #172e29;
  padding: 7px;
  line-height: 1.5;
  font-size: 14px;
}
.reply p {
  margin: 0;
}
.reply button {
  text-align: left;
}
.reply small {
  display: block;
  color: #c2dccc;
  font-size: 13px;
}
.reply .next,
.trace {
  color: #ffdfa2;
  border-left: 2px solid #b69b60;
  padding-left: 8px;
  margin: 0 0 4px;
  line-height: 1.5;
  font-size: 14px;
}
.reply .blocked {
  color: #ffc890;
}
</style>
