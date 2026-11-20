<script setup lang="ts">
import { computed } from "vue";
import SnowPassVista from "./SnowPassVista.vue";
import type { JourneyPlace, NascentJourney } from "./state";
const props = defineProps<{j:NascentJourney;nearForge:boolean;atQuay:boolean;site?:JourneyPlace;casting?:boolean}>();
const place = computed(() => props.site ?? props.j.location);
const plan = computed(() => props.j.works.plan);
const stage = computed(() => props.j.fullWorks.phase);
const publicUse = computed(() => props.j.pilgrimage.monument);
const monumentSite = computed(() => plan.value === "lamp" ? place.value === "estate" :
  plan.value === "locks" ? place.value === "trialBank" : place.value === "furnace" && props.nearForge);
const lampScene = computed(() => plan.value === "lamp" && (place.value === "orchard" || place.value === "estate"));
const lockScene = computed(() => plan.value === "locks" && (place.value === "ferry" && props.atQuay || place.value === "trialBank"));
const beaconScene = computed(() => plan.value === "beacon" && (place.value === "gate" || place.value === "furnace" && props.nearForge));
const stars = [[18,37],[32,30],[49,32],[68,23],[77,15]];
const lanterns = [[12,48],[22,42],[30,45],[36,38]];
</script>
<template>
  <div class="completion-field" :data-site="place" :data-phase="stage" :class="{public:publicUse, handed:j.pilgrimage.first, witnessed:j.pilgrimage.second, failed:j.fullWorks.failed}">
    <div v-if="lampScene && j.fullWorks.installed" class="waters" role="img" :aria-label="stage===0?'旧干旁新挖的细渠还露着白砂':stage===1?'梨园新渠已见水，药庄末段仍干':'泉水逐畦放过分水板，沿山脊亮到梨园'">
      <div class="rills" :class="{flow:stage>0 && (place==='orchard'||stage>1)}"><i/><i/><i/></div>
      <div v-if="place==='estate'" class="sluice" :class="{lift:stage>1}"><i/></div>
      <template v-if="stage>0 && place==='orchard'"><i v-for="([x,y],i) in lanterns" :key="x" class="village-lamp" :style="{left:x+'%',top:y+'%', '--wait':i*.45+'s'}"/></template>
      <img v-if="publicUse && place==='estate'" class="farmer" src="/art/foundation-journey/healer-sister.webp" alt="种药人在畦尾依刻换水">
      <img v-if="publicUse && place==='orchard'" class="pear-keeper" src="/art/foundation-journey/frontier-mentor.webp" alt="园中人照料分水石旁的新枝">
    </div>
    <div v-if="lockScene && j.fullWorks.installed" class="convoy" role="img" :aria-label="publicUse?'闸工自看水尺，重舟依次过闸':stage?'载货重舟拖着尾浪驶入下闸':'首班重舟系在上闸候发'">
      <div class="river-staff"/><div v-for="i in 3" :key="i" class="freighter" :class="'ship-'+i"><img src="/art/review-fixes/survey-boat.webp" alt=""><i/>
        <span v-if="i===1 && place==='trialBank' && stage===1" class="seed-freight aboard" role="img" aria-label="末舟装着扎紧的春种袋"><b/><b/><b/></span>
      </div>
      <template v-if="place==='trialBank' && stage >= 1">
        <img v-if="j.fullWorks.landing !== 'lostSkiff'" class="side-skiff" src="/art/nascent-journey/empty-skiff.webp" alt="侧渡小艇系在末舟旁">
        <span v-if="stage>=2 && j.fullWorks.landing && j.fullWorks.landing !== 'lostSeed'" class="seed-freight ashore" role="img" aria-label="扎口的春种袋"><b/><b/><b/></span>
      </template>
      <span v-if="place==='trialBank' && j.pilgrimage.second" class="schedule" role="img" aria-label="岸边木牌刻出药船和客船的班次">药舟 · 客舟</span>
      <img v-if="publicUse" class="keeper" src="/art/foundation-journey/frontier-boatman.webp" alt="闸工亲自放行，无需元婴守闸">
    </div>
    <div v-if="beaconScene && j.fullWorks.installed" class="star-passage" role="img" :aria-label="stage>1?'副标贯穿门隙，银叶循反刻穿过层云':'主星旁的暗星偏离旧位，隔云相应'">
      <div class="sky-route"><i v-for="([x,y],i) in stars" :key="x" class="sky-mark" :style="{left:x+'%',top:y+'%', '--wait':i*.32+'s'}"/><i class="silver-leaf"/></div>
      <div class="anchor-ring"/><span v-if="j.pilgrimage.second && place==='gate'" class="return-chart" role="img" aria-label="后来人把新画的星图留在闸边石龛"/>
      <img v-if="publicUse && (place==='furnace' ? !j.pilgrimage.first : j.pilgrimage.second)" class="wayfarer" src="/art/characters/hero-female.webp" :alt="place==='gate'?'后来的行者循公共归星抵门':'炉旁行者正借用归标'">
    </div>
    <div v-if="monumentSite && j.growth.cultivation === 2400" class="standing-stone" role="img" :aria-label="publicUse?'记下工程来历与行用之法的石碑':'尚待刻字的界石'" :class="{engraved:publicUse}">
      <b v-if="publicUse">{{plan==='lamp'?'守灯续脉':plan==='locks'?'开潮共闸':'问路远照'}}</b>
    </div>
    <SnowPassVista v-if="publicUse && place==='pass'" :opened="j.pilgrimage.pass" :casting="!!casting"/>
  </div>
</template>
<style scoped src="./completion-world.css"></style>
