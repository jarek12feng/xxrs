<script setup lang="ts">
import { realmSoundKey } from "../realm-effects";
import { useSceneScore } from "../scene-score";
import { computed, inject, watch } from 'vue';
import CharacterSprite from '../CharacterSprite.vue';
import { adultAgeMonths } from '../../hero-age';
import { heroArt } from '../art';
import { retreatMoment, retreatSpan, type RetreatTimeline } from './timeline';
const props = defineProps<{ timeline: RetreatTimeline; progress: number; playing: boolean; live?: boolean; ferryChamber?: boolean }>();
const moment = computed(() => retreatMoment(props.timeline, props.progress));
const long = computed(() => !props.live && props.timeline.months > 36);
const cue = inject(realmSoundKey, null);
useSceneScore(() => long.value && props.playing ? { chapter:"practice", music:"home", dialogue:false } : undefined, "panel");
watch(() => props.progress, (now, before) => {
  if (long.value && props.playing && before < .79 && now >= .79) cue?.("years-return");
});
// Long retreats show one cycle in the landscape. The clock still follows committed months.
const season = computed(() => long.value
  ? (Math.floor(((props.timeline.startMonth + props.timeline.months) % 12) / 3)
    + 1 + Math.min(3, Math.floor(props.progress * 4))) % 4
  : moment.value.season);
const comesOfAge = computed(() => props.timeline.gender !== "female" &&
  props.timeline.realm === 0 && props.timeline.startAge < adultAgeMonths && moment.value.age >= adultAgeMonths);
// 收功时仍在原处盘坐。实时闭关只有在实际停下后才收功。
const closing = computed(() => !props.playing || (!props.live && props.progress >= .85));
const entering = computed(() => !closing.value && (props.live ? !props.timeline.months : props.progress < .18));
const poseLabel = computed(() => closing.value ? '敛息收功' : entering.value ? '敛息入定' : '闭目行功');
const seasons = ['春生', '夏长', '秋敛', '冬藏'];
const age = (months: number) => `${Math.floor(months / 12)}岁${months % 12 ? `又${months % 12}月` : ''}`;
</script>
<template>
  <section class="retreat-stage" :class="{ breathing: playing && !closing, closing, 'ferry-chamber': ferryChamber }" :data-season="season" aria-label="闭关岁月">
    <div class="retreat-light" aria-hidden="true" />
    <div class="retreat-moon" aria-hidden="true" :style="{ transform: `rotate(${progress * (long ? 360 : timeline.months * 30)}deg)` }"><i /></div>
    <div v-if="long && playing" :key="season" class="season-fall" aria-hidden="true">
      <i v-for="n in 32" :key="n" :style="{'--x':(n*37%105-4)+'%', '--y':(n*13%67)+'%', '--delay':-(n*17%30)/10+'s'}"/>
    </div>
    <div class="retreat-window" aria-hidden="true" />
    <div class="retreat-figure" :class="{ grown: comesOfAge }"><CharacterSprite :character="heroArt(timeline.gender, timeline.realm, moment.age)" :pose="entering ? 'settle' : 'meditate'" :label="poseLabel" /></div>
    <div v-if="long && playing" class="orbit" aria-hidden="true" :class="{gold:timeline.realm===2,spirit:timeline.realm===3}">
      <i v-for="i in 12" :key="i" :style="{animationDelay:-.24*i+'s'}"/>
    </div>
    <div class="retreat-breath" aria-hidden="true" />
    <div class="retreat-heading"><span>山中无甲子</span><strong>{{ seasons[season] }}</strong><small>{{ poseLabel }}</small>
      <small v-if="comesOfAge" class="coming-of-age">年满十八<br>旧袖已短了两寸。</small></div>
    <p v-if="timeline.letter && moment.month >= timeline.letter.received && playing" class="retreat-envelope">
      <span aria-hidden="true">信</span> {{ timeline.letter.sender }}来信
    </p>
    <div class="retreat-clock" aria-live="off"><span>{{ playing ? '静坐已过' : '此番闭关' }}</span><strong>{{ retreatSpan(moment.elapsed) }}</strong><small>{{ age(timeline.startAge) }} → {{ age(moment.age) }}</small></div>
    <div class="retreat-calendar" aria-hidden="true"><i v-for="n in 12" :key="n" :class="{ current: n === moment.month % 12 + 1 }" /></div>
    <p v-if="playing || timeline.months < timeline.requestedMonths" class="retreat-end">{{ live && playing ? `本次计划 · ${retreatSpan(timeline.requestedMonths)}，可随时暂停` : timeline.months < timeline.requestedMonths ? `原拟最多${retreatSpan(timeline.requestedMonths)} · 实际${retreatSpan(timeline.months)}即出关` : `本次闭关 · ${retreatSpan(timeline.months)}` }}</p>
  </section>
</template>
<style scoped>
.retreat-envelope{position:absolute;left:28px;top:43%;margin:0;max-width:30%;padding:7px 12px;font:16px/1.5 serif;color:#412d20;background:linear-gradient(165deg,#fff2c8,#d5bc85);box-shadow:0 3px 12px #1117;transform:rotate(-3deg)}
.retreat-envelope span{color:#802e22;border:1px solid;padding:0 2px;font-size:.8em}
@media(max-height:670px){.retreat-envelope{top:auto;bottom:12%;padding:4px 8px;font-size:14px}}
@media(prefers-reduced-motion:no-preference){.retreat-envelope{animation:arrive .45s ease-out both}}
@keyframes arrive{from{opacity:0;transform:translateY(-15px) rotate(3deg)}}
.retreat-stage{position:relative;height:320px;overflow:hidden;isolation:isolate;background:linear-gradient(0deg,#0a181b 0%,#102c3280 65%),url('/scenes/moon-terrace.png') center 55%/cover;color:#f0e3c5}
.season-fall{position:absolute;inset:0;overflow:hidden;mask-image:linear-gradient(transparent,#000 30%,#000 80%,transparent);animation:pass 1.5s both}
.season-fall i{position:absolute;left:var(--x);top:var(--y);width:9px;height:5px;border-radius:90% 0;background:#e3c9ba;animation:drift 3s var(--delay) linear infinite}
[data-season="1"] .season-fall i{width:1px;height:24px;background:linear-gradient(transparent,#c1e0f787);animation:rain .58s var(--delay) linear infinite}
[data-season="2"] .season-fall i{background:#db8e49;width:13px}
[data-season="3"] .season-fall i{border-radius:50%;width:4px;height:4px;background:white;box-shadow:0 0 6px white}
.orbit{position:absolute;left:46%;bottom:17%;color:#9de3cb;animation:pass 6s both}
.orbit.gold{color:#ffda83}.orbit.spirit{color:#bbdcff}
.orbit i{position:absolute;width:4px;height:4px;background:currentColor;border-radius:50%;box-shadow:0 0 9px 2px;animation:inward 2.88s linear infinite}
@keyframes inward{0%{transform:translate(-19vw,2vh);opacity:0}25%{transform:translate(0,4vh);opacity:.9}50%{transform:translate(13vw,-3vh)}75%{transform:translate(0,-8vh);opacity:.15}90%{transform:translate(-6vw,-10vh);opacity:1}100%{transform:translate(0,-12vh);opacity:0}}
@keyframes pass{0%,100%{opacity:0}20%,76%{opacity:.88}}
@keyframes rain{from{transform:translate(-3vw,-20vh) rotate(-9deg)}to{transform:translate(6vw,45vh) rotate(-9deg)}}
@keyframes drift{from{transform:translate(-3vw,-26vh) rotate(10deg)}50%{transform:translate(6vw,6vh) rotate(170deg)}to{transform:translate(4vw,40vh) rotate(365deg)}}
.retreat-light{position:absolute;inset:0;background:linear-gradient(125deg,#a3d2a260,transparent 65%);transition:filter .75s}
[data-season="1"] .retreat-light{filter:hue-rotate(-51deg) saturate(2)}
[data-season="2"] .retreat-light{filter:hue-rotate(-88deg) saturate(2)}
[data-season="3"] .retreat-light{filter:hue-rotate(85deg)}
.retreat-window{position:absolute;inset:0;box-shadow:inset 0 0 75px 20px #030e15a0;border:14px solid #16232880;border-bottom-width:28px}
.retreat-figure{position:absolute;width:250px;height:250px;bottom:18px;left:50%;transform:translateX(-50%);filter:drop-shadow(0 8px 16px #0009)}
.retreat-figure :deep(.character-sprite){width:100%;height:100%}
.retreat-heading{position:absolute;top:26px;left:28px;display:grid;gap:10px}.retreat-heading span{font:12px serif;letter-spacing:5px;color:#c4cbb8}.retreat-heading strong{font:32px serif;letter-spacing:8px}.retreat-heading small{font-size:11px;color:#c5d4d4}
.retreat-heading .coming-of-age{color:#ffe5b6;line-height:1.7;text-shadow:0 1px 5px #071714}
@media (prefers-reduced-motion:no-preference) {
  .retreat-figure.grown{animation:emerge .65s ease-out}
  @keyframes emerge{from{opacity:.42;filter:drop-shadow(0 0 22px #efcf8a)}}
}
.retreat-clock{position:absolute;right:28px;bottom:68px;display:grid;gap:8px;text-align:right;text-shadow:0 2px 8px #000}.retreat-clock span{font-size:12px;letter-spacing:3px}.retreat-clock strong{font:27px serif;font-variant-numeric:tabular-nums}.retreat-clock small{font-size:12px;color:#d0d7cc}
.retreat-calendar{position:absolute;left:28px;right:28px;bottom:42px;display:flex;gap:8px}.retreat-calendar i{height:2px;flex:1;background:#d5d7bd35}.retreat-calendar .current{background:#f5dea0;box-shadow:0 0 10px #ffe8ad}
.retreat-end{position:absolute;bottom:10px;left:28px;margin:0;font-size:11px;color:#bbc9be}
.retreat-moon{position:absolute;left:50%;top:40%;width:230px;height:230px;margin:-115px;transition:transform .12s linear}.retreat-moon i{display:block;width:22px;height:22px;border-radius:50%;background:#f6edc9;box-shadow:0 0 35px #f4e1a5}
.retreat-breath{position:absolute;left:50%;bottom:48px;width:170px;height:38px;margin-left:-85px;border:1px solid #d5e6c977;border-radius:50%;box-shadow:0 0 25px #9bcbbf35}.breathing .retreat-breath{animation:retreat-breathe 1.8s ease-in-out infinite alternate}@keyframes retreat-breathe{to{transform:scale(1.15);opacity:.35}}
.retreat-stage.ferry-chamber{background:linear-gradient(0deg,#0a181b 0%,#102c321a 58%),url('/art/foundation-growth/meridian-retreat.webp') center 55%/cover}
.closing .retreat-breath { opacity:0; scale:.68; }
@media (prefers-reduced-motion:no-preference) {
  .retreat-breath { transition:opacity .28s ease-out, scale .28s ease-out; }
}
.ferry-chamber .retreat-figure{left:38%;bottom:37%;width:185px;height:58%}
.ferry-chamber .retreat-moon,.ferry-chamber .retreat-breath{display:none}
.ferry-chamber .retreat-heading{text-shadow:0 1px 6px #000,0 2px 12px #000}
@media(prefers-reduced-motion:reduce){.retreat-stage *{animation:none!important;transition:none!important}}
</style>
