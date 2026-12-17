<script setup lang="ts">
import PlayerLine from "../presentation/dialogue/PlayerLine.vue";
import type { sideClosure } from './side-closure';
import type { ActionReceipt } from '../action-feedback';
import { formatStones } from '../economy';
defineProps<{ closure:NonNullable<ReturnType<typeof sideClosure>>; receipt?:ActionReceipt|null }>();
</script>
<template>
  <section class="side-closure" aria-label="此地留下的变化">
    <PlayerLine v-if="receipt" :name="closure.player" :line="closure.reply" />
    <div class="scene-response"><img v-if="closure.side==='snow' && closure.portrait" :src="closure.portrait" :alt="closure.speaker" /><p>{{closure.scene}}</p></div>
    <div v-if="receipt" class="handover" role="status">
      <strong>{{ closure.side === 'inn' ? (closure.done ? '歇脚之后' : '亭中安顿') : '本次交接' }}</strong>
      <ul v-if="receipt.changes.length"><li v-for="c in receipt.changes" :key="c.label">{{c.label}}：{{c.label==='灵石'?formatStones(c.before):c.before}} → {{c.label==='灵石'?formatStones(c.after):c.after}}</li></ul>
      <p v-else-if="closure.side === 'inn' && closure.done">你原本无伤，{{ closure.outcome === 'leave' ? '吃过一碗热面' : '热汤下肚' }}，手指也暖了。</p>
      <p v-else-if="closure.side !== 'inn'">这次相助已记下，没有额外物资进出。</p>
      <p v-for="u in receipt.unlocks" :key="u">{{u}}</p>
    </div>
    <p v-if="closure.kept" class="kept">{{closure.kept}}</p>
    <p v-if="closure.done && closure.side !== 'inn'" class="settled">交接已毕 · 可以继续自己的行程，也可随时回来看望</p>
  </section>
</template>
<style scoped>
.scene-response{display:flex;gap:12px;align-items:center}.scene-response img{width:54px;height:70px;object-fit:cover;border:1px solid #a38d62;border-radius:5px}p{line-height:1.75;margin:8px 0}.handover{padding:12px 14px;border-left:3px solid #d2b471;background:#c2ae7020}.handover ul{padding-left:20px;margin:8px 0}.kept{color:#ead6a5}.settled{font-size:13px;color:#bcd0c2}
</style>
