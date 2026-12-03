<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { State, Intent } from '../core';
import { initiationError, type InitiationAction } from './rules';
import { motiveText } from '../qi-journey/narrative';
const props=defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[intent:Intent]}>();
const n=computed(()=>props.game.qiJourney.narrative.initiation);
const choices=ref<HTMLElement>();
watch(()=>n.value.arrival, async () => {
  await nextTick();
  if(document.activeElement===document.body)
    choices.value?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({preventScroll:true});
});
function act(action:InitiationAction){emit('act',{type:'qiJourney',action});}
</script>
<template>
  <section ref="choices" aria-label="药乡启程">
    <template v-if="n.arrival === 'landed'">
      <p>{{ game.name }}，十六岁。船板才搭稳，船工已在解第二根缆。你脚边是家里托来的药包，最轻的那个还沾着晒架上的灰。</p>
      <div class="arrival-actions"><button :disabled="busy || !!initiationError(game,'entry:unload')" @click="act('entry:unload')">把家乡药包搬上石阶</button></div>
    </template>
    <template v-else-if="n.arrival === 'unloaded'">
      <p>{{ n.last }}</p>
      <div class="arrival-actions">
        <button :disabled="busy" @click="act('entry:steady')">放缓呼吸，辨认那缕灵气</button>
        <button :disabled="busy" @click="act('entry:force')">试着强压气息</button>
      </div>
    </template>
    <template v-else>
      <p>{{ n.last }}</p>
      <div class="arrival-actions motive-choices">
        <button v-for="(label,key) in motiveText" :key="key" :disabled="busy" @click="emit('act',{type:'qiJourney',action:`origin:${key}`})">{{ label }}</button>
      </div>
    </template>
  </section>
</template>
<style scoped>
p { line-height:1.6; margin:.55rem 0 .7rem; }
.arrival-actions { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,186px),1fr)); gap:8px; }
.arrival-actions button { min-block-size:44px; padding:8px 12px; color:#f5ead3; background:#29453c; border:1px solid #b6a16c; border-radius:4px; text-align:left; line-height:1.4; white-space:normal; }
.arrival-actions button:focus-visible { outline:2px solid #ffe5ac; outline-offset:2px; }
@media (max-width:600px) {
  .arrival-actions { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .arrival-actions button:only-child { grid-column:1 / -1; }
}
</style>
