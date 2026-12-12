<script setup lang="ts">
import type { MilestoneFeedback } from '../milestone-feedback';
import ItemArt from './ItemArt.vue';
const props = defineProps<{ milestone: MilestoneFeedback; phase: number; playing: boolean }>();
const breakthrough = () => props.milestone.kind === 'foundation' || props.milestone.kind === 'golden';
</script>
<template>
  <div class="milestone-stage" :data-kind="milestone.kind" :data-step="playing ? phase : 2" :data-playing="playing" aria-hidden="true">
    <div class="milestone-landscape" :style="milestone.background ? {backgroundImage: `url(${milestone.background})`} : undefined"></div>
    <div v-if="milestone.horizon" class="realm-view" :style="{ backgroundImage: `url(${milestone.horizon.image})` }"></div>
    <div class="dawn"></div>
    <div class="ground-shadow"></div><div class="breath-ring"></div>
    <div v-if="breakthrough() && playing && phase < 2" :key="phase" class="breakthrough-light"></div>
    <div class="traveler">
      <img class="actor standing" :style="milestone.kind === 'covenant' ? {transform: `scaleX(${milestone.facing ?? 1})`} : undefined" :src="milestone.hero" alt="" />
      <img v-if="breakthrough()" class="actor seated" :src="milestone.beforeSeated || milestone.seated" alt="" />
    </div>
    <div v-if="milestone.item" class="gift"><ItemArt :id="milestone.item" :size="128" /></div>
    <img v-if="milestone.companion" class="companion" :style="{scale: `${milestone.companionFacing ?? 1} 1`}" :src="milestone.companion" alt="" />
    <figure v-for="(guest,index) in milestone.guests" :key="guest.name" class="guest" :style="{left: `${[4, 81, 15, 70][index] ?? 4}%`}"><img :src="guest.art" alt="" /></figure>
    <div v-if="milestone.kind === 'ceremony'" class="letter-table"><ItemArt id="letter" :size="46" /></div>
    <template v-if="milestone.kind === 'covenant'">
      <div class="vow-lantern left-lantern"/><div class="vow-lantern right-lantern"/>
      <div class="vow-keepsakes" :data-token="milestone.token">
        <img v-if="milestone.token === 'map'" src="/art/important-scenes/covenant-keepsakes.webp" alt="" />
        <template v-else><i class="vow-cord"></i><i class="vow-cord"></i></template>
      </div>
    </template>
    <div v-if="milestone.championship" class="honor-banner">
      <small>三战皆胜</small>
      <strong>魁首</strong>
      <span>{{ milestone.championship.winner }}</span>
    </div>
    <div class="foreground"></div>
  </div>
</template>
<style scoped>
.milestone-stage{--hero-x:43%;--breath:#cfebcc;position:relative;height:300px;overflow:hidden;isolation:isolate;background:#1a3035}
.realm-view { position:absolute; inset:0; background:center 52%/cover; opacity:0; }
[data-step="2"] .realm-view { opacity:1; }
@media (prefers-reduced-motion:no-preference) {
  [data-playing="true"] .realm-view { transition:opacity 1s ease; }
  [data-playing="true"][data-step="2"] .realm-view { animation:reveal-pass 2.4s ease-out both; }
}
@keyframes reveal-pass { from { transform:scale(1.09); } to { transform:scale(1); } }
.milestone-landscape{position:absolute;inset:-3%;background:url('/scenes/moon-terrace.png') center 60%/cover;transition:transform 1.6s ease,filter 1.6s;filter:brightness(.65)}
[data-step="2"] .milestone-landscape{transform:scale(1.045);filter:brightness(1.05)}
.dawn{position:absolute;inset:0;background:radial-gradient(ellipse at 55% 35%,#fff0b36b,transparent 65%);opacity:0;transition:opacity 1.3s}
[data-step="1"] .dawn,[data-step="2"] .dawn{opacity:1}
.traveler{position:absolute;left:var(--hero-x);bottom:19%;width:120px;height:180px;transform:translateX(-50%);transition:transform 1.4s ease}
.actor{position:absolute;width:100%;height:100%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 3px 5px #10211f99);transition:opacity .8s}
.ground-shadow{position:absolute;left:var(--hero-x);bottom:17%;width:100px;height:14px;border-radius:50%;background:#0b171bb3;filter:blur(4px);transform:translateX(-50%)}
.breath-ring{position:absolute;left:var(--hero-x);bottom:16%;width:clamp(135px,21%,250px);height:34px;border:2px solid var(--breath);border-radius:50%;translate:-50%;opacity:0;box-shadow:0 0 22px var(--breath)}
:is([data-kind="golden"],[data-kind="foundation"])[data-playing="true"][data-step="1"] .breath-ring{animation:breath-release 1.65s ease-out both}
.breakthrough-light{position:absolute;left:var(--hero-x);bottom:24%;width:clamp(135px,24%,290px);height:52%;translate:-50%;background:radial-gradient(ellipse,var(--breath),transparent 67%);opacity:0}
[data-step="0"] .breakthrough-light{animation:breath-gather 2.4s ease-in both}
[data-step="1"] .breakthrough-light{animation:breath-bloom 1.65s ease-out both}
[data-kind="golden"]:not([data-step="2"]) .standing,[data-kind="foundation"]:not([data-step="2"]) .standing,[data-step="2"] .seated{opacity:0}
[data-step="0"] .actor,[data-playing="false"] .actor{transition:none}
.gift{position:absolute;left:61%;top:34%;transform:translateY(25px) scale(.65);opacity:.35;transition:transform 1.3s,opacity 1.3s;filter:drop-shadow(0 0 20px #ffdf8a80)}
[data-step="1"] .gift,[data-step="2"] .gift{transform:translateY(0) scale(1);opacity:1}
.companion{position:absolute;left:60%;bottom:19%;height:180px;width:120px;object-fit:contain;object-position:bottom;filter:drop-shadow(0 6px 5px #10211f80);transition:transform 1.4s ease,opacity 1.4s}
[data-kind="reunion"][data-step="0"] .companion{transform:translateX(45px);opacity:.3}
[data-kind="farewell"][data-step="1"] .companion{transform:translateX(22px)}
[data-kind="farewell"][data-step="2"] .companion{transform:translateX(70px) scale(.9);opacity:0}
[data-kind="reunion"] .gift,[data-kind="farewell"] .gift{left:43%;top:60%;scale:.5;z-index:2}
.guest{position:absolute;bottom:22%;height:145px;width:15%;margin:0;opacity:.35;transition:opacity 1.4s}
.guest img{width:100%;height:100%;object-fit:contain;object-position:bottom}
[data-step="1"] .guest,[data-step="2"] .guest{opacity:1}
.letter-table{position:absolute;left:45%;bottom:12%;width:20%;height:20px;background:#71513b;border-bottom:5px solid #322b23;text-align:center;box-shadow:0 8px 10px #0005}
.letter-table img{position:relative;top:-35px}
[data-kind="emergence"][data-step="0"] .traveler{opacity:.4;transform:translate(-50%,-12px)}
[data-kind="emergence"] .traveler{transition:transform 1.4s,opacity 1.4s}
.foreground{position:absolute;inset:0;pointer-events:none;background:linear-gradient(transparent 75%,#12241f)}
@media(max-height:750px){.companion{height:130px;width:88px}.guest{height:105px}.milestone-stage{height:230px}.traveler{height:130px;width:88px}}
@keyframes breath-gather{from{opacity:.12;scale:1.35}to{opacity:.52;scale:.78}}
@keyframes breath-bloom{from{opacity:.52;scale:.78}38%{opacity:.66}to{opacity:0;scale:1.35}}
@keyframes breath-release{from{opacity:.85;scale:.45}to{opacity:0;scale:1.9}}

[data-kind="golden"]{--hero-x:40%;--breath:#f6d998}
[data-kind="covenant"]{--hero-x:37%}
[data-kind="covenant"] .companion{left:52%}
[data-kind="covenant"] .dawn{background:radial-gradient(ellipse at 50% 49%,#ffcb7966,transparent 63%)}
.vow-lantern{position:absolute;top:0;width:22%;height:32%;border-radius:50%;background:radial-gradient(ellipse,#f4b85888,transparent 68%);opacity:.28;transition:opacity 1.5s;pointer-events:none}
.left-lantern{left:7%}.right-lantern{right:-1%}[data-step="1"] .vow-lantern,[data-step="2"] .vow-lantern{opacity:1}
.vow-keepsakes{position:absolute;z-index:1;left:50%;bottom:41%;width:clamp(54px,9%,116px);height:24%;display:flex;align-items:center;justify-content:center;gap:12%;translate:-50%;transform:translateY(16px) scale(.85);opacity:0;transition:opacity .72s,transform .9s;filter:drop-shadow(0 4px 10px #261908b3)}
.vow-keepsakes img{width:100%;height:100%;object-fit:contain}
.vow-cord{position:relative;width:34%;height:48%;max-height:62px;border:3px solid #d2ad7d;border-radius:46% 54% 48% 52%;rotate:17deg;box-shadow:0 0 1px 1px #6a5036;transition:transform .9s}
.vow-cord::after{content:"";position:absolute;left:38%;bottom:-5px;width:9px;height:7px;border-radius:3px;background:#d9ba89;box-shadow:2px 1px 2px #735234}
.vow-cord+i{border-color:#b59067;rotate:-18deg}
[data-step="1"] .vow-keepsakes{opacity:1;transform:none}
[data-step="2"] .vow-keepsakes{opacity:1;transform:translateY(14px) scale(.82)}
[data-step="2"] .vow-cord:first-child{transform:translateX(-34%)}
[data-step="2"] .vow-cord:last-child{transform:translateX(34%)}
[data-step="0"] :is(.milestone-landscape,.dawn,.guest,.vow-keepsakes,.vow-lantern){transition:none}
.honor-banner {
  position:absolute; right:19%; top:10%; display:grid; justify-items:center; gap:.5em;
  width:clamp(5.5rem,14%,9rem); padding:clamp(7px,1.7vmin,18px) 8px;
  border:1px solid #dbbb7a; background:linear-gradient(150deg,#573b26,#221a15 76%);
  color:#f7e3ac; text-align:center; box-shadow:0 9px 22px #26160199;
  opacity:0; transform:translateY(-16px); transition:opacity .62s,transform .8s ease-out;
}
.honor-banner small{font-size:12px}
.honor-banner strong{writing-mode:vertical-rl;font-size:clamp(21px,4.5vmin,36px);letter-spacing:.13em}
.honor-banner span{line-height:1.3;overflow-wrap:anywhere}
[data-step="0"] .honor-banner{transition:none}
[data-step="1"] .honor-banner,[data-step="2"] .honor-banner{opacity:1;transform:none}
[data-kind="ceremony"][data-step="0"] .guest{opacity:0;transform:translateY(10px)}
[data-kind="ceremony"] .guest{transition:opacity 1.5s,transform 1.5s}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style>
