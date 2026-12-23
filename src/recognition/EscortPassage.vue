<script setup lang="ts">
import { actorAppearance, heroArt } from "../presentation/art";
import { opponentRealmName } from "../realm-pressure";
import { herbMarten } from "../qi-journey/herb-marten";
import type { escortPassage } from "./escort-pressure";
import MountainCart from "../short-loop/MountainCart.vue";
import RoadMarten from "./RoadMarten.vue";

const props = defineProps<{ passage: NonNullable<ReturnType<typeof escortPassage>> }>();
const hero = actorAppearance(heroArt(props.passage.gender, props.passage.realm), "guard", 1);
</script>
<template>
  <section class="escort-passage" :data-realm="passage.realm" :class="{ split: passage.split }" aria-label="山口护药 · 威压退兽">
    <i v-if="passage.realm === 3 && !passage.split" class="breeze" aria-hidden="true" />
    <MountainCart v-if="passage.secondCart" class="rear" />
    <div class="wagon" aria-hidden="true">
      <img src="/art/escort/cart.webp" alt="" />
      <img src="/art/initiation/ferry-herb-pouch.webp" alt="" />
    </div>
    <i v-if="passage.secondCart" class="ward distant" aria-hidden="true" />
    <i class="ward" aria-hidden="true" />
    <img class="leader" :src="hero.src" :style="{ transform: hero.flipX ? 'scaleX(-1)' : undefined }" alt="你在队前护住药车" />
    <RoadMarten class="beast" retreated replay />
    <p><span>{{ passage.cultivation }} · 护路</span><span>{{ herbMarten.name }} · {{ opponentRealmName(herbMarten) }}</span></p>
  </section>
</template>
<style scoped>
.escort-passage { flex:none; position:relative; isolation:isolate; overflow:hidden; height:clamp(174px,28dvh,255px); background:linear-gradient(#07231c84,transparent 40%,#19221433),url('/art/foundation-journey/journey-fork.webp') center 85% / cover; --aura:#b8ffe4; }
.escort-passage[data-realm="2"] { --aura:#ffdf7e; }
.escort-passage[data-realm="3"] { --aura:#cfccff; }
[data-realm="2"] .ward:not(.distant) { left: 2%; width: 55%; height: 22%; bottom: 6%; }
.escort-passage.split .rear { left: 67%; bottom: 44%; }
.split .ward.distant { left: 63%; bottom: 42%; }
.breeze { position:absolute; width:65%; height:49%; bottom:40%; left:29%; border-radius:50%; transform:rotate(-15deg); border-bottom:2px solid #e3ffffcb; box-shadow:0 7px 4px -6px #bbfaff, 0 15px 3px -14px #edfffe; }
.escort-passage p { position:absolute; inset:10px 12px auto; margin:0; display:flex; justify-content:space-between; gap:6px; font-size:14px; }
.escort-passage span:not(.road-marten) { background:#10221dd9; padding:4px 8px; color:#f5eac8; }
.wagon { position:absolute; width:27%; left:3%; bottom:11%; transform:scaleX(-1); }
.wagon img:first-child { display:block; width:100%; }
.wagon img+img { position:absolute; left:14%; width:45%; bottom:56%; }
.rear { left:8%; bottom:50%; width:14%; transform:scaleX(-1); }
.ward.distant { width:22%; bottom:48%; left:5%; height:7%; }
.leader { position:absolute; bottom:10%; left:27%; width:23%; height:70%; object-fit:contain; object-position:bottom; filter:drop-shadow(0 1px 6px #1a271a); }
.ward { position:absolute; bottom:11%; left:18%; width:39%; height:13%; border-radius:50%; border:2px solid var(--aura); box-shadow:0 0 10px var(--aura),inset 0 0 8px var(--aura); }
.ward::before { position:absolute; content:""; inset:-370% -12% 0; background:linear-gradient(transparent,var(--aura)); opacity:.36; mask-image:radial-gradient(ellipse at bottom,#000 10%,transparent 75%); }
.beast.road-marten { left:51%; bottom:12%; width:16%; }
@media (prefers-reduced-motion:no-preference) {
  .ward { animation:spread 1.4s ease-out; }
  .rear { animation:pass 2.1s ease-out; }
  [data-realm="2"] .distant { animation-delay:.32s; animation-fill-mode:backwards; }
  .wagon { animation:pass 1.8s ease-out; }
  .breeze { animation:lift 1.8s ease-out; }
  .split .ward.distant { animation-delay:.2s; animation-fill-mode:backwards; }
}
@keyframes lift { from { transform:translate(-34%,45%) rotate(4deg); opacity:0; } }
@keyframes spread { 0% { transform:scale(.1); opacity:0; } 55% { transform:scale(1.65); } }
@keyframes pass { 0%,55% { transform:translateX(-30%) scaleX(-1); } }
</style>
