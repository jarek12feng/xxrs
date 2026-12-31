<script setup lang="ts">
import LifeCard from "../life-card/LifeCard.vue";
import { computed, onMounted, ref, shallowRef } from "vue";
import type { State } from "../core";
import { travelLocation } from "../wayfaring/rules";
import { sites } from "../wayfaring/routes";
import { travelSceneryPlaces } from "../wayfaring/travel-scenery";
import { flightDeparture } from "./flight-archives";
import { retrospect } from "./retrospect";

const props = defineProps<{ game: State; outcome: "arrived" | "beyond"; notice: string }>();
defineEmits<{ download: []; title: []; revisit: [state: State] }>();
const place = computed(() => travelLocation(props.game));
const firstDescent = computed(() => props.game.qiJourney.volume?.scene === "land");
const backdrop = computed(() => firstDescent.value ? "/art/realm-cinema/ridge.webp"
  : (travelSceneryPlaces.inland[place.value] ?? travelSceneryPlaces.inland.home).image);
const departure = shallowRef<State | null>(null);
const story = computed(() => retrospect(props.game, departure.value));
const heading = ref<HTMLElement>();
const failed = ref(false);
onMounted(async () => {
  heading.value?.focus({ preventScroll: true });
  if (props.outcome !== "arrived") return;
  try { departure.value = await flightDeparture(props.game); }
  catch { failed.value = true; }
});
</script>

<template>
  <div class="demo-ending" role="dialog" aria-modal="true" aria-labelledby="demo-ending-title">
    <img :src="backdrop" alt="" />
    <section>
      <p class="demo-place">{{ outcome === "arrived" ? (firstDescent ? "" : sites[place].name + "　·　") + "御剑归鞘，仙途方启" : "青玄行记" }}</p>
      <h2 ref="heading" id="demo-ending-title" tabindex="-1">{{ outcome === "arrived" ? game.name + " · 问道录" : "此存档已走过试玩范围" }}</h2>
      <template v-if="outcome === 'arrived'">
        <p class="summary">修行 {{ story.years }}<span v-if="story.main">　·　主修{{ story.main }}</span></p>
        <ol>
          <li v-for="(row, i) in story.rows" :key="i"><span>{{ row.when }}</span>{{ row.text }}</li>
        </ol>
        <p class="echo">{{ story.echo }}</p>
        <p class="demo-save">试玩完成 · 进度已保存</p>
        <p v-if="departure" class="hint">{{ firstDescent ? "回到首次御剑前，重新选择去处。" : "回到" + sites[travelLocation(departure)].name + "，从出发前继续探索。" }}完成档另存于「读取进度」。</p>
        <p v-else-if="failed" role="alert">暂时无法读取御剑前的存档，可返回标题重试。</p>
      </template>
      <p v-else>可导出此档，在完整版的「备份与迁移」中导入后继续。也可返回标题，读取较早的存档继续试玩。</p>
      <p v-if="notice" role="alert">{{ notice }}</p>
      <div class="demo-actions">
        <button v-if="departure" class="primary" @click="$emit('revisit', departure)">重返御剑前</button>
        <button @click="$emit('download')">导出存档</button>
        <button @click="$emit('title')">返回标题</button>
      </div>
      <LifeCard v-if="outcome === 'arrived'" :game="game" />
      <details v-if="outcome === 'arrived'">
        <summary>如何在完整版继续这段道途？</summary>
        <p>导出这份存档，在完整版的「备份与迁移」中导入，即可接着修行。沿古道寻凝丹机缘，穿云壁、探外海遗府。到了天门前，去留由你决定。</p>
      </details>
    </section>
  </div>
</template>

<style scoped>
.demo-ending {
  position:fixed; inset:0; z-index:100; isolation:isolate; display:grid;
  align-items:center; justify-items:start; overflow:auto; box-sizing:border-box;
  padding:clamp(20px, 5vh, 70px) clamp(20px, 6vw, 100px);
  background:#142b24; color:#f1e5cc; font-size:clamp(15px, 1.15vw, 21px);
  line-height:1.65;
}
.demo-ending > img { position:fixed; inset:0; z-index:-2; width:100%; height:100%; object-fit:cover; }
.demo-ending::before {
  content:""; position:fixed; inset:0; z-index:-1;
  background:linear-gradient(90deg,#0b201df5,#10241eda 39%,#10241e44 76%,transparent),
    linear-gradient(0deg,#081e1ada,transparent 48%);
}
section { width:min(40em, 100%); }
.demo-place,.demo-save,li span { color:#f3cd86; }
.demo-place { letter-spacing:.12em; }
h2 { font-size:clamp(32px, 3.9vw, 78px); line-height:1.2; margin:.18em 0; outline:none; overflow-wrap:anywhere; }
p { margin:0; }
.summary,.hint { color:#c4d9ca; }
ol { list-style:none; padding:0; margin:1.35em 0 1em; }
li { display:flex; position:relative; padding:0 0 .55em 1.3em; }
li:not(:last-child)::before { content:""; position:absolute; left:4px; top:.8em; height:100%; width:1px; background:#d8b67770; }
li::after { content:""; position:absolute; left:1px; top:calc(.8em - 3px); width:7px; height:7px; background:#dbba7b; transform:rotate(45deg); }
li span { flex:0 0 7.4em; font-variant-numeric:tabular-nums; }
.echo { font-size:1.1em; color:#ffeac2; }
.demo-save { border-top:1px solid #d6b88266; padding-top:.85em; margin-top:1.35em; }
.hint,details { font-size:.94em; }
.demo-actions { display:flex; flex-wrap:wrap; gap:12px; margin:1em 0 .7em; }
button { min-height:44px; padding:9px 20px; font:inherit; border:1px solid #bfa46d; background:#203d35; color:#fff0d1; cursor:pointer; }
button.primary { color:#1a3129; background:#e6ca90; font-weight:bold; }
summary { cursor:pointer; color:#dec99f; width:fit-content; }
button:hover,summary:hover { filter:brightness(1.18); }
:focus-visible:not(h2) { outline:2px solid #efd397; outline-offset:3px; }
[role=alert] { color:#ffd0ad; }
@media (max-width: 900px) {
  .demo-ending::before { background:#10241ed9; }
}
</style>
