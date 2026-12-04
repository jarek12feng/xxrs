<script setup lang="ts">
import type { WorksState } from "./works-state";
import { useEndingMomentAudio } from "./ending-audio";

defineProps<{ plan: WorksState["plan"]; play?: boolean }>();
const audio = useEndingMomentAudio();
const moments = {
  lamp: {
    poses: ["wait", "reach", "kneel"],
    captions: ["少年沿田埂走到末畦。", "沟里的细水刚漫过他的鞋尖。", "他蹲下摸了摸土。最浅的刀痕，原来刻的是这里。"],
  },
  locks: {
    poses: ["reach", "wait", "write"],
    captions: ["头船拖过长浪。少年伸手去解缆。", "岸上又响了一梆。他收回手，望着尺上的水。", "尾浪平了。他在簿上记下：后船，再等一格。"],
  },
  beacon: {
    poses: ["wait", "wait", "write"],
    captions: ["少年摊开空图：「前辈，天黑了怎么走？」", "守图人熄了主灯：「且等等，眼睛还没缓过来。」", "炉影背后浮起一点细光。少年看清了，在图上落下第一笔。"],
  },
} as const;

function startBeat(plan: WorksState["plan"], index: number) {
  if (index === 0) audio.quiet(true);
  if (index === 1 && plan === "lamp") audio.cue("furrow-water");
  if (index === 1 && plan === "locks") audio.cue("sluice-knock");
  if (index === 2 && plan === "beacon") audio.cue("map-brush");
}
</script>

<template>
  <div v-if="plan !== 'none'" :key="plan + String(play)" class="stay-moment"
    :class="{ playing: play }" :data-plan="plan" role="img" :aria-label="moments[plan].captions.join('')">
    <template v-if="plan === 'lamp'">
      <i class="furrow" />
      <i class="water-board" />
    </template>
    <template v-else-if="plan === 'locks'">
      <img class="departing-skiff" src="/art/nascent-journey/empty-skiff.webp" alt="">
      <i class="wake" /><i class="gauge"><b /></i>
    </template>
    <template v-else>
      <i class="lantern main-lamp" /><i class="lantern back-lamp" />
    </template>
    <div v-for="(caption, index) in moments[plan].captions" :key="index"
      class="beat" :class="['opening', 'waiting', 'closing'][index]" aria-hidden="true"
      @animationstart.self="play && startBeat(plan, index)"
      @animationend.self="index === 2 && audio.quiet(false)"
      @animationcancel.self="audio.quiet(false)">
      <img class="apprentice" :src="'/art/nascent-journey/stay-apprentice-' + moments[plan].poses[index] + '.webp'" alt="">
      <p class="caption">{{ caption }}</p>
    </div>
  </div>
</template>

<style scoped src="./stay-ending-moment.css"></style>
