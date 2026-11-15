<script setup lang="ts">
import { onMounted, watch, ref } from "vue";
import { practiceBeats } from "./presentation/practice-activity";
import RetreatStage from "./presentation/retreat/RetreatStage.vue";
import { retreatFrames, type RetreatTimeline } from "./presentation/retreat/timeline";
import { useActorPlayback } from "./presentation/actor-action/use-actor-playback";
import { computed } from "vue";
import { usePageVisible } from "./presentation/usePageVisible";
const pageVisible = usePageVisible();
import type { Activity } from "./core";
import CharacterSprite from "./presentation/CharacterSprite.vue";
import ItemArt from "./presentation/ItemArt.vue";
import { heroArt, type Pose } from "./presentation/art";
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
}>();
const retreatPlayback = useActorPlayback<number>();
const hasPlayed = ref(false);
const actionPlayback = useActorPlayback<number>({
  onEnd: reason => {
    if (reason === "completed" && props.continuous && props.playing && pageVisible.value && !actionPlayback.reduced.value) playAction();
  },
});
function playAction() {
  actionPlayback.play([0, 1, 2].map(value => ({ value, durationMs: 1200 })));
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
const beat = computed(() => actionPlayback.frame.value ?? 2);
const currentBeat = computed(() => practiceBeats[props.activity][beat.value]!);
const labels: Record<Activity, string> = {
  cultivate: "吐纳 · 周天行气",
  meditate: "凝神 · 守一观心",
  study: "研读 · 翻卷悟道",
  work: "劳作 · 松畦耕作",
  gather: "采药 · 辨草入篓",
  train: "历练 · 林间行剑",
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
  props.activity === "study"
    ? "spring"
    : props.activity === "rest" ? "healing"
    : ["work", "gather"].includes(props.activity)
      ? "herbs"
      : undefined,
);
</script>
<template>
  <RetreatStage v-if="retreat && activity === 'cultivate'" :timeline="retreat" :progress="retreatPlayback.frame.value ?? 1" :playing="retreatPlayback.frame.value !== null" />
  <section v-else
    class="practice-stage"
    :class="[activity, { playing, 'art-paused': !pageVisible }]"
    :data-activity="activity"
    :data-playing="playing"
    :data-beat="beat"
    aria-label="洞府人物动作"
  >
    <div class="practice-caption">
      <span>{{ location || '听松山居' }} · 修行日常</span>
      <h3>{{ labels[activity] }}</h3>
      <small class="practice-beat" role="status">{{ hasPlayed ? currentBeat.text : "选择修行，行功一月" }}</small>
      <p v-if="result" class="practice-result">{{ result }}</p>
    </div>
    <div class="practice-figure">
      <CharacterSprite
        :character="heroArt(gender, realm)"
        :pose="pose"
        :label="labels[activity] + '人物场景'"
      />
    </div>
    <div v-if="propItem" class="practice-prop">
      <ItemArt :id="propItem" :size="80" />
    </div>
    <div
      v-if="activity === 'cultivate' || activity === 'meditate' || activity === 'rest'"
      class="qi-ring"
      aria-hidden="true"
    />
    <div v-if="activity === 'study'" class="practice-pages" aria-hidden="true"><i /><i /><i /></div>
    <div v-if="activity === 'train'" class="practice-sword-trail" aria-hidden="true" />
    <div v-if="activity === 'work' || activity === 'gather'" class="practice-leaves" aria-hidden="true"><i /><i /><i /></div>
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
  background:
    linear-gradient(90deg, #0d261ee8, #132d2870),
    url("/scenes/moon-terrace.png") center 62% / cover;
}
.practice-caption {
  position: absolute;
  top: 22px;
  left: 24px;
  z-index: 2;
  max-width: 38%;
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
.playing.work .practice-figure { animation:practice-work 1.8s ease-in-out infinite; }
.playing.gather .practice-figure { animation:practice-gather 2.4s ease-in-out infinite; }
.playing.train .practice-figure { animation:practice-strike 1.2s ease-in-out infinite; }
.playing.study .practice-prop { animation:practice-read 1.8s ease-in-out infinite; }
.playing.gather .practice-prop,.playing.work .practice-prop { animation:practice-harvest 2.4s ease-in-out infinite; }
.playing.rest .practice-prop { animation:practice-read 2.8s ease-in-out infinite; }
.rest .qi-ring { border-color:#b7dab3; box-shadow:0 0 28px #aadac755; }
.meditate .qi-ring { border-style:double; border-width:3px; box-shadow:0 0 32px #b8cced55; }
.practice-pages,.practice-leaves,.practice-sword-trail { position:absolute; left:30%; bottom:30%; pointer-events:none; }
.practice-pages i { position:absolute; width:38px; height:26px; border:1px solid #d9c69b; background:#e3d0a1b0; transform-origin:left center; }
.playing .practice-pages i { animation:practice-page 1.8s ease-in-out infinite; }
.practice-pages i:nth-child(2) { animation-delay:.3s; }.practice-pages i:nth-child(3) { animation-delay:.6s; }
.practice-leaves i { position:absolute; width:9px; height:18px; border-radius:90% 0 90% 0; background:#a5bc70; opacity:0; }
.playing .practice-leaves i { animation:practice-leaf 1.8s ease-out infinite; }
.practice-leaves i:nth-child(2) { left:24px; animation-delay:.6s; }.practice-leaves i:nth-child(3) { left:-18px; animation-delay:1.2s; }
.practice-sword-trail { width:170px; height:85px; border-top:3px solid #d0e9dd; border-radius:50%; opacity:0; transform-origin:left center; }
.playing .practice-sword-trail { animation:practice-slash 1.2s ease-out infinite; }
@keyframes practice-breath { 50% { transform:translateY(-4px) scale(1.015); } }
@keyframes practice-work { 45% { transform:rotate(-7deg) translateY(9px); } }
@keyframes practice-gather { 50% { transform:translateY(12px) rotate(5deg); } }
@keyframes practice-strike { 45% { transform:translateX(15px) rotate(-5deg); } }
@keyframes practice-read { 50% { transform:translateY(-8px) rotate(-6deg); } }
@keyframes practice-harvest { 50% { transform:translate(-12px,-16px) rotate(10deg); } }
@keyframes practice-page { 0%,100% { transform:rotateY(0); opacity:.35; } 50% { transform:rotateY(-135deg); opacity:1; } }
@keyframes practice-leaf { 0% { transform:translateY(8px) rotate(0); opacity:0; } 25% { opacity:.8; } 100% { transform:translate(30px,-65px) rotate(80deg); opacity:0; } }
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
    animation: none;
  }
}
.practice-stage.art-paused * {
  animation-play-state: paused !important;
}
</style>
