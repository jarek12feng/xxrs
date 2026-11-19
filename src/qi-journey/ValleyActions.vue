<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { State } from '../core';
import { valleyActions, valleyActionError, valleyExchange, type ValleyAction } from './valley-trial';
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [action: ValleyAction] }>();
const options = computed(() => valleyActions.map(action => ({ action, error: valleyActionError(props.game, action), quote: valleyExchange(props.game, action), label: { 'valley:observe': '察看水脉', 'valley:lure': '投药引蟒', 'valley:harvest': '沿缝取草' }[action] })));
const fieldHint = computed(() => {
  const v = props.game.qiJourney.valleyTrial!;
  if (v.lured) return '蛇已离开，可沿缝取草。';
  if (v.observed === 2) return props.game.qiJourney.duel?.effect === 'guard' ? '草根已露，可沿缝取草。' : '已辨清泉涌，守势可稳住脚下。';
  return v.observed ? '可投药顺流引开青蟒，也可再辨一合水势。' : '急流盖住草根，先察看水脉。';
});
const exchange = ref('');
watch(() => props.game, (after, before) => {
  const previous = before.qiJourney.duel, current = after.qiJourney.duel;
  if (!previous || !current || current.turn !== previous.turn + 1) {exchange.value = ''; return;}
  const herbs = before.herbs - after.herbs, vigor = previous.hp - current.hp;
  exchange.value = [herbs > 0 ? `灵草 −${herbs}` : '', vigor > 0 ? `气势 −${vigor}` : ''].filter(Boolean).join(' · ');
});
</script>
<template>
  <details class="valley-field" open>
    <summary>泉势 <span>{{ fieldHint }}</span><small v-if="exchange" class="exchange">本合 · {{ exchange }}</small></summary>
    <div class="valley-choices">
      <button v-for="o in options" :key="o.action" :disabled="busy || !!o.error" @click="emit('act', o.action)">
        <strong>{{ o.label }}</strong><small>{{ o.quote.herbs ? `灵草 −${o.quote.herbs} · ` : '' }}承伤 {{ o.quote.incoming }} · 一合</small>
        <small v-if="o.error">{{ o.error }}</small>
      </button>
    </div>
  </details>
</template>
<style scoped>
.valley-field{border-top:1px solid #b49d6a66;padding-top:8px;margin:8px 0;}
summary{cursor:pointer;color:#f4dfaa;font-size:14px}summary span{margin-left:12px;color:#e0d2ab;font-size:13px}
.valley-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px}
.valley-choices button{padding:8px 12px;text-align:left;white-space:normal;line-height:1.4;background:#253f33;color:#f4ead3;border:1px solid #9a895f}
.exchange{display:inline-block;margin-left:12px;color:#ead398}
small{display:block;margin-top:3px;color:#d9cfb4;font-size:12px}button:disabled{opacity:.65}
@media(max-width:600px){.valley-choices{grid-template-columns:1fr}summary span{display:block;margin:4px 0}}
</style>
