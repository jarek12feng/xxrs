<script setup lang="ts">
import {ref,onMounted,onBeforeUnmount} from 'vue';
const props=defineProps<{src:string}>();
const emit=defineEmits<{finished:[];fallback:[]}>();
const video=ref<HTMLVideoElement>();
let timer:ReturnType<typeof setTimeout>|undefined,settled=false;
function finish(failed=false){if(settled)return;settled=true;clearTimeout(timer);if(failed)emit('fallback');else emit('finished');}
function watchBuffer(){clearTimeout(timer);timer=setTimeout(()=>finish(true),1800);}
function flowing(){clearTimeout(timer);}
onMounted(()=>{
 watchBuffer();
 try {const promise=video.value?.play();promise?.catch(()=>finish(true));}catch{finish(true);}
});
onBeforeUnmount(()=>{settled=true;clearTimeout(timer);const el=video.value;if(el){el.pause();el.removeAttribute('src');el.load();}});
</script>
<template>
<video ref="video" class="environment-film" :src="props.src" muted playsinline preload="none" aria-label="劫后云开环境短片" @playing="flowing" @timeupdate="flowing" @waiting="watchBuffer" @stalled="watchBuffer" @ended="finish()" @error="finish(true)"/>
</template>
<style scoped>
.environment-film{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#111d2b}
</style>
