<script setup lang="ts">
import { queRemaining } from "./old-acquaintances";
import { computed, ref, watch } from "vue";
import { characterArt, heroArt } from "../presentation/art";
import type { State } from "../world";
import { atSuWater } from "./su-return";
import FordAnchor from "./FordAnchor.vue";
import SuChartFigure from "./SuChartFigure.vue";
import { trialReadings } from "./tide-readings";

const props = defineProps<{ game: State; atQuay: boolean }>();
const j = computed(() => props.game.nascentJourney);
const t = computed(() => j.value.voyage);
const far = computed(() => j.value.location === "trialBank");
const stream = computed(() => far.value || j.value.location === "ferry" && props.atQuay);
const spirit = computed(() => characterArt(heroArt(props.game.social.gender, props.game.realm),"guard"));
const read = computed(() => trialReadings(j.value));
const hasSpirit = computed(() => t.value.guard && !t.value.returned);
const legacy = computed(() => j.value.ending.legacy);
const afloat = computed(() => legacy.value.pilot === "sailed" && atSuWater(props.game));
const atGauge = computed(() => atSuWater(props.game) && (far.value && legacy.value.pilot === "returned" && !t.value.domain ||
  !far.value && legacy.value.chart && legacy.value.pilot === "none"));
const showingDomain = ref(false);
watch(() => t.value.domain, (active, before, onCleanup) => {
  if (!active || before || j.value.location !== "trialBank") return;
  showingDomain.value = true;
  const timer = setTimeout(() => { showingDomain.value = false; }, 3200);
  onCleanup(() => { clearTimeout(timer); showingDomain.value = false; });
});
const boatPhase = computed(() => far.value
  ? t.value.returned ? "landed" : t.value.adrift ? "lost" : t.value.fused ? "close" : "incoming"
  : t.value.launched ? "away" : "moored");
</script>

<template>
  <div v-if="stream" class="tidal-field" :class="{ far, orchard: t.bank === 'orchard', fused:t.fused, adrift:t.adrift, sheltered:t.domain }" :data-boat="boatPhase">
    <div class="current-traces" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="remote-lamp" v-if="t.bank !== 'none' && !j.gate.opened" :class="{paired: t.guard || t.fused}" role="img" aria-label="对岸细小的接应灯隔江明灭"><i></i><i></i></div>
    <div v-if="far || !t.returned" class="boat-position" :aria-label="({moored:'轻艇系在古渡石埠',away:'空舟已顺水驶向谷口',incoming:'空舟从远岸逐浪而来',lost:'空舟正偏进左侧回汊',close:'空舟已脱出回流，逼近接舟石阶',landed:'空舟已系上接舟桩'})[boatPhase]" role="img">
      <img src="/art/nascent-journey/empty-skiff.webp" alt=""><i></i><b v-if="t.pair === 'forgeRoot' && !t.fused" class="forge-blank" aria-label="舟侧缆绳吊着一枚器胎"></b>
    </div>
    <div v-if="afloat" class="pilot-skiff" :class="{approaching:far,grounded:legacy.chart?.grounded}" role="img"
      :aria-label="legacy.chart?.grounded ? '测舟停在浅湾，苏婉宁已经收舵' : '苏婉宁独自掌舵，循两岸水尺寻找回汊'">
      <img class="pilot-hull" src="/art/nascent-journey/empty-skiff.webp" alt="">
      <SuChartFigure pose="close" label="苏婉宁立在舟尾" class="aboard"/>
    </div>
    <SuChartFigure v-if="atGauge" :pose="far ? 'unfold' : 'trace'" class="at-gauge"
      :label="far ? '归来的苏婉宁在接舟岸展开实测图' : '苏婉宁在旧驿对着水纹校图'"/>
    <FordAnchor v-if="far && t.ridgeAnchor && !j.gate.ridgeSkiff" class="quay-anchor" :cut="t.ridgeAnchor==='set'"
      :label="t.ridgeAnchor==='set' ? '双股索已经割断，铁锚卡在青嶂石喉的水下' : t.ridgeAnchor==='kept' ? '桩影里的船已经靠岸，豁齿铁锚仍挂在盘好的双股索上' : '豁齿铁锚与双股索还在船边'"/>
    <i v-if="far && t.pair === 'forgeRoot' && t.farRead && !t.guard && !t.adrift && !t.fused" class="taut-mooring" role="img" :aria-label="t.bank === 'orchard' ? '水下根须上的缆被拉紧' : '石脚上绷紧的缆随浪轻颤'"></i>
    <div v-if="t.adrift" class="rescue-light" role="img" aria-label="回汊边的副标仍亮"></div>
    <template v-if="hasSpirit">
      <img class="reach-spirit" :src="spirit" alt="神念与本体分处，两岸各有守处">
      <i class="signal-arc" aria-hidden="true"></i>
    </template>
    <b v-if="(far ? t.farRead : t.nearRead)" class="scale-mark" :title="far ? read.farText : read.nearText" role="img" :aria-label="far ? read.farText : read.nearText"></b>
    <div v-if="far && t.returned" class="worker-shelter" :class="{saved:t.domain}">
      <b v-if="j.fullWorks.wharfGear && j.fullWorks.landing !== 'spentTube' && j.fullWorks.landing !== 'spentRope'" class="wharf-gear" :class="j.fullWorks.wharfGear" role="img" :aria-label="j.fullWorks.wharfGear==='tube'?'渡工收起的排水竹筒':'渡工盘好的牵舟长索'"></b>
      <i v-if="showingDomain" aria-label="小域隔开回潮"></i>
      <img src="/art/foundation-journey/frontier-boatman.webp" :alt="t.domain ? '渡工已越过水阶，站到本体身旁' : '渡工在湿滑的石阶边等候回潮'">
    </div>
  </div>

  <div v-else-if="j.location === 'valley'" class="valley-spring" :class="{found:j.valley.surveyed, held:j.valley.held, lured:j.valley.lured, newgrowth:j.valley.outcome === 'seed'}">
    <i v-if="j.valley.rill" class="rill-run" role="img" aria-label="旧水槽把泉水引到下游药畦"></i>
    <i v-if="j.valley.surveyed" class="root-ripple" aria-label="泉眼仍然通向根床"></i>
    <template v-if="j.valley.held && j.valley.outcome === 'none'"><img class="root-spirit" :src="spirit" alt="神念正守着泉下的活根"></template>
    <img class="marten" src="/art/qi-people-beasts/herb-marten.webp" :alt="j.valley.lured ? '守兽已沿声音退到山径深处' : '守药兽蹲在根床旁'">
    <img v-if="queRemaining(game)>0 && j.people?.trail!=='tracks' && j.valley.lured && j.valley.outcome === 'none'" class="valley-guest" src="/art/nascent-journey/que-xingzhou.webp" alt="阙行舟在上坡药路等候">
    <div v-if="j.valley.outcome === 'seed'" class="sprouts" role="img" aria-label="留下的药种在泉边抽芽"><i></i><i></i><i></i></div>
  </div>

  <div v-else-if="j.location === 'steles'" class="stele-field" :data-layers="j.steles.layers" :data-returned="j.steles.recalled">
    <i v-if="j.steles.roped" class="stone-cord" role="img" aria-label="返识绳从灯座伸向碑前"></i>
    <div v-if="j.steles.layers" class="stone-stars" role="img" :aria-label="'石上已读出'+j.steles.layers+'层星位'">
      <i></i><i></i><i v-if="j.steles.layers >= 2"></i><i v-if="j.steles.layers >= 3"></i>
    </div>
    <span v-if="j.steles.inside && j.steles.layers < 3" class="reflected-star" role="img" aria-label="下方的亮星随水影轻晃，石上的星孔不动"></span>
    <img v-if="j.steles.inside" class="stele-spirit" :src="spirit" alt="神念已穿过石面，在碑阴读星">
  </div>
</template>

<style scoped src="./voyage-world.css"></style>
