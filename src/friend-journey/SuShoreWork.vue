<script setup lang="ts">
import { computed } from "vue";
import type { SuAgenda, suAgendaEncounter } from "./agenda";
import { shoreWork } from "./agenda-calendar";
import { visitPoseAtlas, visitPoseFrames, type VisitPose } from "./visit-poses";

const props = defineProps<{
  encounter: NonNullable<ReturnType<typeof suAgendaEncounter>>;
  result?: SuAgenda["result"];
  month: number;
  active: boolean;
  status: string;
}>();
const emit = defineEmits<{ select: [] }>();
const work = computed(() => props.result && shoreWork(props.result.occurredAt, props.month));
function gesture(end: VisitPose, label: string, start: VisitPose = end) {
  const x = visitPoseFrames[end].x;
  return { end, label, x: -x, offset: `${x - visitPoseFrames[start].x}px` };
}
const pose = computed(() => {
  if (props.encounter === "away") return null;
  if (props.encounter === "waiting") return props.active
    ? gesture("unfold", "苏婉宁低头对照潮尺与手里的旧图", "greet")
    : gesture("greet", "苏婉宁抱着旧图，站在潮尺旁");
  const result = props.result;
  if (work.value === "pack")
    return gesture("close", "苏婉宁收拢测页，准备离岸", "unfold");
  if (work.value === "basket")
    return gesture("trace", "苏婉宁在药筐旁指着测页上的折角", "unfold");
  if (work.value === "copy")
    return gesture("unfold", "苏婉宁摊开测页，核对抄本");
  return result?.outcome === "together" && result.survey === "deep"
    ? gesture("close", "苏婉宁将深处的测页卷回图夹", "unfold")
    : gesture("trace", "苏婉宁展开测页，指尖停在近壁的水线上", "unfold");
});
</script>

<template>
  <div class="su-shore-work" :data-encounter="encounter" :data-pose="pose?.end" :data-work="work">
    <div class="shore-illustration" role="img" :aria-label="pose?.label ?? '石沿上留着一只空的副图夹'">
      <template v-if="pose">
        <svg :key="pose.end" viewBox="0 0 440 724" aria-hidden="true">
          <svg width="440" height="724" overflow="hidden">
            <image :href="visitPoseAtlas" :x="pose.x" width="2172" height="724"
              :style="{ '--starting-offset': pose.offset }" />
          </svg>
        </svg>
        <span v-if="encounter === 'waiting'" class="shore-gauge" aria-hidden="true"></span>
      </template>
      <img v-if="work === 'basket'" class="shore-basket" src="/art/initiation/ferry-drift-basket.webp" alt="" />
      <span v-else-if="encounter !== 'waiting'" class="shore-folio" aria-hidden="true">
        <i v-if="encounter === 'returned'"></i>
      </span>
    </div>
    <template v-if="encounter !== 'away'">
      <button type="button" class="shore-person" data-hotspot="tide-survey"
        aria-label="苏婉宁" :aria-description="status" :aria-pressed="active" @click="emit('select')"></button>
      <span class="shore-name" aria-hidden="true">苏婉宁</span>
    </template>
  </div>
</template>

<style scoped>
.su-shore-work {
  position: absolute;
  left: 91%;
  bottom: 9%;
  height: 30%;
  aspect-ratio: 440 / 724;
  transform: translateX(-50%);
  pointer-events: none;
  filter: drop-shadow(1px 3px 2px #18211ab3);
}
.su-shore-work svg { display: block; width: 100%; height: 100%; }
.shore-illustration > svg { transform: scaleX(-1); }
.shore-illustration { position: absolute; inset: 0; }
.su-shore-work .shore-person {
  position: absolute; inset: 0 6% 0 13%; margin: 0; padding: 0;
  border: 0; border-radius: 40% 40% 18% 18%;
  background: transparent; box-shadow: none; cursor: pointer; pointer-events: auto;
}
.shore-name {
  position: absolute; left: 50%; bottom: 101%; transform: translateX(-50%);
  white-space: nowrap; padding: 3px 7px; background: #122b24ef; color: #f5e3bb;
  border-bottom: 1px solid #b19a68; font-size: 13px; opacity: 0;
}
.shore-person:is(:hover, :focus-visible) + .shore-name { opacity: 1; }
.shore-person:focus-visible { outline: 2px solid #ddc185; outline-offset: 2px; }
.shore-gauge {
  position: absolute;
  bottom: 2%;
  right: 9%;
  width: 4%;
  height: 67%;
  border-radius: 2px;
  transform: rotate(9deg);
  transform-origin: bottom;
  background:
    repeating-linear-gradient(to top, transparent 0 7%, #513b2b 7% 8.5%) right / 70% 100% no-repeat,
    linear-gradient(to top, #66583c 0 15%, transparent 25%),
    linear-gradient(90deg, #795a36, #e1c58b 42%, #b49968 76%, #5b412c);
}
.shore-folio {
  position: absolute;
  bottom: -1%;
  left: 55%;
  width: 46%;
  height: 9%;
  transform: rotate(-7deg) skewX(-20deg);
  border: 1px solid #72593d;
  border-radius: 2px;
  background: repeating-linear-gradient(3deg, #796147 0 2px, #927450 3px 4px);
  box-shadow: 0 2px #42372b, 1px 4px 3px #1c221cb3;
}
.su-shore-work[data-encounter="returned"] .shore-folio { left:-18%; width:33%; bottom:1%; }
.shore-folio::before {
  content: "";
  position: absolute;
  right: 93%;
  bottom: 30%;
  width: 92%;
  height: 104%;
  border: 1px solid #84684b;
  background: linear-gradient(95deg, #a4845c, #776049 86%, #43382c);
  transform: skewY(13deg);
}
.shore-folio::after {
  content: "";
  position: absolute;
  top: -3%;
  left: 20%;
  width: 9%;
  height: 110%;
  background: #5b4f3a;
}
.shore-folio i { position: absolute; inset: 6% 7% 8% 3%; background: #ccbf9e; }
.shore-basket { position:absolute; bottom:0; left:-39%; width:48%; filter:brightness(.89) drop-shadow(1px 3px 2px #16221b88); }
.su-shore-work[data-work="pack"] .shore-folio { transform:rotate(-13deg) skewX(-14deg); }
.su-shore-work[data-work="pack"] .shore-folio::before { right:0; bottom:12%; transform:none; z-index:1; }
.su-shore-work[data-work="pack"] .shore-folio::after { left:44%; z-index:2; }
@media (prefers-reduced-motion: no-preference) {
  .su-shore-work image { animation: turn-page 1.15s steps(1, end); }
  @keyframes turn-page { from { transform: translateX(var(--starting-offset)); } to { transform: translateX(0); } }
}
</style>
