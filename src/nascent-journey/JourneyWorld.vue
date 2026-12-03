<script setup lang="ts">
import { computed } from "vue";
import { usePageVisible } from "../presentation/usePageVisible";
import WalkingActor from "../scene2d/WalkingActor.vue";
import { characterArt, heroArt, type Pose } from "../presentation/art";
import type { Point } from "../scene2d/navigation";
import type { State } from "../world";

import PeopleWorld from "./PeopleWorld.vue";
import { queRemaining } from "./old-acquaintances";
import { placeArt } from "./scene-points";
import CompletionWorld from "./CompletionWorld.vue";
import GateWorld from "./GateWorld.vue";
import WorksWorld from "./WorksWorld.vue";
import VoyageWorld from "./VoyageWorld.vue";

const props = defineProps<{
  game: State; casting?: boolean; airborne?: boolean; nearForge: boolean; atQuay: boolean; position: Point; moving: boolean; frame: number; facing: number;
}>();
const visible = usePageVisible();
const j = computed(() => props.game.nascentJourney);
const f = computed(() => j.value.furnace);
const place = computed(() => j.value.location);
const character = computed(() => heroArt(props.game.social.gender, props.game.realm));
const inForge = computed(() => place.value === "furnace" && props.nearForge);
const spiritX = computed(() => f.value.seam === "mountain" ? 81 : 55);
const thread = computed(() => {
  const x = props.position.x + 2;
  const y = props.position.y - 15;
  const sx = spiritX.value, sy = 37;
  return { clipPath: `polygon(${x}% ${y}%, ${x-3}% ${y-6}%, ${sx-4}% 44%, ${sx}% ${sy}%, ${sx-3.7}% 44.2%, ${x-2.7}% ${y-6.2}%)` };
});
const spiritAway = computed(() => inForge.value && f.value.reading && !f.value.recalled);
const pose = computed<Pose>(() => {
  if (props.airborne) return "attack";
  if (spiritAway.value || (place.value === "pass" && j.value.pass.sheltered && !j.value.pass.cleared)) return "guard";
  if (place.value === "home" && props.game.outerSea.location === "ferry" && j.value.growth.cultivation >= 600
    && Math.abs(props.position.x - 40) < 1 && !props.moving) return "settle";
  return "idle";
});
const lamps = [{ x: 9.8, y: 49.3 }, { x: 9.2, y: 32.5 }, { x: 14.7, y: 35.3 }, { x: 20.7, y: 34 }, { x: 28.7, y: 33.5 }];
</script>

<template>
  <div class="journey-world" :class="{ hidden: !visible }" :data-place="place" :data-near="nearForge" :data-quay="atQuay" :data-sheltered="j.pass.sheltered" :data-clear="j.pass.cleared">
    <VoyageWorld v-if="j.fullWorks.phase < 3 || !['ferry','trialBank'].includes(place)" :game="game" :at-quay="atQuay"/>
    <PeopleWorld :game="game" :opening-pass="casting"/>
    <GateWorld :j="j" :at-quay="atQuay"/>
    <WorksWorld v-if="!j.fullWorks.installed" :j="j" :near-forge="nearForge" :at-quay="atQuay"/>
    <template v-if="place === 'ferry' && !atQuay">
      <div class="wake" aria-hidden="true"></div>
      <div class="shore-lights" :class="{ dark: j.boat.lifted || j.gate.opened && j.fullWorks.phase < 3 }" role="img" :aria-label="j.boat.lifted ? '测杆与远岸渡灯依次熄灭，潮舟暂泊' : '测杆及远岸渡灯沿水面亮起'">
        <i v-for="(lamp,i) in lamps" :key="lamp.x" :style="{left: lamp.x+'%',top: lamp.y+'%', '--delay': i*95+'ms'}"></i>
      </div>
      <div class="prow-blade" :data-lifted="j.boat.lifted" aria-hidden="true">
        <div class="blade-plate">
          <div class="blade-water"><img :src="placeArt.ferry" alt="" /></div>
          <img class="steel" :src="placeArt.ferry" alt="" />
        </div>
      </div>
      <img class="ferry-boat" :class="{ moored: j.boat.lifted }" src="/art/review-fixes/survey-boat.webp" :alt="j.boat.lifted ? '远岸的测绘小舟收篙停泊' : '测绘小舟沿着灯影行船'">
    </template>
    <template v-else-if="place === 'furnace'">
      <div class="cloud-veils" aria-hidden="true"><i></i><i></i></div>
      <div v-if="inForge" class="forge-light" :data-seam="f.seam" :data-aligned="f.turned" :data-dispersed="f.dispersed" :data-cooled="f.recalled" aria-hidden="true">
        <i class="inner-heat"></i><i v-if="f.reading" class="leak"></i><i v-if="f.reading && !f.turned" class="copper-drop"></i>
      </div>
      <div v-if="inForge && f.fixed" class="foot-ward" role="img" aria-label="楔石旁的承力纹已稳住炉脚"></div>
      <div v-if="f.bridgeBroken" class="bridge-fall" role="img" aria-label="外桥崩落处被翻起的云浪遮断"></div>
      <img v-if="inForge && f.turned && f.outcome !== 'none' && !f.recalled && queRemaining(game)>0" class="forge-guest" src="/art/nascent-journey/que-xingzhou.webp" alt="阙行舟在炉盘旁执着半幅炉图">
      <template v-if="spiritAway">
        <div class="spirit-trail" :style="thread" :class="{ dispersed: f.dispersed }" aria-hidden="true"></div>
        <img class="forge-spirit" :style="{left:spiritX+'%'}" :class="{ dispersed: f.dispersed }" :src="characterArt(character,'guard')" alt="神念伏在盘背，本体仍守着炉脚">
      </template>
      <div v-if="inForge && f.recalled" class="return-mark" role="img" aria-label="返识阵的光已收回脚下"></div>
    </template>
    <template v-else-if="place === 'pass' && !j.pilgrimage.monument">
      <div class="pass-wind" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="drug-cart">
        <img src="/art/escort/cart.webp" alt="过青嶂的药车">
        <img class="load" src="/art/escort/parcels.webp" alt="">
        <i v-if="j.pass.sheltered && !j.pilgrimage.monument" aria-label="神念护住车灯"></i>
      </div>
    </template>
    <div v-else-if="place === 'home' && game.outerSea.location === 'ferry' && j.growth.cultivation >= 600" class="paired-lights" role="img" aria-label="静室两盏灯分处两侧，同时安稳"><i></i><i></i></div>
    <CompletionWorld v-if="j.growth.cultivation>=1800" :j="j" :near-forge="nearForge" :at-quay="atQuay" :casting="casting"/>
    <WalkingActor class="journey-actor" :class="{ airborne }" :character="character" label="你" :position="position" :pose="pose" :facing="facing" :moving="moving" :frame="frame"/>
  </div>
</template>

<style scoped src="./journey-world.css"></style>
