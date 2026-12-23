<script setup lang="ts">
import { computed } from 'vue';
import AdvancementAura from './AdvancementAura.vue';
import { advancementValue, advancementStatProgress, advancementPercent, type AdvancementPresentation } from './advancement';

const props = defineProps<{ growth: AdvancementPresentation; progress: number; playing: boolean }>();
const progressNow = computed(() => props.playing ? props.progress : 1);
const released = computed(() => progressNow.value >= .32);
const standing = computed(() => progressNow.value >= .82);
const rows = computed(() => props.growth.stats.map((stat, i, all) => ({
  ...stat,
  fraction: advancementStatProgress(progressNow.value, i, all.length),
  value: advancementValue(stat, progressNow.value, i, all.length),
  percent: stat.label === props.growth.moment.label ? '' : advancementPercent(stat),
})));
</script>

<template>
  <section class="advancement-stage" :data-realm="growth.moment.realm"
    :style="{ '--scene': `url('${growth.completionScene || growth.moment.scene}')` }"
    :class="{ released, standing }" aria-label="境界精进与属性变化">
    <div class="advancement-art" aria-hidden="true">
      <AdvancementAura :progress="progressNow" :realm="growth.moment.realm" :stage="growth.moment.stage" />
      <div class="advancement-actor">
        <img :src="growth.meditate" class="meditating" alt="" />
        <img :src="growth.awaken" class="awakening" alt="" />
        <img :src="growth.standing" class="standing-figure" alt="" />
      </div>
      <div class="earth" />
    </div>
    <div class="verse" :key="Number(released)">{{ released ? growth.moment.release : growth.moment.gather }}</div>
    <div class="advancement-heading">
      <small>{{ released ? growth.from + ' →' : '凝息守一' }}</small>
      <strong :key="released ? growth.to : growth.from">{{ released ? growth.to : growth.from }}</strong>
      <span>{{ released ? growth.moment.title : '灵息渐满' }}</span>
    </div>
    <div class="advancement-stats" aria-live="off">
      <div v-if="growth.moment.application" class="gift" :class="{ revealed: released }">
        <small>{{ growth.moment.application.place }}</small>
        <strong>{{ growth.moment.application.effect }}</strong>
      </div>
      <div v-for="stat in rows" :key="stat.label" class="advancement-stat"
        :class="{ capacity: stat.capacity, loss: stat.after < stat.before, rising: stat.fraction > 0, settled: stat.fraction === 1 }">
        <span>{{ stat.label }}</span>
        <div class="figures"><small :style="{visibility: stat.fraction ? 'visible' : 'hidden'}">{{ stat.before }} →</small> <strong>{{ stat.value }}</strong></div>
        <em>{{ stat.after > stat.before ? '+' : '' }}{{ stat.after - stat.before }}<small v-if="stat.percent">{{ stat.percent }}</small></em>
        <div class="capacity-track" aria-hidden="true">
          <i :style="{ transform: `scaleX(${stat.value / Math.max(stat.before, stat.after, 1)})` }" />
          <b :style="{ width: (100*stat.before / Math.max(stat.before, stat.after, 1))+'%' }" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.advancement-stage {
  --light: #b7ffe1;
  position: relative; isolation: isolate; overflow: hidden; color: #fff2d7;
  background: linear-gradient(90deg,#081a1c4d,#081a1c33 32%,#081a1cd9 70%), var(--scene) center bottom/cover;
  display: grid; grid-template-columns: 46% 54%; align-items: center;
  min-height: clamp(318px,43dvh,416px);
}
.advancement-stage[data-realm="1"] { --light: #a3deff; }
.advancement-stage[data-realm="2"] { --light: #ffd477; }
.advancement-stage[data-realm="3"] { --light: #e8c7ff; }
.advancement-art { position:absolute; inset:0 54% 0 0; }
.advancement-actor { position: absolute; inset: 17% 3% 9%; filter: drop-shadow(0 6px 7px #000b); }
.advancement-actor img { opacity: 0; position: absolute; width:100%; height:100%; object-fit:contain; object-position: center bottom; transition: opacity .24s; }
.advancement-stage:not(.released) .meditating, .released:not(.standing) .awakening, .standing .standing-figure { opacity: 1; }
.earth { position:absolute; left:18%; width:64%; bottom:7%; height:8%; border-radius:50%; background: radial-gradient(ellipse, var(--light), transparent 68%); opacity:.34; }
.verse { position:absolute; inset:auto 54% 0 0; background:linear-gradient(transparent, #071419e8 42%); padding:28px 14px 12px; text-align:center; font:16px/1.55 serif; text-shadow:0 1px 3px #000; text-wrap:balance; }
.advancement-heading { position:absolute; inset:0 48% auto 0; display:flex; align-items:center; flex-wrap:wrap; gap:6px 12px; padding:18px 0 28px 24px;
  background:radial-gradient(ellipse 100% 100% at top left, #051a1df2 15%, transparent); text-shadow:0 2px 6px #000, 0 1px 2px #000; }
.advancement-heading small { color:#e0eee7; font-size:14px; width:100%; }
.advancement-heading span { color:var(--light); font:16px serif; letter-spacing:2px; }
.advancement-heading strong { font:bold clamp(24px,2.4vw,32px) serif; letter-spacing:3px; }
.advancement-stats { grid-column:2; display:grid; gap:7px; margin:20px 24px 20px 0; }
.gift { visibility:hidden; padding:12px; background:linear-gradient(105deg,#10242bea,#13152599); border-left:2px solid var(--light); }
.gift.revealed { visibility:visible; }
.gift small { color:var(--light); font-size:15px; letter-spacing:2px; }
.gift strong { display:block; margin-top:5px; font: bold clamp(16px,1.5vw,21px)/1.5 serif; text-shadow:0 1px 2px #111; }
.advancement-stat { font-variant-numeric:tabular-nums; background:#071b1ecc; padding:8px 12px 10px; position:relative;
  display:grid; grid-template-columns: 1fr auto 22%; align-items:center; gap:8px; }
.advancement-stat>span { font-size:15px; }
.advancement-stat small { color:#ccd7ca; font-size:14px; }
.figures { white-space:nowrap; }
.advancement-stat strong { font-size:24px; display:inline-block; min-width:2.3ch; text-align:right; }
.advancement-stat em { color:var(--light); font-size:19px; font-style:normal; font-weight:bold; text-align:right; opacity:0; }
.advancement-stat.settled em { opacity:1; }
.advancement-stat em small { display:block; color:inherit; font-size:12px; }
.capacity { --light:#f8d387; color:var(--light); }
.loss { --light:#ffc29c; }
.capacity-track { position:absolute; inset:auto 0 0; height:3px; background:#ffffff14; }
.capacity-track i, .capacity-track b { position:absolute; inset:0; transform-origin:left; background:var(--light); }
.capacity-track b { background:#72857e; }
.loss .capacity-track b { display:none; }
.rising { background:#2e4e41ed; }
.settled { background:#112724eb; }
@media(prefers-reduced-motion:no-preference) {
  .released .advancement-heading strong, .verse, .gift.revealed, .settled em { animation: rise .42s ease-out; }
  .advancement-stat { transition: background .24s; }
  @keyframes rise { from { opacity:.3; transform:translateY(6px); text-shadow:0 0 16px var(--light); } }
}
@media(prefers-reduced-motion:reduce) { .advancement-actor img { transition:none; } }
@media(max-width:740px) {
  .advancement-heading { padding-left:10px; }
  .verse { font-size:13px; padding-inline:5px; }
  .advancement-stats { margin-right:8px; }
  .advancement-stat { grid-template-columns:1fr auto; gap:2px; padding:6px; }
  .advancement-stat>span { grid-column:1/-1; font-size:13px; }
  .advancement-stat em, .advancement-stat strong { font-size:16px; }
  .advancement-stat small { font-size:12px; }
  .advancement-actor { top:36%; }
}
</style>
