<script setup lang="ts">
import { ref, watch } from "vue";
import { herbMarten } from "../qi-journey/herb-marten";
const props = defineProps<{ retreated: boolean; replay?: boolean }>();
const moved = ref(false);
watch(() => props.retreated, value => { moved.value = value; });
</script>
<template>
  <span class="road-marten" :data-retreated="retreated" :class="{ replay, moved }">
    <img :src="herbMarten.image" :alt="retreated ? '逐香灵貂退到道旁' : '逐香灵貂伏在药车前'" />
  </span>
</template>
<style scoped>
.road-marten { position:absolute; left:45%; bottom:22%; width:8%; pointer-events:none; }
.road-marten img { width:100%; display:block; filter:drop-shadow(0 3px 2px #15120888); }
.road-marten[data-retreated="true"] { transform:translate(195%,-55%); }
.road-marten[data-retreated="true"] img { transform:scaleX(-1); }
@media (prefers-reduced-motion:no-preference) {
  .road-marten { transition:transform .9s cubic-bezier(.4,0,.15,1); }
  .road-marten:is(.moved,.replay) img { animation:bound .9s ease-in-out; }
  .road-marten.replay { animation:retreat 1.4s cubic-bezier(.4,0,.15,1); }
  .road-marten.replay img { animation-delay:.5s; animation-fill-mode:backwards; }
}
@keyframes retreat { 0%,36% { transform:translate(0); } }
@keyframes bound {
  0% { transform:scaleX(1); }
  18% { transform:translateY(5%) scale(-.8,.9); }
  45% { transform:translateY(-62%) rotate(-12deg) scaleX(-1); }
  69% { transform:translateY(0) rotate(8deg) scaleX(-1); }
  85% { transform:translateY(-22%) scaleX(-1); }
}
</style>
