<script setup lang="ts">
import { computed } from 'vue';
import type { Move } from '../combat';
import ItemArt from '../presentation/ItemArt.vue';
import { riteStep, riteView, type ArtifactDuel } from './rites';
const props = defineProps<{duel: ArtifactDuel; last: string; busy: boolean}>();
defineEmits<{move:[move:Move]; withdraw:[]}>();
const view = computed(() => riteView(props.duel));
const choices = computed(() => view.value.options.map(option => ({
  ...option,
  cost: riteStep(props.duel, option.move).cost,
})));
</script>
<template>
  <section class="rite" aria-label="法宝续炼现场">
    <header><ItemArt :id="view.item" :size="96"/><div><h2>{{ view.title }}</h2><p>第 {{ view.stage }} 处 · {{ view.node }}</p></div></header>
    <div class="nodes" aria-label="已稳住的镇点或回声"><span v-for="n in 3" :key="n" :class="{done:n < view.stage,current:n === view.stage}">{{ n < view.stage ? '已稳' : n === view.stage ? '眼前' : '待行' }}</span></div>
    <p class="tell">{{ view.tell }}</p>
    <p>心力 {{ duel.hp }} / 8 · 已行 {{ duel.turn }} 手 / 18 · 心力耗尽或到第 18 手仍在阵中，伤势 +1</p>
    <p class="receipt" aria-live="polite">{{ last }}</p>
    <div class="actions"><button v-for="option in choices" :key="option.move" :disabled="busy" @click="$emit('move',option.move)">{{ option.label }} <small>{{ option.cost ? `耗心力 ${option.cost}` : '不耗心力' }}</small></button></div>
    <button class="retreat" :disabled="busy" @click="$emit('withdraw')">收功撤回 · 不添伤，材料不退</button>
    <details><summary>行功风险与取舍</summary><p>每次探查或收心消耗1心力；镇潮印直接压印耗2，察流后引流不再耗心力，未察流强开耗4。定神珠直接辨声耗3，收心后辨声不再耗心力；前两重收心后可耗2截断外声，其他截声耗3且不推进。每处推进后须重新准备。心力耗尽或第18手仍在阵内会伤退，旧宝保留，可重新布阵；现场操作不额外推进年月。</p></details>
  </section>
</template>
<style scoped>
.rite{pointer-events:auto;position:absolute;right:3%;top:5%;bottom:7%;width:min(54%,680px);overflow:auto;box-sizing:border-box;padding:20px 24px;background:#142726f5;border:1px solid #b6a974;color:#eee3c8;box-shadow:0 12px 40px #0007}
.rite header{position:static;display:flex;justify-content:flex-start;align-items:center;gap:16px}h2{font-size:1.2rem;margin:0}.nodes{display:flex;gap:10px;margin:12px 0}.nodes span{flex:1;text-align:center;padding:8px;border:1px solid #746e55}.nodes .done{background:#497466}.nodes .current{border-color:#e9d58d;color:#e9d58d}.tell{border-left:2px solid #c5b27e;padding-left:12px}.receipt{font-size:.9rem;color:#c5c9b8}.actions{display:flex;gap:8px;flex-wrap:wrap}button{min-height:42px;padding:8px 12px;background:#28453f;color:#f4e9cb;border:1px solid #b6a974;cursor:pointer}button:disabled{opacity:.5}button:focus-visible{outline:2px solid #f0d78b;outline-offset:2px}.retreat{margin:12px 0}p{line-height:1.65}summary{cursor:pointer}@media(max-width:700px){.rite{width:90%;right:5%;padding:14px}}
</style>
