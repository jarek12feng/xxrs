<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { State, Intent } from '../core';
import { initiationError, type InitiationAction } from './rules';
import { ferryCraft } from "../opening-combat/early-craft";
import { motiveText } from '../qi-journey/narrative';
const props=defineProps<{game:State;busy:boolean;uphill:boolean}>();
const emit=defineEmits<{act:[intent:Intent]}>();
const n=computed(()=>props.game.qiJourney.narrative.initiation);
const copied = computed(()=>props.game.proofChronicle?.entries.some(e=>e.fact==="sangCopy"));
const answers = computed(() => Object.entries(motiveText).filter(([key]) =>
  key !== "peak" || props.game.social.gender === "male") as [keyof typeof motiveText, string][]);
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
      <p>雨水淌到药包底下，包袱皮湿了一角。</p>
      <div class="arrival-actions"><button :disabled="busy || !!initiationError(game,'entry:unload')" @click="act('entry:unload')">把药包挪到干处</button></div>
    </template>
    <template v-else-if="!uphill">
      <p>旧药囊里压着一张引荐纸。囊上那个歪歪斜斜的「禾」字，是和你从小一起晒药的阿禾绣的。</p>
      <button v-if="game.social.gender==='male' && !copied && n.arrival==='unloaded'" class="read-letter" :disabled="busy"
        @click="emit('act',{type:'proofChronicle',action:{kind:'readCopy',choice:'sangCopy'}})">展开引荐帖，看看折缝里的朱印</button>
      <p v-if="copied" class="folded-note">临行那日，替你抄帖的桑月捏住一角，等墨干透才折好。她指给你看。“瞧，温执事的印藏在折缝里，外头只露个松针尖。”</p>
      <p>上回运药，温蘅把一株灵草藏进药堆。你照老药师教的法子数了三息，便指了出来。</p>
      <blockquote aria-label="温蘅当时的话">
        <span>“隔着两层布，你也能觉出灵气？”</span>
        <span>“想学，就来听松山药庐找我。”</span>
      </blockquote>
      <div v-if="n.arrival === 'unloaded'" class="arrival-actions">
        <button :disabled="busy" @click="act('entry:steady')">{{ game.social.gender === "male" ? ferryCraft[game.path].breath : "放缓呼吸，试着辨认包里的灵草" }}</button>
      </div>
    </template>
    <template v-else>
      <div class="arrival-actions motive-choices conversation-actions" :style="{'--answers':answers.length}">
        <button v-for="[key,label] in answers" :key="key" :disabled="busy" @click="emit('act',{type:'qiJourney',action:`origin:${key}`})">{{ label }}</button>
      </div>
    </template>
  </section>
</template>
<style scoped>
p, blockquote {
  line-height:1.7; margin:.55em 0; text-wrap:pretty; line-break:strict;
  font-size:clamp(15px,1.1vw,18px);
}
blockquote { padding-left:.65em; border-left:2px solid #c7ad75; color:#f4dcaa; margin-block:.75em; }
blockquote span { display:block; }
.large-reading p, .large-reading blockquote { font-size:19px; }
@media (max-height:680px) {
  p, blockquote { margin-block:.4em; line-height:1.55; }
}
.arrival-actions:has(> button:only-child) { margin-top:.8em; }
.arrival-actions button:only-child { text-wrap:balance; line-break:strict; }
.arrival-actions { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,186px),1fr)); gap:8px; }
.arrival-actions button { min-block-size:44px; padding:8px 12px; color:#f5ead3; background:#29453c; border:1px solid #b6a16c; border-radius:4px; text-align:left; line-height:1.4; white-space:normal; }
.read-letter {background:transparent;color:#ffe4a4;border:1px solid #b6965a;padding:.33em .85em;}
@media(prefers-reduced-motion:no-preference) {
  .read-letter,.folded-note,.motive-choices {animation: ink-appear 260ms ease-out backwards}
  @keyframes ink-appear{from{opacity:0}}
}
.arrival-actions button:focus-visible { outline:2px solid #ffe5ac; outline-offset:2px; }
.arrival-actions.motive-choices { display:grid; grid-template-columns:repeat(var(--answers),minmax(0,1fr)); gap:7px; }
.arrival-actions.motive-choices button {
  padding:6px 8px; min-height:40px; text-align:center;
  background:#17362fe8; border-color:#d0bd8f8c; border-radius:12px;
}
@media (max-width:760px) {
  .arrival-actions, .arrival-actions.motive-choices { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .arrival-actions button:only-child { grid-column:1 / -1; }
}
</style>
