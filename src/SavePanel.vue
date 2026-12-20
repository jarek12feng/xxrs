<script setup lang="ts">
import { computed, nextTick, onMounted, ref, shallowRef } from "vue";
import type { State } from "./core";
import { techniques } from "./techniques/catalog";
import { sites } from "./wayfaring/routes";
import { travelLocation } from "./wayfaring/rules";
import { realmStageLabel } from "./progression";
import { deleteSlot, listSlots, readSlot, writeSlot } from "./save-slots";
const props = defineProps<{ game: State | null; busy: boolean }>();
const emit = defineEmits<{ restore: [state: State] }>();
const rows = shallowRef<Awaited<ReturnType<typeof listSlots>>>([]),
  working = ref(false),
  message = ref("");
const actions = { save: "保存", load: "读取", delete: "删除" };
type Action = keyof typeof actions;
const confirmation = ref<{ kind: Action; id: string } | null>(null);
function slotLabel(id: string) {
  if (id.startsWith("manual-")) return "存档 " + id.slice(-1);
  if (id.startsWith("archive-knock-")) return "正式叩门前";
  if (id.startsWith("archive-flight-")) return "首次御剑前";
  if (id.startsWith("archive-arrival-")) return "试玩完成";
  return "旅程备份";
}
async function refresh() {
  rows.value = await listSlots();
}
onMounted(() => refresh().catch((e) => (message.value = String(e))));
const confirmationBox = ref<HTMLElement>();
function request(kind: Action, id: string) {
  message.value = "";
  confirmation.value = { kind, id };
  nextTick(() => confirmationBox.value?.focus());
}
async function execute() {
  const choice = confirmation.value;
  if (!choice || working.value || props.busy) return;
  working.value = true;
  message.value = "";
  try {
    if (choice.kind === "save" && props.game) {
      await writeSlot(choice.id, props.game);
      message.value = "进度已保存";
      await refresh();
    } else if (choice.kind === "load") {
      const state = await readSlot(choice.id);
      emit("restore", state);
    } else if (choice.kind === "delete" && selected.value?.slot) {
      await deleteSlot(choice.id, selected.value.slot.savedAt);
      rows.value = rows.value.filter(row => row.id !== choice.id);
      message.value = slotLabel(choice.id) + "已删除";
    }
    confirmation.value = null;
  } catch (e) {
    message.value = String(e);
  } finally {
    working.value = false;
  }
}
const cards = computed(() => {
  const index = new Map(rows.value.map(r => [r.id, r.slot]));
  const archives = rows.value.filter(r => r.id.startsWith("archive-"))
    .sort((a,b) => (b.slot?.savedAt ?? 0) - (a.slot?.savedAt ?? 0));
  return ["manual-1", "manual-2", "manual-3", ...archives.map(r => r.id)].map(id => {
    const slot = index.get(id);
    const state = slot?.state;
    const info = state && (id.startsWith("archive-flight-") || id.startsWith("archive-arrival-"))
      ? [state.journey.main && techniques[state.journey.main].name, sites[travelLocation(state)].name].filter(Boolean).join(" · ")
      : "";
    return { id, slot, info, occupied: index.has(id) };
  });
});
const selected = computed(() => cards.value.find(card => card.id === confirmation.value?.id));
</script>
<template>
  <p>行动会自动保存。删除手动存档或旅程备份不会影响当前进度。</p>
  <p v-if="message" role="status">{{ message }}</p>
  <div v-if="confirmation && selected" ref="confirmationBox" class="save-confirm" role="alert" tabindex="-1">
    <strong>{{ slotLabel(selected.id) }}<template v-if="selected.slot"> · {{ selected.slot.state.name }}
      <template v-if="selected.info"> · {{ selected.info }}</template> · 第 {{ selected.slot.state.month }} 月
      · {{ new Date(selected.slot.savedAt).toLocaleString() }}</template></strong>
    <p v-if="confirmation.kind === 'delete'">
      删除后无法恢复，当前进度和其他存档不受影响。
      <template v-if="selected.info">删除这份备份后，试玩结尾可能无法返回御剑前。</template>
    </p>
    <p v-else>
      {{
        confirmation.kind === "load"
          ? "读取后将替换当前进度。尚未保留的分支，请先手动保存。"
          : "将当前进度写入此位置，已有存档会被覆盖。"
      }}
    </p>
    <button :class="{ 'delete-slot': confirmation.kind === 'delete' }" :disabled="working || busy" @click="execute">
      确认{{ actions[confirmation.kind] }}
    </button>
    <button :disabled="working" @click="confirmation = null">取消</button>
  </div>
  <article
    v-for="{ id, slot, info, occupied } in cards"
    :key="id"
    class="save-card"
  >
    <div class="save-seal" aria-hidden="true">
      {{ slot?.state.name.slice(0, 1) || (occupied ? "封" : "空") }}
    </div>
    <div>
      <h3>
        {{ slotLabel(id) }} ·
        {{
          slot?.state.name ||
          (occupied ? "无法识别，请保留原档" : "空位置")
        }}
      </h3>
      <p v-if="slot">
        {{ realmStageLabel(slot.state) }} · <template v-if="info">{{ info }} · </template>第
        {{ slot.state.month }} 月 ·
        {{ new Date(slot.savedAt).toLocaleString() }}
      </p>
    </div>
    <button
      v-if="id.startsWith('manual-')"
      :disabled="!game || busy || working || (occupied && !slot)"
      @click="request('save', id)"
    >
      保存
    </button>
    <button
      :disabled="!slot || busy || working"
      @click="request('load', id)"
    >
      读取
    </button>
    <button
      v-if="slot"
      class="delete-slot"
      :disabled="busy || working"
      @click="request('delete', id)"
    >
      删除
    </button>
  </article>
</template>
