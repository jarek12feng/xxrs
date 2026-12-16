<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { formatLifeMonths } from "../progression";
import { ferryPouchArt } from "../initiation/arrival-presentation";
import { useSceneScore } from "../presentation/scene-score";
import ThreadDiagram from "../qi-cultivation/ThreadDiagram.vue";
import { snowPouchAge, snowStitch, type SnowPull } from "./snow-reunion";

const props = defineProps<{ game: State; busy: boolean; pull?: SnowPull }>();
const emit = defineEmits<{ records: []; pull: [value: SnowPull] }>();
const age = computed(() => snowPouchAge(props.game));
const stitch = computed(() => snowStitch(props.game));
const step = computed(() => props.game.foundationJourney.sides.snow.step);
useSceneScore(() => stitch.value ? { chapter: "foundation", music: "winter-tea", dialogue: true } : undefined);
</script>
<template>
  <section class="snow-pouch" aria-label="雪线药囊">
    <template v-if="stitch && age !== undefined">
      <div v-if="pull !== 'loose'" class="seam">
        <img :src="ferryPouchArt" alt="青线药囊" />
        <strong>{{ age ? '温蘅补好囊口，已过 ' + formatLifeMonths(age) : '温蘅新补的青线' }}</strong>
      </div>
      <p role="status">{{ pull ? stitch[pull] : stitch.mark }}</p>
      <template v-if="pull !== 'loose'">
        <ThreadDiagram left-loose />
        <div class="ends">
          <button :disabled="busy" @click="emit('pull','loose')">挑起左边的线弯</button>
          <button :disabled="busy || pull === 'tight'" @click="emit('pull','tight')">扯右边的直线</button>
        </div>
      </template>
    </template>
    <p v-else>诊页上几行姓名旁各有脉记，抄给山门的那份却空着。</p>
    <button v-if="step === 1" :disabled="busy" @click="emit('records')">到西门看绳槽</button>
  </section>
</template>
<style scoped>
.seam,.ends{display:flex;align-items:center;gap:8px}
.seam img{width:22%;max-width:96px;object-fit:contain}
.seam strong{color:#efd598}
.ends button{flex:1;padding:7px 4px}
.snow-pouch p{margin:4px 0;line-height:1.6}
.snow-pouch p:last-child{margin:0}
</style>
