<script setup lang="ts">
import { computed } from 'vue';
import { advancementValue, advancementStatProgress, advancementPercent, type AdvancementPresentation } from './advancement';
const props = defineProps<{ growth: AdvancementPresentation; progress: number; playing: boolean }>();
const progressNow = computed(() => props.playing ? props.progress : 1);
const released = computed(() => progressNow.value >= .32);
const standing = computed(() => progressNow.value >= .82);
</script>
<template>
  <section class="advancement-stage" :style="growth.completionScene ? {backgroundImage: `linear-gradient(90deg,#0b1b2260,#0c201ca8),url('${growth.completionScene}')`} : undefined" :class="{ released, standing, channeling: playing && !released }" aria-label="境界精进与属性变化">
    <div v-if="playing && released" class="advancement-ring" aria-hidden="true" />
    <div class="advancement-halo" aria-hidden="true" />
    <div class="advancement-actor" aria-hidden="true">
      <img :src="growth.meditate" class="meditating" alt="" />
      <img :src="growth.awaken" class="awakening" alt="" />
      <img :src="growth.standing" class="standing-figure" alt="" />
    </div>
    <div class="advancement-heading"><small>{{ released ? growth.from + " →" : "凝息守一" }}</small><span>{{ released ? "境界精进" : "灵息渐满" }}</span><strong :key="released ? growth.to : growth.from" :class="{ revealed: released }">{{ released ? growth.to : growth.from }}</strong></div>
    <div class="advancement-stats" aria-live="off">
      <div v-for="(stat, index) in growth.stats" :key="stat.label" class="advancement-stat" :class="{ capacity: stat.capacity, loss: stat.after < stat.before, rising: advancementStatProgress(progressNow, index, growth.stats.length) > 0, settled: advancementStatProgress(progressNow, index, growth.stats.length) >= 1 }">
        <span>{{ stat.label }}<small v-if="stat.capacity">成长空间</small></span>
        <div><small>{{ stat.before }} →</small> <strong>{{ advancementValue(stat, progressNow, index, growth.stats.length) }}</strong><em>{{ stat.after > stat.before ? '+' : '' }}{{ stat.after - stat.before }}<small v-if="advancementPercent(stat)">{{ advancementPercent(stat) }}</small></em></div>
        <div v-if="stat.capacity" class="capacity-track" aria-hidden="true"><i :style="{ transform: `scaleX(${advancementValue(stat, progressNow, index, growth.stats.length) / Math.max(stat.before, stat.after, 1)})` }" /></div>
      </div>
      <p v-if="!growth.stats.length" class="advancement-use">{{ growth.use }}</p>
    </div>
    <p class="advancement-footnote">{{ growth.completionScene ? "神念尽数归身，两岸仍照常运转。" : "气势与攻守随当前功法、行装变化；上限拓展后仍须继续修炼。" }}</p>
  </section>
</template>
<style scoped>
.advancement-stage{position:relative;isolation:isolate;min-height:360px;overflow:hidden;color:#f0e6cf;background:linear-gradient(90deg,#0b1b2280,#0c201cbd),url('/scenes/moon-terrace.png') center 55%/cover}
.advancement-heading{position:absolute;top:26px;left:28px;display:grid;gap:8px;text-shadow:0 2px 10px #000}.advancement-heading small{color:#bbccc3;font-size:13px}.advancement-heading span{font-size:12px;letter-spacing:5px;color:#d2c294}.advancement-heading strong{font:28px serif;letter-spacing:3px}
.advancement-actor{position:absolute;left:8%;bottom:35px;width:36%;height:245px;filter:drop-shadow(0 8px 15px #0009)}.advancement-actor img{position:absolute;width:100%;height:100%;object-fit:contain;object-position:center bottom;transform-origin:center bottom;transition:opacity .3s,transform .5s}.awakening{opacity:0;transform:translateY(6px)}.released .awakening{opacity:1;transform:none}.released .meditating{opacity:0}
.advancement-halo{position:absolute;left:12%;bottom:70px;width:28%;height:150px;border-radius:50%;background:radial-gradient(ellipse,#dae6af60,transparent 68%);opacity:.25;transform:scale(.7);transition:transform 1s,opacity 1s}.released .advancement-halo{opacity:1;transform:scale(1.5)}
.advancement-stats{position:relative;margin:28px 24px 60px 49%;display:grid;gap:8px;min-height:250px;align-content:center}.advancement-stat{padding:8px 12px;background:#0a211cce;border-left:2px solid #b1d5ab;color:#d8ecd2;font-variant-numeric:tabular-nums}.advancement-stat>span{font-size:13px;display:flex;justify-content:space-between;gap:8px}.advancement-stat small{font-size:11px;color:#b1c4ba}.advancement-stat strong{font-size:30px;font-weight:600;display:inline-block;min-width:3ch}.advancement-stat em{font-size:13px;font-style:normal;margin-left:12px;color:#c6e7a5;opacity:0;transition:opacity .5s}.advancement-stat.settled em{opacity:1}.advancement-stat.capacity{border-color:#e1c58d}.capacity strong{color:#efdbad}.loss{border-color:#cb9b86}.loss em{color:#e6ad97}.capacity-track{height:3px;background:#f3e8b620;margin-top:5px;overflow:hidden}.capacity-track i{display:block;height:100%;background:#e3c582;transform-origin:left}
.advancement-footnote{position:absolute;bottom:12px;left:24px;right:24px;color:#b9c8be;font-size:11px;line-height:1.6;margin:0}.advancement-use{font-size:15px;line-height:1.9}
.standing-figure{opacity:0;transform:translateY(8px) scale(1.04)}.standing .standing-figure{opacity:1;transform:scale(1.1)}.standing .awakening{opacity:0}
.advancement-stat em small{display:inline-block;margin-left:6px;color:#d3eab6}
.advancement-stat{transition:border-color .25s,background .25s}.advancement-stat.rising{background:#24402ce8;border-color:#ead797}.advancement-stat.settled{background:#132e24e8}
.advancement-heading .revealed{animation:advancement-title .55s ease-out}
.advancement-ring{position:absolute;left:26%;top:54%;width:210px;height:210px;border:2px solid #e9d59a;border-radius:50%;box-shadow:0 0 30px #e8d5a452,inset 0 0 20px #e8d5a438;animation:advancement-release .85s ease-out both;pointer-events:none}
.channeling .advancement-halo{animation:advancement-gather 1.15s ease-in both}
@keyframes advancement-gather{from{transform:scale(1.7);opacity:0}to{transform:scale(.6);opacity:.85}}
@keyframes advancement-release{from{transform:translate(-50%,-50%) scale(.3);opacity:1}to{transform:translate(-50%,-50%) scale(2.1);opacity:0}}
@keyframes advancement-title{from{opacity:.3;transform:translateY(8px);text-shadow:0 0 24px #f5df94}to{opacity:1;transform:none}}
@media(max-width:600px){.advancement-heading{left:16px;top:20px}.advancement-heading strong{font-size:22px}.advancement-stats{margin-right:12px;margin-left:47%}.advancement-stat{padding:7px}.advancement-stat>span{flex-wrap:wrap}.advancement-stat em{margin-left:6px}.advancement-actor{left:2%;width:44%}}
@media(prefers-reduced-motion:reduce){.advancement-stage *{transition:none!important;animation:none!important}}
</style>
