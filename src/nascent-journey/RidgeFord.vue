<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { heroArt } from "../presentation/art";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import WalkingActor from "../scene2d/WalkingActor.vue";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import type { State } from "../world";
import { ridgeAppeal, ridgeAxleMark, ridgeError, ridgeField, ridgeSurveyReading, type RidgeMove } from "./ridge-survey";
import RidgeCurrent from "./RidgeCurrent.vue";
import type { NascentJourneyAction, NascentJourneyMove } from "./rules";
import { nascentJourneyView } from "./view";

const props=defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[intent:{type:"nascentJourney";action:NascentJourneyAction}];exit:[]}>();
const j=computed(()=>props.game.nascentJourney);
const survey=computed(()=>j.value.voyage.ridgeSurvey!);
const points=[
  {id:"bridge-north",label:"残桩下的桥影",x:25,y:51,actions:["probeRidgeSpan"]},
  {id:"ridge-drift",label:"桩背的浮叶",x:46,y:63,actions:["castRidgeFloats"]},
  {id:"ridge-rule",label:"棚下旧渡尺",x:89,y:41,actions:["alignRidgeRule"]},
  {id:"ridge-cart",label:"试渡空车",x:26,y:85,actions:["mendRidgeAxle","driveRidgeSpan","driveRidgeMiddle","driveRidgeSouth"]},
  {id:"pass-road",label:"通往行前居的山路",x:11,y:63,actions:["returnHome"]},
];
const appeal=computed(()=>ridgeAppeal(props.game));
const canLift=computed(()=>!ridgeError(j.value,"liftRidgeMiddle"));
const hotspots=computed(()=>{
  const visible=points.map(p=>p.id==="ridge-cart" && survey.value.crossed ? {...p,x:81,y:53,label:"南岸卸车棚的空车"} : p);
  if (canLift.value) visible.push(
    {id:"ford-middle",label:"中桩背水面",x:50,y:51,actions:["liftRidgeMiddle"]},
    {id:"ford-south",label:"南桩背水面",x:74,y:49,actions:["liftRidgeSouth"]},
  );
  return visible;
});
const selected=ref("");
const stage = ref<InstanceType<typeof NarrativeStage>>();
onMounted(() => {
  const scene = stage.value?.$el as HTMLElement | undefined;
  scene?.querySelector<HTMLButtonElement>('[data-hotspot="ridge-rule"]')?.focus({ preventScroll: true });
});
const crossing=ref(false);
const lifting=ref(false);
function finishCrossing(event: AnimationEvent) {
  if (event.animationName.startsWith("ford-cross")) crossing.value = false;
}
const released=ref(false);
watch(survey, (now,previous)=>{
  if (!now?.crossed || previous?.crossed || !previous ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  crossing.value=true;
  lifting.value=previous.axleAt!==null;
});
watch(()=>survey.value.floated, done=>{released.value=done;});

const chosen=computed(()=>hotspots.value.find(p=>p.id===selected.value));
const rows=computed(()=>nascentJourneyView(props.game).actions.filter(row=>chosen.value?.actions.includes(row.kind)));
const reading=computed(()=>{
  const id=selected.value;
  if (id==="ford-middle" || id==="ford-south") return ridgeSurveyReading(j.value,"castRidgeFloats") || ridgeSurveyReading(j.value,"alignRidgeRule") || "车夫把湿图摊在膝上。三座残墩外，一串浮叶正贴着桩背打转。";
  if(id==="ridge-cart") return survey.value.crossed ? ridgeField(j.value) : ridgeAxleMark(props.game);
  const kind: RidgeMove | undefined=id==="bridge-north"?"probeRidgeSpan":id==="ridge-drift"?"castRidgeFloats":id==="ridge-rule"?"alignRidgeRule":undefined;
  return kind ? ridgeSurveyReading(j.value,kind) : "";
});
const actor=useSceneApproach({animated:()=>true,initial:{x:43,y:88}});
const {position,moving,frame,facing}=actor;
function select(id:string){
  const p=hotspots.value.find(point=>point.id===id);
  if(!p) return;
  selected.value=id;
  const standX = id === "ridge-cart" ? (survey.value.crossed ? 68 : 43) : Math.max(20,Math.min(75,p.x-6));
  actor.walkTo({x:standX,y:87},undefined,p.x);
}
function act(kind:NascentJourneyMove) {
  if(props.busy || !rows.value.some(row=>row.kind===kind && !row.error)) return;
  actor.skip();selected.value="";emit("act",{type:"nascentJourney",action:{kind}});
}
const redThread=computed(()=>survey.value.turn==="middle"?"M170 610 Q265 635 434 584 Q529 547 495 526 Q569 497 806 520":"M170 610 Q340 637 545 592 Q755 572 710 537 Q755 495 806 520");
</script>
<template>
  <NarrativeStage ref="stage" class="ridge-ford" stage-key="ridge-ford" image="/art/nascent-journey/ridge-ford.webp" @animationend="finishCrossing"
    title="青嶂 · 漫水旧桥" :body="ridgeField(j)" :goal="j.note || ridgeField(j)" :hotspots="hotspots" :active="selected"
    compact-inspector @select="select" @close="selected='';actor.cancel()">
    <template #heading-actions><button type="button" data-ridge-exit :disabled="busy" @click="emit('exit')">回青嶂山口</button></template>
    <template #prop-ford-middle><span class="ford-wake prop-art" aria-hidden="true"/></template>
    <template #prop-ford-south><span class="ford-wake prop-art" aria-hidden="true"/></template>
    <template #prop-ridge-rule><span aria-hidden="true" class="survey-rule prop-art" :class="{aligned:survey.aligned}"></span></template>
    <template #prop-ridge-cart>
      <span v-if="lifting && crossing" class="lift-wheel" aria-hidden="true"/>
      <img class="ford-cart prop-art" :class="[survey.turn,{crossed:survey.crossed,damaged:survey.axleAt!==null,crossing}]" src="/art/escort/cart.webp"
        :alt="survey.crossed?'牵过水的空车停在南岸卸货棚':survey.axleAt!==null?'车辕斜搁着，折轴的空车停在北岸':'卸掉药箱的空车停在北岸待渡'">
    </template>
    <template #world>
      <RidgeCurrent v-if="lifting && crossing" :character="heroArt(game.social.gender,game.realm)" :turn="survey.turn"/>
      <svg v-if="survey.floated || survey.crossed" class="float-lines" viewBox="0 0 1000 1000" preserveAspectRatio="none" role="img" :aria-label="survey.floated ? ridgeSurveyReading(j,'castRidgeFloats') : '空车在南岸留下过河的轮印'">
        <g v-if="survey.floated" :class="{released}">
          <g v-if="released" class="drift-wood" aria-hidden="true">
            <g><rect x="-6" y="-3" width="13" height="6" rx="2"/><animateMotion dur="2.4s" fill="freeze" path="M170 624 Q490 675 915 685"/></g>
            <g><rect x="-7" y="-3" width="14" height="6" rx="2"/><animateMotion dur="4s" fill="freeze" :path="redThread"/></g>
          </g>
          <path class="white-line" d="M170 624 Q490 675 915 685"/><path class="red-line" :d="redThread"/>
          <ellipse cx="915" cy="685" rx="7" ry="3.5"/><ellipse cx="806" cy="520" rx="7" ry="3.5"/>
        </g>
      </svg>
      <WalkingActor class="ford-actor" :character="heroArt(game.social.gender,game.realm)" label="你" :position="position" :moving="moving" :frame="frame" :facing="facing" :pose="lifting && crossing ? 'guard' : 'idle'"/>
    </template>
    <template #status><p v-if="!selected && appeal" class="ford-call" role="status">{{appeal}}</p></template>
    <template #notes>
      <p v-for="k in (['probeRidgeSpan','castRidgeFloats','alignRidgeRule'] as const)" :key="k">{{ridgeSurveyReading(j,k)}}</p>
    </template>
    <p v-if="reading">{{reading}}</p>
    <p v-if="selected==='ridge-cart' && appeal">{{appeal}}</p>
    <article v-for="row in rows" :key="row.kind">
      <button :data-journey-action="row.kind" :disabled="busy || !!row.error" @click="act(row.kind)">{{row.label}}<small v-if="row.months"> · {{row.months}}月</small></button>
      <p v-if="row.detail">{{row.detail}}</p>
      <p v-if="row.error">{{row.error}}</p>
    </article>
  </NarrativeStage>
</template>
<style scoped>
.float-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.float-lines path{fill:none;stroke-width:2.5;stroke-linecap:round;vector-effect:non-scaling-stroke;filter:drop-shadow(0 1px 1px #192d2b)}
.white-line{stroke:#efe4bf}.red-line{stroke:#a44c32}.float-lines ellipse{fill:#d4aa77;stroke:#453c28;stroke-width:1}
.ridge-ford :deep([data-hotspot="ridge-rule"]) {width:8%;min-width:44px}
.survey-rule {display:block;width:100%;height:5px;transform:rotate(-24deg);background:repeating-linear-gradient(90deg,#b69264 0 15%,#483c29 16% 18%);box-shadow:0 1px 2px #382d21}
.survey-rule.aligned {transform:rotate(-8deg)}
.ridge-ford :deep([data-hotspot="ridge-cart"]) {width:14%;height:auto;transform:translate(-50%,-100%)}
.ridge-ford :deep([data-hotspot="ridge-cart"]:has(.crossed)) {width:9%}
.ford-cart {display:block;width:100%;filter:drop-shadow(0 4px 2px #2b2522aa)}
.ford-cart.damaged {transform:rotate(9deg)}
.ford-call {margin-top:8px;padding-top:8px;border-top:1px solid #ad8353;pointer-events:none}
.lift-wheel {position:absolute;inset:73% 5% -6%;border:2px solid #ffedc0;border-radius:50%;box-shadow:0 0 9px 2px #9efbe3,inset 0 0 11px #affef5}
.ford-wake {display:block;width:clamp(60px,8vw,128px);height:14px;border-bottom:3px double #c4fbf8;border-radius:50%;filter:drop-shadow(0 1px 3px #16495b)}
.ridge-ford :deep([data-hotspot="ridge-cart"]:has(.crossing)) {z-index:2}
.ford-cart.crossed {filter:brightness(1.13) drop-shadow(0 2px 2px #251b14)}
.red-line,.white-line{opacity:.75}.drift-wood rect{fill:#c6a681;stroke:#574d3c;stroke-width:1.5}
.released path{stroke-dasharray:1100;animation:strand-out 3.8s ease-out both}
@keyframes strand-out{from{stroke-dashoffset:1100}to{stroke-dashoffset:0}}
@media(prefers-reduced-motion:no-preference){
  .ridge-ford :deep([data-hotspot="ridge-cart"]:has(.crossing)) {animation:ford-cross 2.5s ease-in-out}
  .ridge-ford :deep([data-hotspot="ridge-cart"]:has(.south)) {--bend-x:74%}
  .ridge-ford :deep([data-hotspot="ridge-cart"]:has(.middle)) {--bend-x:51%}
  @keyframes ford-cross {0%{left:26%;top:85%;width:14%}28%{left:24.5%;top:61%;width:11%}65%{left:var(--bend-x);top:57%;width:10%}100%{left:81%;top:53%;width:9%}}
}
@media(prefers-reduced-motion:reduce){.drift-wood{display:none}.released path{animation:none}}
.ford-actor{width:11%;height:26%}
.ridge-ford :deep(.narrative-inspector article p){margin:3px 0 7px;font-size:var(--scene-panel-detail, 14px)}
@media(min-width:901px){.ridge-ford :deep(.narrative-inspector){left:2%;right:auto;top:auto!important;bottom:8%!important;width:clamp(290px,31%,455px);max-height:52%}}
</style>
