<script setup lang="ts">
import { ref, watch } from "vue";
import { roadLedgerEntry } from "../road-ledger";
import type { Road } from "../road";

const props = defineProps<{ road: Road; name: string; busy: boolean }>();
const newlyRead = ref(false);
watch(() => props.road.discoveries.includes("names"), known => { newlyRead.value = known; });
defineEmits<{ write: []; readNames: []; finish: [] }>();
</script>

<template>
  <div class="pavilion-ledger">
    <article class="ledger-leaf" :class="{ signed: road.surveyed }" aria-live="polite">
      <div class="leaf-heading"><strong>青嶂归路</strong><small>{{ road.surveyed ? '留给后来人' : '待落笔' }}</small></div>
      <p>{{ roadLedgerEntry(road) }}</p>
      <div v-if="road.surveyed" class="byline">{{ name }}　记</div>
    </article>
    <button v-if="!road.surveyed" class="write" :disabled="busy" @click="$emit('write')">将安全的归路记入路簿 · 署名</button>
    <template v-else>
      <small>旅亭谢礼 · 已收下 8 下品灵石</small>
      <button :disabled="busy" @click="$emit('finish')">合上路簿，回望山口</button>
    </template>
    <details v-if="road.discoveries.includes('names')" class="old-names" :open="newlyRead"><summary>翻看旧页上的名字</summary>
      <p>药队的姓名旁盖着青嶂的印。几个名字后面空着归期，纸边已经翻起了毛。</p>
    </details>
    <button v-else :disabled="busy" @click="$emit('readNames')">翻到旧页，辨认药队的姓名</button>
  </div>
</template>

<style scoped>
.pavilion-ledger { display:grid; gap:8px; }
.ledger-leaf { padding:15px 20px 13px 26px; color:#403225; border-left:4px double #99805a; background:linear-gradient(100deg,#c9b48e,#eee0c2 9%,#e9d9b8 88%,#cab68d); box-shadow:0 2px 5px #0003; }
.ledger-leaf .leaf-heading { display:flex; align-items:baseline; gap:16px; border-bottom:1px solid #95846870; }
.ledger-leaf .leaf-heading strong,.ledger-leaf .byline { font-family:'Songti SC','SimSun',serif; }
.ledger-leaf .leaf-heading strong { color:#43382c; letter-spacing:.13em; }
.ledger-leaf .leaf-heading small { color:#725b42; }
.pavilion-ledger .ledger-leaf p { color:#45372a; line-height:1.85; margin:8px 0 3px; }
.ledger-leaf .byline { text-align:right; color:#673e31; letter-spacing:.07em; }
.pavilion-ledger .write { border-color:#c4a878; }
.pavilion-ledger > small { color:#e2d5aa; }
.old-names { padding:5px 0; }
</style>
