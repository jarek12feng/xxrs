<script setup lang="ts">
import RealmField from "./presentation/RealmField.vue";
import { daoForms, type LineageForm } from "./golden-core/lineage";
import { arrayWork, realmHarvest } from "./realm-work";
import { computed, onMounted, watch, ref } from "vue";
import { practiceScenes } from "./presentation/practice-scene";
import { practiceBeats } from "./presentation/practice-activity";
import RetreatStage from "./presentation/retreat/RetreatStage.vue";
import { retreatFrames, retreatSpan, type RetreatTimeline } from "./presentation/retreat/timeline";
import { useActorPlayback } from "./presentation/actor-action/use-actor-playback";
import { usePageVisible } from "./presentation/usePageVisible";
import type { Activity } from "./core";
import PracticeActor from "./presentation/PracticeActor.vue";
import { practiceAtlas, practiceMotionFrames } from "./presentation/practice-motion";
import ItemArt from "./presentation/ItemArt.vue";
import { type Pose } from "./presentation/art";

const pageVisible = usePageVisible();
const props = defineProps<{
  retreat?: RetreatTimeline;
  activity: Activity;
  playing: boolean;
  gender?: string | null;
  form?: LineageForm;
  realm?: number; age?: number;
  location?: string;
  serial?: number;
  continuous?: boolean;
  result?: string;
  elapsedMonths?: number;
}>();
const retreatPlayback = useActorPlayback<number>();
const hasPlayed = ref(!!props.elapsedMonths);

const actionPlayback = useActorPlayback<number>({
  onEnd: reason => {
    if (reason === "completed" && props.continuous && props.playing && pageVisible.value && !actionPlayback.reduced.value) playAction();
  },
});
function playAction() {
  actionPlayback.play(practiceMotionFrames);
}
function syncPlayback() {
  actionPlayback.stop(); retreatPlayback.stop();
  if (!props.playing) return;
  hasPlayed.value = true;
  if (props.retreat) retreatPlayback.play(retreatFrames(props.retreat.months));
  else playAction();
}
onMounted(syncPlayback);
watch(() => [props.playing, props.activity, props.serial, props.retreat], syncPlayback);
const duty = computed(() => props.activity === "work" ? arrayWork(props.realm) : undefined);
const harvest = computed(() => props.activity === "gather" ? realmHarvest(props.realm) : undefined);
const channel = computed(() => duty.value ?? harvest.value);
const sites = [
  { name: "灵田泉眼", image: "/art/realm-actions/vein.webp", outdoor:true, moments:["寻脉","引泉","润田"] },
  { name: "外海航道", image: "/art/realm-actions/tide.webp", outdoor:true, moments:["观潮","定海","护航"] },
  { name: "云外界关", image: "/art/realm-actions/bind.webp", outdoor:true, moments:["探隙","合阵","固界"] },
];
const scene = computed(() => harvest.value ? { ...harvest.value, name: harvest.value.site, outdoor: true } : duty.value ? sites[props.realm! - 1]! : practiceScenes[props.activity]);
const landscapeReady = ref(false);
watch(() => scene.value.image, () => { landscapeReady.value = false; });
function revealLandscape(event: Event) {
  const image = event.currentTarget as HTMLImageElement;
  if (image.getAttribute("src") === scene.value.image) landscapeReady.value = true;
}
const animating = computed(() => props.playing && actionPlayback.frame.value !== null && pageVisible.value);
watch([() => props.activity, () => props.elapsedMonths], ([, months], [, previousMonths]) => {
  if (!props.playing) hasPlayed.value = !!months && months !== previousMonths;
});
const beat = computed(() => actionPlayback.frame.value === null ? (hasPlayed.value ? 2 : 0) : Math.floor(actionPlayback.frame.value / 4));
const hasDailyAtlas = computed(() => !!practiceAtlas(props.activity, props.gender, props.realm));
const currentBeat = computed(() => channel.value
  ? { text: channel.value.beats[beat.value]!, pose: (beat.value === 1 ? "guard" : "idle") as Pose }
  : practiceBeats[props.activity][beat.value]!);
const labels: Record<Activity, string> = {
  cultivate: "吐纳 · 周天行气",
  meditate: "凝神 · 守一观心",
  study: "研读 · 翻卷悟道",
  work: "劳作 · 松畦耕作",
  gather: "采药 · 辨草入篓",
  train: "历练 · 演武行剑",
  rest: "养伤 · 静坐调息",
};
const pose = computed<Pose>(() =>
  hasPlayed.value || channel.value ? currentBeat.value.pose : props.activity === "train"
    ? "attack"
    : ["work", "gather"].includes(props.activity)
      ? "idle"
      : "meditate",
);
const propItem = computed(() =>
  props.activity === "study" && !hasDailyAtlas.value
    ? "spring"
    : props.activity === "rest" ? "healing"
    : undefined,
);
</script>
<template>
  <RetreatStage v-if="retreat && activity === 'cultivate'" :timeline="retreat" :progress="retreatPlayback.frame.value ?? 1" :playing="retreatPlayback.frame.value !== null" />
  <section v-else
    class="practice-stage"
    :class="[channel ? 'array-duty' : activity, { playing: animating, 'art-paused': !pageVisible }]"
    :data-activity="activity"
    :data-playing="playing"
    :data-beat="beat"
    :data-scene="scene.name"
    aria-label="洞府人物动作"
  >
    <img :key="scene.image" class="practice-landscape" :src="scene.image" :alt="scene.name" @load="revealLandscape" @error="revealLandscape" />
    <div class="practice-daylight" :class="{ indoor: !scene.outdoor }" aria-hidden="true" />

    <div class="practice-caption">
      <span>{{ scene.name }} · {{ channel ? '阵中所见' : location || '修行日常' }}</span>
      <h3>{{ harvest ? harvest.name : duty ? "阵务 · " + duty.name : labels[activity] }}</h3>
      <div v-if="channel && realm===2 && form" class="dao-mark">{{ daoForms[form].name }}</div>
      <small class="practice-beat" role="status">{{ hasPlayed ? currentBeat.text : "选择修行，不耗年月" }}</small>
      <p v-if="result" class="practice-result">{{ result }}</p>
      <div class="practice-time" aria-live="off">
        <template v-if="hasPlayed">
          <div class="practice-lunar" aria-hidden="true"><i v-for="n in 3" :key="n" :class="{ reached: n <= beat + 1 }" /></div>
          <span>{{ scene.moments[beat] }}</span>
          <strong v-if="elapsedMonths">此番已过{{ retreatSpan(elapsedMonths) }}</strong>
        </template>
      </div>
    </div>
    <RealmField v-if="duty && realm" :site="realm===1 ? 'vein' : realm===2 ? 'tide' : 'bind'"
      :phase="beat" :playing="animating" :form="form"/>
    <div v-if="harvest" class="herb-light" :class="'herb-light-'+realm" aria-hidden="true">
      <i v-for="n in 5" :key="n" :style="{ '--n': n }"></i>
    </div>
    <div class="practice-figure" :class="{ waiting: !landscapeReady }">
      <PracticeActor
        :activity="channel ? 'meditate' : activity" :gender="gender" :realm="realm" :age="age"
        :frame="actionPlayback.frame.value" :settled="hasPlayed"
        :pose="pose" :label="(channel?.name ?? labels[activity]) + '人物场景'"
      />
      <div v-if="propItem" class="practice-prop">
        <ItemArt :id="propItem" :size="58" />
      </div>
      <div v-if="activity === 'work' && !duty" class="practice-soil" aria-hidden="true"><i /><i /><i /></div>
      <div v-else-if="activity === 'train'" class="practice-sword-trail" aria-hidden="true" />
      <div v-else-if="activity === 'gather'" class="practice-leaves" aria-hidden="true"><i /><i /><i /></div>
      <div v-else-if="activity === 'study'" class="practice-lamplight" aria-hidden="true" />
      <div v-else-if="!duty" class="qi-ring" aria-hidden="true"><i /><i /><i /></div>
    </div>
  </section>
</template>
<style scoped>
.practice-stage {
  position: relative;
  height: 320px;
  max-width: 900px;
  margin: 0 0 18px;
  overflow: hidden;
  border: 1px solid #a59b6855;
  border-radius: 10px;
  background: #152c26;
  isolation: isolate;
}
.practice-landscape { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center 62%; z-index:-3; }
.practice-stage.work { container-type: size; }
/* Match the 1672 × 941 field's cover crop. Feet land at (50%, 68.5%) of the painting. */
.practice-stage.work > .practice-figure {
  --field-height: max(100cqh, calc(100cqw * 941 / 1672));
  left: 50%;
  right: auto;
  bottom: calc(38% - var(--field-height) * 0.065);

  width: calc(var(--field-height) * 0.26);
  height: calc(var(--field-height) * 0.26);
}
.practice-daylight {
  position:absolute; inset:0; z-index:-2; pointer-events:none;
  background: linear-gradient(140deg,#141f444d,transparent 60%,#eaad5b4a);
  opacity:.24; transition:opacity 1.1s ease;
}
.practice-daylight.indoor { background:radial-gradient(ellipse at 38% 66%,#ffc97129,transparent 40%),linear-gradient(125deg,#06162c66,transparent); }
[data-beat="1"] .practice-daylight { opacity:.5 }
[data-beat="2"] .practice-daylight { opacity:1 }
.practice-caption {
  position:absolute; top:22px; left:24px; z-index:2; min-width:min(205px,38%); max-width:38%;
  padding:18px 22px; border-radius:4px; background:#10251dce; color:#e6daba;
}
.practice-caption > span { font-size:13px; }
.practice-caption h3 { margin:4px 0; font:22px/1.5 serif; }
.practice-beat,.practice-result { font-size:14px; line-height:1.6; }
.practice-time:not(:empty) { font-size:13px; }
.practice-time strong { margin-left:10px; font-weight:400; }
.practice-lunar { display:flex; gap:5px; margin:10px 0 7px; }
.practice-lunar i { flex:1; height:3px; background:#94734235; transition:background-color .25s; }
.practice-lunar i.reached { background:#97622b; }
.practice-figure {
  position:absolute; left:64%; bottom:12px; width:48%; height:290px;
  translate:-50% 0; transform-origin:50% 91%; transition:opacity .18s ease;
}
.practice-figure.waiting { opacity:0; transition:none; }
.practice-figure::before {
  content:''; position:absolute; width:58%; height:6%; bottom:1%; left:21%; border-radius:50%;
  background:radial-gradient(ellipse,#14231d9c,transparent 70%); z-index:-1;
}
:is(.cultivate,.meditate,.rest) .practice-figure::before { bottom:9%; }
.practice-prop { position:absolute; left:81%; bottom:7%; }
.qi-ring {
  position:absolute; left:14%; bottom:8%; width:72%; height:10%;
  border-radius:50%; color:#b9edf1; pointer-events:none;
}
 .herb-light {position:absolute;inset:0;pointer-events:none;color:#9bf3ac}
.herb-light-2 {color:#fdd88e}
.herb-light-3 {color:#ebbcff}
.herb-light i {position:absolute;top:calc(50% + var(--n) * 4%);left:calc(42% + var(--n) * 8%);width:1%;aspect-ratio:1;transform:rotate(35deg);background:#fff8d7;border-radius:100% 0 100% 0;box-shadow:0 0 8px 3px currentColor,0 0 24px 8px currentColor}
@media(prefers-reduced-motion:no-preference) {
 .playing .herb-light i {animation:gather-light 2.8s ease-in-out calc(var(--n) * .12s) both}
 .art-paused .herb-light i{animation-play-state:paused}
 @keyframes gather-light {0%{opacity:0}35%{opacity:1;transform:translateY(-4vh) rotate(80deg)}100%{left:30%;top:56%;opacity:0;transform:scale(.4)}}
}
.array-duty .practice-daylight { display:none }
.array-duty .practice-figure { left:25%; bottom:18%; height:43%; filter:drop-shadow(-4px 4px 4px #0006) }
.array-duty .practice-caption .dao-mark {color:#ffe7ac; background:#493721; padding:2px 7px; margin-bottom:4px; width:fit-content; border-radius:3px}
.rest .qi-ring { color:#ffe6a3; }
.meditate .qi-ring { color:#abcaff; }
.practice-stage.playing .qi-ring {
  border-bottom:2px solid currentColor; box-shadow:0 8px 24px -8px currentColor;
  animation:practice-pulse 3.6s ease-in-out infinite;
}
.qi-ring i,.practice-leaves i,.practice-soil i { position:absolute; opacity:0; bottom:0; }
.qi-ring i { width:4px; height:4px; border-radius:50%; background:currentColor; box-shadow:0 0 9px 2px currentColor; }
.qi-ring i:nth-child(2) { left:28%; }
.qi-ring i:last-child { left:86%; }
.practice-stage.playing .qi-ring i { animation:practice-wisp 2.1s ease-out .3s; }
.practice-stage.playing .qi-ring i:nth-child(2) { animation-delay:.85s; }
.practice-stage.playing .qi-ring i:last-child { animation-delay:1.15s; --drift:-30px; }
@keyframes practice-wisp {
  30% { opacity:.95; }
  to { transform:translate(var(--drift,28px),-14vh); opacity:0; }
}
@keyframes practice-pulse { 0%,100% { opacity:0; transform:scale(.75); } 48% { opacity:.95; transform:scale(1.1); } }
.practice-sword-trail {
  position:absolute; left:54%; bottom:43%; width:56%; height:37%; border-top:3px solid #edffff;
  border-radius:50%; opacity:0; transform-origin:left center; box-shadow:0 -7px 8px -5px #79e2f5;
}
.practice-stage.playing.train[data-beat="1"] .practice-figure { animation:practice-strike 1.2s ease-out; }
.practice-stage.playing[data-beat="1"] .practice-sword-trail { animation:practice-slash .68s ease-out; }
@keyframes practice-strike { 30% { transform:translateX(6%); } }
@keyframes practice-slash {
  from { transform:rotate(-48deg) scaleX(.45); }
  42% { opacity:1; }
  to { opacity:0; transform:rotate(25deg) scaleX(1.3); }
}
.practice-soil,.practice-leaves { position:absolute; left:78%; bottom:3%; width:12%; height:12%; }
.practice-soil i { width:6px; height:5px; border-radius:50%; background:#806447; }
.practice-soil i:nth-child(2),.practice-leaves i:nth-child(2) { left:24%; --rise:-23px; }
.practice-soil i:last-child,.practice-leaves i:last-child { left:60%; --rise:-11px; }
.practice-stage.playing[data-beat="1"] .practice-soil i { animation:practice-soil .6s ease-out 2; }
@keyframes practice-soil { 15% { opacity:1; } 60% { transform:translate(8px,var(--rise,-16px)); } to { transform:translate(18px,0); opacity:0; } }
.practice-leaves { left:60%; bottom:7%; }
.practice-leaves i { width:11px; height:6px; border-radius:100% 0; background:#c9db87; box-shadow:0 0 6px #efd88e; }
.practice-stage.playing[data-beat="1"] .practice-leaves i { animation:practice-pick 1.12s ease-in-out; }
@keyframes practice-pick {
  22% { opacity:.92; }
  55% { transform:translate(12px,calc(var(--rise,-16px) - 16px)) rotate(75deg); }
  to { opacity:0; transform:translate(32px,0) rotate(160deg); }
}
.practice-lamplight { position:absolute; left:44%; bottom:14%; width:37%; height:30%; background:radial-gradient(ellipse,#ffde89aa,transparent 70%); opacity:0; }
.practice-stage.playing .practice-lamplight { animation:practice-page 1.8s ease-in-out 2; }
@keyframes practice-page { 50% { opacity:.65; transform:translateX(6%); } }
@media (max-width: 520px) {
  .practice-caption {
    left: 14px;
    max-width: 52%;
  }
  .practice-caption h3 {
    font-size: 16px;
  }
  .practice-figure {
    left: 69%;
    width: 56%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .practice-stage * {
    animation: none !important;
    transition: none !important;
  }
}
.practice-stage.art-paused * {
  animation-play-state: paused !important;
}
</style>
