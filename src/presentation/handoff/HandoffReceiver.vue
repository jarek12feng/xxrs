<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import type { CharacterId } from '../art';
import type { Point } from '../../scene2d/navigation';
import type { HandoffFrame, HandoffProfile } from './content';
import { receiverArt } from './receiver';
const props=defineProps<{profile:HandoffProfile;character:CharacterId;frame:HandoffFrame|null;facing:number;position:Point;label:string}>();
const art=computed(()=>receiverArt(props.profile,props.character));
const loaded=ref('');
const clip=useId();
const active=computed(()=>!!art.value && loaded.value===art.value.atlas && props.frame?.profile===props.profile);
const index=computed(()=>props.frame?.receiverIndex??0);
const x=computed(()=>index.value*(art.value?.cellWidth??0));
const descriptions=['抬手准备接物','伸出双手承接','接稳物品','将物品收回身前'];
</script>
<template>
  <div class="handoff-receiver" :data-outfit="character" :data-phase="active ? frame?.phase : 'idle'" :data-facing="facing" :style="{left:position.x+'%',top:position.y+'%'}">
    <slot :active="active" />
    <svg v-if="art" v-show="active" :key="art.atlas" :viewBox="`${x} 0 ${art.cellWidth} ${art.height}`" preserveAspectRatio="xMidYMax meet" role="img" :aria-label="label+descriptions[index]" :style="{transform:`scaleX(${facing<0?1:-1})`}">
      <defs><clipPath :id="clip"><rect :x="x" y="0" :width="art.cellWidth" :height="art.height" /></clipPath></defs>
      <image :href="art.atlas" :width="art.width" :height="art.height" :clip-path="`url(#${clip})`" @load="loaded=art.atlas" @error="loaded=''" />
    </svg>
  </div>
</template>
<style scoped>
.handoff-receiver{position:absolute;width:195px;height:260px;transform:translate(-50%,-100%);pointer-events:none}
.handoff-receiver svg{display:block;width:100%;height:100%;overflow:hidden;filter:drop-shadow(0 10px 8px #0008)}
.handoff-receiver :deep(.walking-actor){left:0!important;top:0!important;width:100%;height:100%;transform:none}
@media(max-width:900px){.handoff-receiver{width:143px;height:190px}}
</style>
