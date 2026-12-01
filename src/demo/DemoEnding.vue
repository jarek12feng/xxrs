<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../core";
import { travelLocation } from "../wayfaring/rules";
import { sites } from "../wayfaring/routes";
import { travelSceneryPlaces } from "../wayfaring/travel-scenery";

const props = defineProps<{ game: State; outcome: "arrived" | "beyond" }>();
defineEmits<{ download: []; title: [] }>();
const place = computed(() => travelLocation(props.game));
const backdrop = computed(() => (travelSceneryPlaces.inland[place.value] ?? travelSceneryPlaces.inland.home).image);
</script>

<template>
  <div class="demo-ending" role="dialog" aria-modal="true" aria-labelledby="demo-ending-title">
    <img :src="backdrop" alt="" />
    <section>
      <p class="demo-place">{{ outcome === "arrived" ? sites[place].name : "青玄行记" }}</p>
      <h2 id="demo-ending-title" tabindex="-1">{{ outcome === "arrived" ? "御剑归鞘，仙途方启" : "此存档已走过试玩范围" }}</h2>
      <template v-if="outcome === 'arrived'">
        <p>你已筑基，驾剑走完第一程。山风还在袖间。</p>
        <p class="demo-save">试玩完成 · 御剑术已掌握 · 进度已保存</p>
        <p>完整构建接续你的道途。筑基后可沿古道寻凝丹机缘，结丹后可穿云壁、探外海遗府。修至元婴圆满，天门前的去留由你决定。</p>
        <p>导出这份存档后，可在完整构建的「备份与迁移」中导入，继续同一角色。</p>
      </template>
      <p v-else>可导出此档，在完整构建的「备份与迁移」中导入后继续。也可返回标题，读取较早的存档继续试玩。</p>
      <div class="demo-actions">
        <button @click="$emit('download')">导出存档</button>
        <button @click="$emit('title')">返回标题</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.demo-ending {
  position: fixed;
  inset: 0;
  z-index: 100;
  isolation: isolate;
  display: grid;
  align-items: end;
  justify-items: start;
  overflow: auto;
  padding: clamp(18px, 5vw, 76px);
  box-sizing: border-box;
  background: #142b24;
  color: #f1e5cc;
}
.demo-ending > img {
  position: fixed;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.demo-ending::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  background: linear-gradient(0deg, #10241ef5, #10241e80 48%, #10241e24);
}
.demo-ending section { max-width: 38rem; }
.demo-place { color: #efd397; letter-spacing: .14em; }
.demo-ending h2 { font-size: clamp(29px, 4.4vw, 62px); line-height: 1.16; margin: .2em 0 .35em; }
.demo-ending p { line-height: 1.65; }
.demo-save { color: #efd397; }
.demo-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 20px; }
.demo-actions button { min-height: 44px; padding: 9px 18px; border: 1px solid #bfa46d; background: #254639; color: #fff0d1; cursor: pointer; }
.demo-actions button:focus-visible { outline: 2px solid #efd397; outline-offset: 3px; }
</style>
