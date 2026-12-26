<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import type { ResourceRoute } from "./growth-state";
import { backflowMonths } from "./frontier-anchor";

defineProps<{ site: ResourceRoute; busy: boolean; middle: boolean; snowPrepared: boolean; backflowError?: string }>();
type ClueSound = "wind-cord" | "furrow-water";
const emit = defineEmits<{
  prepare: []; records: []; float: []; backflow: []; wind: [branch: "lee" | "pass"];
  sound: [cue: ClueSound]; stopSound: [cue: ClueSound];
}>();
const wind = ref<"lee" | "pass">();
const floated = ref(false);
function pull(branch: "lee" | "pass") {
  if (wind.value === branch) return;
  if (wind.value) emit("stopSound", "wind-cord");
  wind.value = branch;
  emit("wind", branch);
  emit("sound", "wind-cord");
}
function floatLeaf() {
  floated.value = true;
  emit("float");
  emit("sound", "furrow-water");
}
onBeforeUnmount(() => {
  if (wind.value) emit("stopSound", "wind-cord");
  if (floated.value) emit("stopSound", "furrow-water");
});
</script>

<template>
  <section class="arrival-field" :class="{ 'frontier-reading': site === 'frontier' }" aria-label="眼前地势">
    <template v-if="site === 'estate'">
      <p>上闸哗哗走水，低处几垄的土面却已发白。只有老根旁那条被泥埋住的渠，还洇着一条湿痕。</p>
      <p>药工认得渠旁的育苗木签。请药工和掌柜打开旧匣，把两页遗嘱、育苗簿和眼前水痕对一对。</p>
    </template>
    <template v-else-if="site === 'snow'">
      <p>两股引绳，一股贴西坡，一股悬过风口。</p>
      <div class="wind-checks" aria-label="试拉引绳">
        <button type="button" :disabled="busy" :aria-pressed="wind === 'lee'" @click="pull('lee')">拉西坡绳</button>
        <button type="button" :disabled="busy" :aria-pressed="wind === 'pass'" @click="pull('pass')">拉风口绳</button>
      </div>
      <p v-if="wind" :key="wind" class="field-reading" role="status">{{ wind === 'lee'
        ? '你手上只一沉，绳子便贴住坡石。这里绕得远，交锋时脚下却稳。'
        : '绳猛地一震，撞响了身后的石桩。直穿这里能省下路程，迎风遭遇时却更难护身。' }}</p>
      <div v-if="!snowPrepared" class="wind-checks">
        <button v-if="middle" type="button" :disabled="busy" @click="emit('prepare')">查看护寒整备</button>
        <button type="button" :disabled="busy" @click="emit('records')">到碑脚核对旧令</button>
      </div>
      <small v-if="!middle">沿绳勘旧门可现在动身。深入采髓须到筑基中期。</small>
    </template>
    <template v-else>
      <template v-if="!floated">
        <p>沿岸的水正往下走，石槽里却传来倒灌的轻响。槽底两枚楔孔已经空了。</p>
        <button type="button" :disabled="busy" @click="floatLeaf">将枯叶放进石槽</button>
      </template>
      <template v-else>
        <p class="field-reading" role="status">叶尖贴着水逆行，到裂缝前忽然回折。<template v-if="backflowError !== undefined">水脊正好一脚宽。雾林石纹上的那滴水，也是这样走的。</template><template v-else>两边楔孔若钉稳，归绳来回都能借力。借裂隙进得快，折返后还得重备。</template></p>
        <template v-if="middle && backflowError !== undefined">
          <button type="button" :disabled="busy || !!backflowError" @click="emit('backflow')">逆水步探路 · {{ backflowMonths }} 月，不耗丹草灵石</button>
          <small v-if="backflowError">{{ backflowError }}</small>
        </template>
      </template>
      <small v-if="!middle">筑基中期可在此处备阵具，眼下仍可沿岸查看，随时离开。</small>
    </template>
  </section>
</template>

<style scoped>
.arrival-field { display: grid; gap: 8px; }
.arrival-field p { margin: 0; }
.wind-checks { display: flex; gap: 8px; flex-wrap: wrap; }
.wind-checks button { flex: 1 1 108px; }
.arrival-field button { min-height: 38px; }
.wind-checks button[aria-pressed="true"] { background: #46604b; border-color: #d5b978; }
.field-reading { padding-inline-start: 9px; border-inline-start: 2px solid #aa925a; }
</style>
