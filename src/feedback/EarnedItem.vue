<script setup lang="ts">
import ItemArt from "../presentation/ItemArt.vue";
import type { ItemYield } from "./item-yield";

defineProps<{ item: ItemYield }>();
</script>

<template>
  <div role="status" class="earned-item" :data-kind="item.kind">
    <div class="mark" aria-hidden="true"><ItemArt :id="item.art" :tier="item.tier" :size="58" /></div>
    <div>
      <div class="result"><span>{{ item.title }}</span><strong>{{ item.amount }}</strong></div>
      <p>{{ item.use }}</p>
    </div>
  </div>
</template>

<style scoped>
.earned-item {
  display:flex; align-items:center; gap:12px; margin:.6rem 0; padding:8px 14px;
  background:linear-gradient(110deg,#203e33,#142d27); color:#efe7ca;
  border:1px solid #957b4a; border-left:3px solid #93c899; border-radius:5px;
}
.earned-item[data-kind=relic] { border-left-color:#deb069; background:linear-gradient(110deg,#493420,#2e271d); }
.mark { flex:none; position:relative; background:radial-gradient(circle,#ebcb8240,transparent 70%); }
.mark:after { content:""; position:absolute; inset:0; border-radius:50%; border:1px solid #f8de92; opacity:0; }
.result { display:flex; flex-wrap:wrap; align-items:baseline; gap:2px 12px; color:#f0d99d; }
.result span { font-size:13px; letter-spacing:.08em; }
.result strong { font-size:17px; line-height:1.5; font-variant-numeric:tabular-nums; }
.earned-item p { margin:2px 0 0; font-size:14px; line-height:1.55; color:#eee6cf; }
@media (prefers-reduced-motion:no-preference) {
  .mark:after { animation:seal .48s ease-out; }
  .mark img { animation:rise .4s ease-out; }
  @keyframes seal { from { opacity:.85; transform:scale(.5); } to { opacity:0; transform:scale(1.25); } }
  @keyframes rise { from { transform:translateY(5px); filter:brightness(1.5); } }
}
</style>
