<script setup lang="ts">
import { computed, ref } from "vue";
import { correspondenceQuote } from "../correspondence/rules";
import type { Intent, State } from "../world";
import { suAgendaInvitation } from "./agenda";

const props = defineProps<{ game: State; busy: boolean; edition: number }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const letter = computed(() => suAgendaInvitation(props.edition));
const invitation = computed(() => props.game.correspondence.letters.find(l => l.id === letter.value));
const unfolded = ref(false);
const error = computed(() => correspondenceQuote(props.game, {
  kind: invitation.value?.read ? "accept" : "read", letter: letter.value,
}));
function respond(kind: "read" | "accept" | "decline") {
  const action = { kind, letter: letter.value };
  if (props.busy || correspondenceQuote(props.game, action)) return;
  if (kind === "read") unfolded.value = true;
  emit("act", { type: "correspondence", action });
}
</script>

<template>
  <div v-if="invitation" class="shore-invitation">
    <p v-if="!unfolded">苏婉宁递来一股绳。「趁水浅，我还想把近壁那几处量完。你来陪我走一程么？」</p>
    <button v-if="!invitation.read" type="button" :disabled="busy || !!error" @click="respond('read')">展开她的邀帖 · 趁退潮同探侧廊</button>
    <template v-else>
      <p v-if="unfolded" class="letter" role="status">{{ invitation.body }}</p>
      <div class="replies">
        <button type="button" :disabled="busy || !!error" @click="respond('accept')">接过绳头，一道走</button>
        <button type="button" :disabled="busy || !!error" @click="respond('decline')">这次各走各的</button>
      </div>
      <small v-if="!error">答复后不能改口。未动身不耗月份或行装。</small>
    </template>
    <small v-if="error">{{ error }}</small>
  </div>
  <p v-else>苏婉宁将绳结紧了紧。「趁着水浅，我要把近壁这几笔量完。」</p>
</template>

<style scoped>
.shore-invitation p { margin: 4px 0 7px; line-height: 1.45; }
.letter { color: #f4e4bc; padding-left: 9px; border-left: 2px solid #9f885a; }
.replies { display: grid; grid-template-columns: 1.15fr 1fr; gap: 6px; }
.shore-invitation button { padding: 7px 6px; min-height: 36px; text-align: center; }
.shore-invitation small { margin-top: 4px; color: #d8d5b8; }
</style>
