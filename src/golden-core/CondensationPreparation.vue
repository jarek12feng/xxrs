<script setup lang="ts">
import { computed } from "vue";
import type { GoldenCore } from "./state";

const props = defineProps<{ core: GoldenCore; place: "furnace" | "chamber" }>();
const source = computed(() => {
  const g = props.core;
  if (g.contestMedicine && g.gathered) return "药簿上有师门内比的发药印，也记着从凝露药圃采回的芝心。";
  if (g.contestMedicine) return "药签上盖着师门内比的印。两胜之后，执事在你名下记了一份凝露芝心。";
  if (g.gathered) return "药簿里记着你在凝露药圃采下的芝心。那处药床，是你过了守药石偶才走到的。";
  return "";
});
const chamber = {
  none: "静室门外", rented: "租下的凝丹静室", repaired: "修好的旧灵穴", sect: "师门所赠静室",
};
</script>

<template>
  <section class="preparation-record" :aria-label="place === 'furnace' ? '炉边药签' : '静室筹备'">
    <template v-if="place === 'furnace'">
      <img :src="core.pills ? '/art/items/foundation-pill.webp' : '/art/items/medicine-tag.webp'" alt="" />
      <div>
        <h3>{{ core.pills ? '封好的凝丹药瓶' : '炉边药签 · 凝露芝心' }}</h3>
        <p v-if="source">{{ source }}</p>
        <p>{{ core.pills ? '瓶里封着一枚成丹。开关行功前，药蜡要留完整。' : core.medicine ? '炉口铺着药纱。你可以亲自守火，也可以把一份芝心交给丹师。' : '药纱还是空的。先取一份凝露芝心，再开炉。' }}</p>
      </div>
    </template>
    <template v-else>
      <div>
        <h3>{{ chamber[core.site] }}</h3>
        <p v-if="core.attempts && !core.pills && !core.medicine">上回的丹药已经用尽。{{ core.site === 'repaired' ? '石壁上的灵纹还亮着。' : '静室仍替你留着。' }}等伤养好，再备一枚丹。</p>
        <p v-else-if="core.attempts && !core.pills && core.medicine">丹药已经用尽。药囊里另有芝心，可以回炉再炼，灵地仍在。</p>
        <p v-else-if="core.site === 'repaired'">石壁原来缺了一截的纹路已经接上。你把手覆上去，灵气沿掌心缓缓聚拢。</p>
        <p v-else-if="core.site !== 'none'">你推开静室的门，蒲团四角的阵纹依次亮起来。{{ core.pills ? '封好的药瓶可以放在手边了。' : '蒲团旁还空着放药瓶的位置。' }}</p>
        <p v-else>{{ core.pills ? '你握着封好的药瓶，先要找一处灵气能聚得住的地方。' : '管事手里有空室的钥匙。山壁那头还留着一处旧灵穴，断纹尚待人去接。' }}</p>
      </div>
    </template>
  </section>
</template>

<style scoped>
.preparation-record {display:flex;align-items:center;gap:10px;padding:10px 12px;margin:0 0 8px;background:#e7ddc3;color:#363e34;border-left:3px solid #99815d}
.preparation-record img {width:42px;height:52px;object-fit:contain;flex:none}
.preparation-record h3 {font:600 1.1em/1.4 'Songti SC',serif;margin:0 0 4px;color:#384536}
.preparation-record p {line-height:1.55;margin:0}
.preparation-record p + p {margin-top:4px}
</style>
