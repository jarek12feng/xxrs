<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { State } from "../world";

const props = defineProps<{ game: State }>();
const url = ref("");
const busy = ref(false),
  failed = ref(false),
  compact = ref(false);
const label = computed(() => (compact.value ? "飞升纪念卡" : "修仙人生长图"));
const e = computed(() => props.game.nascentJourney.ending);
let serial = 0;
function reset() {
  serial++;
  if (url.value) URL.revokeObjectURL(url.value);
  url.value = "";
  failed.value = busy.value = false;
}
watch(() => props.game, reset);
onBeforeUnmount(reset);

async function preview(card: boolean) {
  reset();
  const request = serial;
  compact.value = card;
  busy.value = true;
  try {
    const [{ portrait }, { paint }] = await Promise.all([
      import("./portrait"),
      import("./paint"),
    ]);
    if (request !== serial) return;
    const blob = await paint(portrait(props.game), card);
    if (request === serial) url.value = URL.createObjectURL(blob);
  } catch {
    if (request === serial) failed.value = true;
  } finally {
    if (request === serial) busy.value = false;
  }
}
</script>

<template>
  <div class="life-card" aria-label="问道录留影">
    <div class="controls">
      <button
        v-if="e.outcome === 'ascend' && e.legacy.witnessed"
        type="button"
        :disabled="busy"
        @click="preview(true)"
      >
        飞升纪念卡
      </button>
      <button type="button" :disabled="busy" @click="preview(false)">
        修仙人生长图
      </button>
    </div>
    <small v-if="busy" role="status">正在绘制{{ label }}…</small>
    <small v-if="failed" role="alert">绘制未完成，请重试。</small>
    <template v-if="url">
      <small
        >仅在本机生成，图中含角色名{{
          game.birthSeed === undefined ? "" : "与建角种子"
        }}。不含私人手记。</small
      >
      <div class="controls">
        <a :href="url" :download="'青玄行记-' + label + '.png'">保存 PNG</a>
        <button type="button" @click="reset">收起预览</button>
      </div>
      <div class="scroll" tabindex="0" aria-label="留影预览">
        <img :alt="label" :src="url" />
      </div>
    </template>
  </div>
</template>
<style scoped>
.life-card {
  margin: 8px 0 14px;
  color: #dddbb6;
}
.controls {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}
.controls :is(button, a) {
  flex: none;
  min-height: 36px;
  border: 1px solid #bda36a;
  border-radius: 4px;
  padding: 7px 14px;
  background: #193e33;
  color: #fae7b7;
  font: inherit;
  text-decoration: none;
  cursor: pointer;
  box-sizing: border-box;
}
.controls a {
  background: #f0d191;
  color: #163427;
}
.controls :is(button, a):is(:hover, :focus-visible) {
  outline: 2px solid #e9c278;
  outline-offset: 2px;
}
small {
  display: block;
  margin: 8px 0;
}
.scroll {
  max-height: 60vh;
  overflow: auto;
  margin-top: 12px;
  background: #12241d;
}
.scroll img {
  display: block;
  width: min(100%, 610px);
  height: auto;
  margin: auto;
}
</style>
