<script setup lang="ts">
import ItemArt from "../../presentation/ItemArt.vue";
import { computed } from "vue";
import type { State } from "../../world";
import { lineageCast } from "./lineage";
const props = defineProps<{game:State; busy:boolean}>();
defineEmits<{move:[string]}>();
const cast = computed(() => {
  const field = props.game.goldenStory.practice?.material;
  return field && field.topic !== "pill" && lineageCast(props.game, field);
});
</script>

<template>
  <div v-if="cast" class="lineage" :class="cast.form">
    <i v-if="cast.form==='breath' && (game.goldenStory.practice?.topic!=='ground' || !game.outerSea.attuned)" class="ripples" aria-hidden="true"/>
    <ItemArt v-else :size="34" :id="cast.form==='blade' ? 'sword' : cast.form==='spring' ? game.journey.equipped==='vial' ? 'vial' : 'herbs' : 'tideSeal'" />
    <button :disabled="busy || !!cast.error" :data-move="cast.move" @click="$emit('move',cast.move)">{{cast.label}}</button>
    <small>{{cast.error || (cast.herbs ? '耗灵草一株' : '可借势施法')}}</small>
  </div>
</template>
<style scoped>
.lineage{display:flex;align-items:center;gap:9px;padding:4px 0;color:#efdaac}
.ripples{width:32px;height:16px;border:3px double #92decf;border-radius:50%;box-shadow:inset 0 0 7px #58bcbc,0 0 9px #93eeea73}
.lineage button{border:1px solid #d8b76e;padding:6px 12px;color:#fff1c6;border-radius:5px;background:linear-gradient(110deg,#223d48,#4a6876,#233941);background-size:200%}
.lineage.spring button{background-image:linear-gradient(100deg,#203e31,#507755,#274439)}
.lineage.breath button{background-image:linear-gradient(100deg,#16394a,#2b7683,#1f3746)}
.lineage button:disabled{opacity:.6}
@media(prefers-reduced-motion:no-preference){.lineage button:enabled{animation:catch-light 2s alternate infinite}@keyframes catch-light{to{background-position:100% 50%}}}
</style>
