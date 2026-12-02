<script setup lang="ts">
import RoadMapPaper from './RoadMapPaper.vue';
defineProps<{ joined:boolean; met:boolean; display:'stall'|'detail' }>();
</script>

<template>
  <figure :class="['market-folio',display,{joined}]">
    <RoadMapPaper :joined="joined" :met="met" />
    <figcaption v-if="display === 'detail'">
      <strong>{{ joined ? '青嶂关行路图' : '药工的缺角航图' }}</strong>
      <p>{{ joined ? '纸边合拢。青嶂风壁之下，墨线从关前药道通到药队的驻脚处。' : met ? '郁青把图角搁在秤边。青嶂关下，半截药道穿过了纸的撕口。' : '你把旧图摊平。关前还有一截药道，古阵的位置却断在纸边。' }}</p>
    </figcaption>
  </figure>
</template>

<style scoped>
.market-folio{margin:0;pointer-events:none}
.stall{position:absolute;left:30%;top:73%;width:clamp(51px,7vw,104px);transform:translate(-50%,-50%) rotate(-12deg) scaleY(.64)}
.detail{display:flex;align-items:center;gap:16px;padding:9px 15px;background:linear-gradient(105deg,#45372588,transparent 85%);border-block:1px solid #ab8f5940}
.detail .map-leaves{width:clamp(78px,8vw,115px);flex-shrink:0}
.detail strong{color:#eadbad;font:600 1.05rem/1.45 'Songti SC',serif}
.detail p{margin:.3em 0 0;color:#d9d0bb;line-height:1.55}
@media (max-width:680px){.detail{gap:10px;padding:6px 9px}.detail .map-leaves{width:67px}.detail p{font-size:.86rem}.stall{left:29%}}
</style>
