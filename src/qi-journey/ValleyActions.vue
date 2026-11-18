<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../core';
import { valleyActions, valleyActionError, valleyExchange, valleyObservation, type ValleyAction } from './valley-trial';
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [action: ValleyAction] }>();
const options = computed(() => valleyActions.map(action => ({ action, error: valleyActionError(props.game, action), quote: valleyExchange(props.game, action), label: { 'valley:observe': '察看水脉', 'valley:lure': '投药引蟒', 'valley:harvest': '沿缝取草' }[action] })));
</script>
<template>
  <details class="valley-field" open>
    <summary>泉边取药 <span>{{ valleyObservation(game) }}</span></summary>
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
small{display:block;margin-top:3px;color:#d9cfb4;font-size:12px}button:disabled{opacity:.65}
@media(max-width:600px){.valley-choices{grid-template-columns:1fr}summary span{display:block;margin:4px 0}}
</style>
