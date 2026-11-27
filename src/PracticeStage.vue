<script setup lang="ts">
import { onMounted, watch, ref } from "vue";
import { practiceScenes } from "./presentation/practice-scene";
import { retreatSpan } from "./presentation/retreat/timeline";
import { practiceBeats } from "./presentation/practice-activity";
import RetreatStage from "./presentation/retreat/RetreatStage.vue";
import { retreatFrames, type RetreatTimeline } from "./presentation/retreat/timeline";
import { useActorPlayback } from "./presentation/actor-action/use-actor-playback";
import { computed } from "vue";
import { usePageVisible } from "./presentation/usePageVisible";
const pageVisible = usePageVisible();
import type { Activity } from "./core";
import PracticeActor from "./presentation/PracticeActor.vue";
import { practiceAtlas, practiceMotionFrames } from "./presentation/practice-motion";
import ItemArt from "./presentation/ItemArt.vue";
import { type Pose } from "./presentation/art";
const props = defineProps<{
  retreat?: RetreatTimeline;
  activity: Activity;
  playing: boolean;
  gender?: string | null;
  realm?: number;
  location?: string;
  serial?: number;
  continuous?: boolean;
  result?: string;
  elapsedMonths?: number;
  month?: number;
}>();
const retreatPlayback = useActorPlayback<number>();
const hasPlayed = ref(false);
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
const scene = computed(() => practiceScenes[props.activity]);
const animating = computed(() => props.playing && actionPlayback.frame.value !== null && pageVisible.value);
watch(() => props.activity, () => { hasPlayed.value = props.playing; });
const beat = computed(() => actionPlayback.frame.value === null ? 2 : Math.floor(actionPlayback.frame.value / 4));
const hasDailyAtlas = computed(() => !!practiceAtlas(props.activity, props.gender, props.realm));
const currentBeat = computed(() => practiceBeats[props.activity][beat.value]!);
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
  hasPlayed.value ? currentBeat.value.pose : props.activity === "train"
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
    :class="[activity, { playing: animating, 'art-paused': !pageVisible }]"
    :data-activity="activity"
    :data-playing="playing"
    :data-beat="beat"
    :data-scene="scene.name"
    aria-label="洞府人物动作"
  >
    <img :key="scene.image" class="practice-landscape" :src="scene.image" :alt="scene.name" />
    <div class="practice-daylight" :class="{ indoor: !scene.outdoor }" aria-hidden="true" />
    <div class="practice-clouds" aria-hidden="true" />
    <div class="practice-caption">
      <span>{{ scene.name }} · {{ location || '修行日常' }}</span>
      <h3>{{ labels[activity] }}</h3>
      <small class="practice-beat" role="status">{{ hasPlayed ? currentBeat.text : "选择修行，行功一月" }}</small>
      <p v-if="result" class="practice-result">{{ result }}</p>
    </div>
    <div class="practice-time" aria-live="off">
      <span>{{ hasPlayed ? scene.moments[beat] : '岁月静候' }}</span>
      <div class="practice-lunar" aria-hidden="true"><i v-for="n in 3" :key="n" :class="{ reached: hasPlayed && n <= beat + 1 }" /></div>
      <strong>{{ hasPlayed && elapsedMonths ? `此番已过${retreatSpan(elapsedMonths)}` : '晨昏往复 · 修行无声' }}</strong>
      <small v-if="month !== undefined">修行第 {{ Math.floor(month / 12) + 1 }} 年 · {{ month % 12 + 1 }} 月</small>
    </div>
    <div class="practice-figure">
      <PracticeActor
        :activity="activity" :gender="gender" :realm="realm"
        :frame="actionPlayback.frame.value" :settled="hasPlayed"
        :pose="pose" :label="labels[activity] + '人物场景'"
      />
      <div v-if="activity === 'work'" class="practice-soil" aria-hidden="true"><i /><i /><i /></div>
      <div v-if="activity === 'train'" class="practice-sword-trail" aria-hidden="true" />
    </div>
    <div v-if="propItem" class="practice-prop">
      <ItemArt :id="propItem" :size="80" />
    </div>
    <div
      v-if="activity === 'cultivate' || activity === 'meditate' || activity === 'rest'"
      class="qi-ring"
      aria-hidden="true"
    />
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
  translate: -50% 0;
  width: calc(var(--field-height) * 0.26);
  height: calc(var(--field-height) * 0.26);
}
.practice-daylight { position:absolute; inset:0; z-index:-2; pointer-events:none; background:linear-gradient(110deg,#f2d79925,transparent 65%); transition:background 1.1s; }
[data-beat="1"] .practice-daylight { background:linear-gradient(135deg,#dca24638,transparent 50%,#243f6155); }
[data-beat="2"] .practice-daylight { background:linear-gradient(135deg,#15264077,#28496655 55%,#a3693040); }
.playing .practice-daylight { animation:practice-day-cycle 3.6s linear infinite; }
.practice-clouds { position:absolute; inset:0; z-index:-1; opacity:.12; background:linear-gradient(115deg,transparent 20%,#f3ecd47a 38%,transparent 60%); pointer-events:none; }
.playing .practice-clouds { animation:practice-cloud-drift 3.6s linear infinite; }
.practice-time { position:absolute; right:24px; top:24px; display:grid; gap:8px; color:#f3e5bd; text-shadow:0 2px 5px #000; padding:12px 16px; border-left:1px solid #ddc49088; background:#10251dba; }
.practice-time span { font:18px serif; letter-spacing:3px; }.practice-time strong { font-size:13px; font-weight:400; }.practice-time small { color:#d9dccd; font-size:11px; }
.practice-lunar { display:flex; gap:20px; }.practice-lunar i { width:12px; height:12px; border-radius:50%; background:#dfd9b4; opacity:.2; }.practice-lunar i:first-child { background:linear-gradient(90deg,#dfd9b4 40%,transparent 40%); }.practice-lunar i:last-child { background:linear-gradient(90deg,transparent 60%,#dfd9b4 60%); }.practice-lunar i.reached { opacity:1; }
@keyframes practice-day-cycle { 0% { opacity:.25; } 40% { opacity:.65; } 75% { opacity:1; } 100% { opacity:.8; } }
@keyframes practice-cloud-drift { from { transform:translateX(-25%); } to { transform:translateX(25%); } }
.practice-caption {
  position: absolute;
  top: 22px;
  left: 24px;
  z-index: 2;
  max-width: 38%;
  padding: 12px 16px;
  border-radius: 4px;
  background: #10251dce;
  color: #c5d1c2;
}
.practice-caption span {
  color: #c5b58b;
  font-size: 11px;
}
.practice-caption h3 {
  font: 21px/1.6 serif;
  color: #f2e1b8;
}
.practice-figure {
  position: absolute;
  right: 10%;
  bottom: 12px;
  width: 48%;
  height: 290px;
}
.practice-figure::before { content:''; position:absolute; width:52%; height:7%; bottom:0; left:24%; border-radius:50%; background:#14231d55; filter:blur(5px); z-index:-1; }
.practice-prop {
  position: absolute;
  right: 6%;
  bottom: 16px;
}
.qi-ring {
  position: absolute;
  right: 12%;
  bottom: 24px;
  width: 42%;
  height: 28px;
  border: 1px solid #bad4a6;
  border-radius: 50%;
  opacity: 0.4;
  pointer-events: none;
}
.playing .qi-ring {
  animation: breathe 2s ease-in-out infinite;
}
.practice-result { color:#f0d69b; font-size:14px; line-height:1.7; }
.practice-figure { transform-origin:50% 90%; }
.playing.rest .practice-figure,.playing.meditate .practice-figure,.playing.cultivate .practice-figure { animation:practice-breath 2.4s ease-in-out infinite; }
.playing.train[data-beat="1"] .practice-figure { animation:practice-strike 1.2s ease-in-out; }

.rest .qi-ring { border-color:#b7dab3; box-shadow:0 0 28px #aadac755; }
.meditate .qi-ring { border-style:double; border-width:3px; box-shadow:0 0 32px #b8cced55; }
.practice-sword-trail { position:absolute; left:55%; bottom:40%; pointer-events:none; width:170px; height:85px; border-top:3px solid #d0e9dd; border-radius:50%; opacity:0; transform-origin:left center; }
.playing[data-beat="1"] .practice-sword-trail { animation:practice-slash 1.2s ease-out; }
.practice-soil { position:absolute; left:78%; bottom:3%; width:12%; height:12%; pointer-events:none; }
.practice-soil i { position:absolute; bottom:0; width:5px; height:4px; border-radius:50%; background:#806447; opacity:0; }
.practice-soil i:nth-child(2) { left:10px; }.practice-soil i:nth-child(3) { left:20px; }
.playing[data-beat="1"] .practice-soil i { animation:practice-soil .6s ease-out 2; }
@keyframes practice-soil { 20% { opacity:.7; } 90% { transform:translate(12px,-14px); opacity:0; } }
@keyframes practice-breath { 50% { transform:translateY(-4px) scale(1.015); } }
@keyframes practice-strike { 45% { transform:translateX(15px) rotate(-5deg); } }
@keyframes practice-slash { 0%,80%,100% { opacity:0; transform:rotate(-35deg) scaleX(.4); } 40% { opacity:.8; transform:rotate(25deg) scaleX(1); } }
@keyframes breathe {
  50% {
    opacity: 0.8;
    transform: scale(1.06);
  }
}
@media (max-width: 520px) {
  .practice-caption {
    left: 14px;
    max-width: 52%;
  }
  .practice-caption h3 {
    font-size: 16px;
  }
  .practice-figure {
    right: 2%;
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
