<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Intent, State } from "../world";
import { estateQuote } from "./rules";
import { crossingPay, westBank } from "./west-bank";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const pass = computed(() => westBank(props.game));
const quote = computed(
  () => pass.value && estateQuote(props.game, pass.value.action),
);
const open = ref(false);
const bank = ref<HTMLElement>();
watch(open, (expanded) => {
  if (expanded) bank.value?.scrollIntoView({ block: "nearest" });
}, { flush: "post" });
watch(pass, () => {
  open.value = false;
});
</script>

<template>
  <div v-if="pass && quote" ref="bank" class="bank">
    <button :disabled="busy" :aria-expanded="open" @click="open = !open">
      <img :src="'/art/items/' + pass.image + '.webp'" alt="" />{{
        pass.object
      }}
    </button>
    <template v-if="open">
      <p>{{ pass.clue }}</p>
      <button
        :disabled="busy || !!quote.error"
        @click="emit('act', { type: 'estateLife', action: pass.action })"
      >
        {{ pass.label }} · {{ quote.months }} 月
      </button>
      <small>{{
        quote.error ||
        "留下旧篓架，往返交清三批 · 报酬改领" + crossingPay(quote.reward)
      }}</small>
    </template>
  </div>
</template>

<style scoped>
.bank {
  margin-top: 10px;
}
.bank button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  min-height: 40px;
  background: #132c26;
  color: #ffdf9b;
  border: 1px solid #ac9864;
  cursor: pointer;
}
.bank button:focus-visible,
.bank button:hover {
  outline: 2px solid #efd699;
}
.bank button:disabled {
  opacity: 0.6;
  cursor: default;
}
.bank img {
  width: 32px;
  height: 32px;
}
.bank p,
.bank small {
  display: block;
  margin: 6px 0;
  line-height: 1.55;
}
.bank small {
  color: #dfd0af;
}
</style>
