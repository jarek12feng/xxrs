<script setup lang="ts">
import { computed, onMounted, watch } from "vue";
import type { State } from "../world";
import { heroPoseArt } from "./art";
import { usePaintedBackdrop } from "./scene-backdrop";
import PracticeActor from "./PracticeActor.vue";
import { practiceMotionFrames } from "./practice-motion";
import RetreatStage from "./retreat/RetreatStage.vue";
import { retreatFrames, retreatSpan } from "./retreat/timeline";
import { useActorPlayback } from "./actor-action/use-actor-playback";
import type { DailyAction } from "./volume-practice";

const props = defineProps<{ action: DailyAction; game: State }>();
const emit = defineEmits<{ done: [] }>();
const { frame, play, stop } = useActorPlayback<number>({
  onEnd(reason) { if (reason !== "disposed" && reason !== "replaced") emit("done"); },
});
const retreat = props.action.activity === "cultivate";
const plate = usePaintedBackdrop(() => retreat ? "" : props.action.image);
const waiting = computed(() => !retreat && plate.value !== props.action.image);
const main = props.game.journey.main;
const duty = props.action.activity === "work";
const field = duty && main === "spring" && props.game.realm < 2;
const survey = props.action.id === "cutKit" && main === "breath";
const channel = duty && !field && (props.game.realm > 0 || main === "blade" || survey);
const beat = computed(() => Math.min(2, Math.floor((frame.value ?? 11) / 4)));
const pose = computed(() => beat.value === 0 ? "settle" : "meditate");
const art = channel && props.game.social.gender !== "female"
  ? heroPoseArt(props.game, main === "blade" ? "blade" : main === "spring" ? "spring" : "breath") : "";
const cell = computed(() => [0, 0, 1, 1, 2, 2, 3, 3, 2, 1, 0, 0][frame.value ?? 11]!);
const leaf = computed(() => field && (frame.value ?? 0) >= 8);
const caption = computed(() => {
  const words = {
    study: ["展卷", "细读心诀", "合卷默记"],
    gather: ["辨叶", "采下药草", "收进药篓"],
    rest: ["敛息", "温养经脉", "收功"],
    meditate: ["凝神", "分念", "归一"],
    work: field && props.game.realm === 1 ? ["松土", "疏理药畦", "察看新芽"]
      : field ? ["松土", "掘开根旁的土", "拣根入篓"]
      : survey ? ["凝神", "循水探脉", "记下流向"]
      : channel && main === "blade" && !props.game.realm ? ["提剑", "斩开藤蔓", "收剑"]
      : channel && main === "blade" ? ["凝神", "引剑气", "敛锋"]
      : channel ? ["凝神", "运劲", "收势"] : ["辨叶", "摘下嫩叶", "收篓"],
    cultivate: [],
  };
  return words[props.action.activity][beat.value];
});
function animate(start = 0) {
  if (!retreat) return play(practiceMotionFrames);
  // Leave the last beat on the actual elapsed months before returning to the field.
  play(retreatFrames(props.action.timeline.months).map(f => ({
    ...f, value: Math.min(1, start + (1 - start) * f.value / .84),
  })));
}
onMounted(() => { if (!waiting.value) animate(); });
watch([() => props.action, waiting], ([now, loading], [old]) => {
  if (loading) return;
  // A chain of sittings shares one pose and one clock, even at a new save step.
  animate((frame.value ?? 1) * old.timeline.months / now.timeline.months);
});
</script>

<template>
  <section class="daily-action" :data-activity="action.activity" :data-beat="beat"
    :class="{ field, channel, waiting }" :aria-label="action.label" @click="waiting ? emit('done') : stop()">
    <RetreatStage v-if="retreat" :timeline="action.timeline" :progress="frame ?? 1" :playing="frame !== null" />
    <template v-else>
      <img class="plate" :src="action.image" alt="" />
      <div class="sunlight" aria-hidden="true"></div>
      <div class="caption">
        <span>{{ action.label }} · {{ retreatSpan(action.timeline.months) }}</span>
        <strong :key="beat">{{ caption }}</strong>
      </div>
      <div class="figure">
        <div v-if="art" class="casting" :data-cell="cell" aria-hidden="true"
          :style="{ backgroundImage: 'url(' + art + ')', backgroundPosition: (cell % 2) * 100 + '% ' + Math.floor(cell / 2) * 100 + '%' }" />
        <PracticeActor v-else :activity="leaf || (duty && !field) ? 'gather' : action.activity"
          :realm="game.realm" :gender="game.social.gender" :age="game.age"
          :frame="leaf ? ((frame ?? 11) - 8) * 3 : frame" :pose="pose" :settled="false" :label="action.label" />
        <div v-if="field && !leaf && [3,6,8].includes(frame ?? -1)" :key="frame ?? 0" class="soil" aria-hidden="true">
          <i v-for="n in 5" :key="n" :style="{'--n':n}"></i>
        </div>
        <div v-if="channel || action.activity === 'rest' || action.activity === 'meditate'" class="current" aria-hidden="true"></div>
      </div>
      <strong v-if="beat === 2 && game.qiJourney.volume?.feedback" class="tally">{{ game.qiJourney.volume.feedback }}</strong>
    </template>
  </section>
</template>
<style scoped>
.daily-action {
  position:relative; overflow:hidden; isolation:isolate; min-width:0; min-height:0;
  background:#112a28; margin:0; color:#fff0c9; cursor:pointer;
  border-right: 1px solid #cfad7060;
  animation:arrive .32s ease-out both;
}
.daily-action.waiting { animation: none; background: transparent; border-color: transparent; }
.daily-action.waiting > * { visibility: hidden; }
.plate,.sunlight { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:50% 62% }
.sunlight { background:linear-gradient(150deg,#131c32ab,transparent 55%,#f9ac473d); opacity:.65; transition:opacity .9s }
[data-beat="1"] .sunlight {opacity:.25}
[data-beat="2"] .sunlight {opacity:1}
.caption {position:absolute; left:5%; top:7%; background:#0c2424da; border-left:3px solid #dbb36f; padding:.7em 1.2em}
.caption strong {display:block; font-size:1.35em; letter-spacing:.08em;animation:arrive .3s both}
.figure {position:absolute;left:50%; bottom:18%;height:49%;aspect-ratio:1;translate:-50% 0;filter:drop-shadow(0 4px 3px #10191055)}
.figure :deep(.character-sprite) {height:100%;width:100%;object-fit:contain;object-position:bottom}
.field {container-type:size}
.field .figure {
  --paint:max(100cqh, calc(100cqw * 941 / 1672));
  height:calc(var(--paint) * .29); bottom:calc(38% - var(--paint) * .065);
}
.soil {position:absolute; bottom:3%;left:78%}
.soil i {position:absolute;height:4px;width:6px;border-radius:50%;background:#815630;animation:dirt .32s ease-out both}
.casting {width:200%;height:100%;margin-left:-50%;background-size:200% 200%;background-repeat:no-repeat}
.current {position:absolute;left:22%;right:22%;bottom:6%;height:17%;border:2px solid #b8f7d9aa;border-radius:50%;box-shadow:0 0 21px #7edde288;animation:flow 1.4s ease-out infinite}
.daily-action:is([data-activity="rest"], [data-activity="meditate"]) .current {transition:opacity .42s ease-out, scale .42s ease-out}
.daily-action:is([data-activity="rest"], [data-activity="meditate"])[data-beat="2"] .current {animation:none;opacity:0;scale:.68}
.tally {position:absolute;bottom:3%;left:50%;translate:-50% 0;width:max-content;max-width:92%;text-align:center;background:#09201fee;padding:.45em 1em;animation:arrive .25s ease-out both}
.daily-action :deep(.retreat-stage) {height:100%}
.daily-action :deep(.retreat-moon) {display:none}
.daily-action :deep(.retreat-figure) {bottom:12%;width:35%;height:53%}
.daily-action :deep(.retreat-breath) {bottom:12%;width:28%;margin-left:-14%}
.daily-action :deep(.retreat-clock small),.daily-action :deep(.retreat-end),.daily-action :deep(.retreat-heading small) {font-size:15px}
@keyframes dirt {0%,100%{opacity:0}35%{opacity:1;transform:translate(calc(var(--n)*5px - 14px),calc(-5px - var(--n)*2px))}100%{transform:translateX(calc(var(--n)*8px - 20px))}}
@keyframes arrive {from {opacity:0}}
@keyframes flow {0%{opacity:0;scale:.5}48%{opacity:1}100%{opacity:0;scale:1.25;translate:0 -40%}}
@media(prefers-reduced-motion:reduce){.daily-action,.daily-action * {animation:none; transition:none}}
</style>
