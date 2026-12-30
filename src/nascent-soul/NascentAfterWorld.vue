<script setup lang="ts">
import { dutyEnvoy } from "./guest-name";
import OccasionScene from "../presentation/OccasionScene.vue";
import { useSceneScore } from "../presentation/scene-score";
import {ceremonyConversation, ceremonyOpening, courtGuests} from "./occasion-conversations";
import { computed, ref, watch, onBeforeUnmount } from "vue";
import type { State } from "../world";
import { ceremonyGuests } from "./guest-art";
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import { crossingView, splitRescue } from "./crossing";
import TideTrace from "./TideTrace.vue";
import { characterArt, characterFlip, heroArt } from "../presentation/art";
const props = defineProps<{ game: State; visitingCourt?: boolean }>();
const emit=defineEmits<{conversation:[active:boolean];sound:[cue:import('../sound-cues').SoundCue];stopSound:[cue:import('../sound-cues').SoundCue]}>();
const guestName=ref("");
const conversation=computed(()=>ceremonyConversation(props.game,guestName.value, props.visitingCourt));
watch(()=>conversation.value.length>0,active=>emit('conversation',active));
onBeforeUnmount(()=>emit('conversation',false));
const selectedGuest=computed(()=>ceremonyGuests([guestName.value], props.game)[0]);
const guestCourtesy = computed(() => ({
  hero: props.game.social.gender !== "female" && props.game.realm === 3,
  partnerColumn: selectedGuest.value?.replyColumn,
  partnerReply: guestName.value === dutyEnvoy && props.game.journey.branch === "jian"
    ? "/art/nascent-crossing/sword-clerk-reply.webp"
    : undefined,
}));
const n = computed(() => props.game.nascentSoul);
const rescue = computed(() => splitRescue(props.game));
const crossing = computed(() => crossingView(props.game));
const passage = computed(() => crossing.value.passage);
const voyage = computed(() => n.value.ability !== "none" && !props.visitingCourt);
useSceneScore(() => {
  if (!voyage.value && n.value.celebration === "formal")
    return { chapter: "nascent", music: "grand-assembly", dialogue: !!conversation.value.length };
});
const holding = computed(() => voyage.value && n.value.ability !== "done" && (crossing.value.main || crossing.value.shore));
const heroPose = computed(() => holding.value ? "guard" : "idle");
const {frame:crewReply,play:reply}=useActorPlayback<string>();
watch(()=>[n.value.ability,n.value.crossing.focus,n.value.crossing.position,n.value.crossing.seal] as const, (now,old)=>{
 if(now.every((value,index)=>value===old[index]) || !voyage.value)return;
 const words=rescue.value ? '真君，铁掌下头还有个孩子！'
 : old[1]==='wide' && old[2]==='near' && n.value.last.includes("少年") ? '接住了！孩子没伤着！'
 : n.value.ability==='done' ? '看测杆！两岸的刻痕合上了！'
 : crossing.value.position==='eddy' && old[2]!=='eddy' ? '界锚已入回水湾！'
 : passage.value?.ready ? (passage.value.object === 'current' ? '等一等，瞧我这块木片！' : '看那两缕芦絮，分开了！')
 : crossing.value.focus==='none' && !crossing.value.fixed ? (crossing.value.position==='eddy' ? '阵眼还亮着，真君放心调息。' : '先在此岸候着，不急着入潮。')
 : crossing.value.focus==='wide' ? '两边的浪一齐落了！我看到真岸了！'
 : crossing.value.shore ? '彼岸的阵眼显出来了！' : '主潮已低，阵纹亮了！';
 const frames=[{value:words,durationMs:3200}];reply(frames,frames);
});
const guestNames = computed(() => courtGuests(props.game, props.visitingCourt));
const guests = computed(() => ceremonyGuests(guestNames.value, props.game));
</script>
<template>
  <OccasionScene v-if="conversation.length && selectedGuest" title="礼庭相谈" background="/art/world-story/golden/dao-discussion-terrace.webp" :speaker="guestName" :opening="ceremonyOpening(game, guestName, visitingCourt)" :choices="conversation" :hero="characterArt(heroArt(game))" :hero-facing="characterFlip(heroArt(game), 'idle', 1)" :partner="selectedGuest.art" :partner-facing="selectedGuest.facing" :courtesy="guestCourtesy" @sound="emit('sound',$event)" @stop-sound="emit('stopSound',$event)" @close="guestName=''"/>
  <div
    class="after-world"
    :class="{
      voyage,
      formal: n.celebration === 'formal',
      'main-held': crossing.main,
      'shore-held': crossing.shore,
      'at-eddy': crossing.position === 'eddy',
      'seal-fixed': crossing.fixed,
      crossed: n.ability === 'done',
    }"
    :data-ability="n.ability"
    :data-celebration="n.celebration"
  >
    <img
      class="after-hero"
      :style="{ transform: `scaleX(${characterFlip(heroArt(game), heroPose, voyage ? 1 : undefined)})` }"
      :src="
        characterArt(
          heroArt(game),
          heroPose,
        )
      "
      :alt="voyage ? n.ability === 'done' ? '你收功望向彼岸' : holding ? '你在岸边护持潮隙' : '你在岸边收势调息' : '你出关立于礼庭'"
    />
    <template v-if="voyage">
      <div v-if="rescue" class="bank-danger">
        <img src="/art/nascent-journey/stay-apprentice-reach.webp" alt="少年在岸边失足" />
        <div class="iron-judge">
          <img src="/art/bestiary/hand.webp" alt="鸦面铁判举掌向少年拍落" />
          <svg viewBox="0 0 100 105" aria-hidden="true">
            <path v-if="rescue.answer === 'thread'" d="M20 19 Q58 8 90 -9 L106 -18" stroke="#eeffff" />
            <g v-else stroke="#ffdc79">
              <circle cx="50" cy="45" r="7" />
              <path d="M50 39l4 6-4 6-4-6Z" />
            </g>
          </svg>
        </div>
      </div>
      <svg v-if="holding && crossing.focus !== 'none'" class="spirit-paths" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path v-if="crossing.focus !== 'shore'" d="M19 48 Q26 45 35 55"/>
        <path v-if="crossing.focus !== 'main'" d="M19 48 Q34 22 53 44"/>
      </svg>
      <div v-if="crewReply" class="crew-reply" role="status"><strong>阵舟掌尺使</strong><span>“{{crewReply}}”</span></div>
      <div class="tidal-current main-current" aria-hidden="true">
        <i></i><i></i><i></i>
      </div>
      <div class="tidal-current shore-current" aria-hidden="true">
        <i></i><i></i>
      </div>
      <TideTrace v-if="passage?.ready" :place="passage.object" />
      <div
        v-if="crossing.main"
        class="crossing-ward main-ward"
        role="img"
        aria-label="主潮被压低，通往回水湾的水道敞开"
      ></div>
      <div
        v-if="crossing.shore"
        class="crossing-ward shore-ward"
        role="img"
        aria-label="侧岸回流分开，登岸水面平稳"
      ></div>
      <img
        v-if="crossing.fixed"
        class="fixed-seal"
        src="/art/outer-sea/seal.webp"
        alt="镇潮印悬于主潮，独立镇住浪墙"
      />
      <div class="boundary-anchor" role="img" :aria-label="crossing.boat">
        <i/><b/><span>界</span>
      </div>
      <img
        v-if="n.ability === 'done'"
        class="shore-marker"
        src="/art/nascent-crossing/surveyors-v1.webp"
        alt="彼岸测绘队员已立起测杆，俯身展开航图"
      />
      <div class="after-receipt" role="status">
        <strong>{{ crossing.boat }}</strong>
        <span v-if="n.ability === 'done'"
          >界锚已定，元婴归窍。两岸的测杆都看得清了。</span
        >
        <span v-else
          ><b v-if="crossing.focus === 'wide'">元婴分念 · </b>{{ crossing.main ? "主潮已稳" : "主潮遮断阵纹" }} ·
          {{ crossing.shore ? "真岸已现" : "侧岸回流仍在"
          }}{{ crossing.fixed ? " · 镇潮印独立镇流" : "" }}</span
        >
      </div>
    </template>
    <template v-else>
      <div
        v-if="n.celebration === 'formal'"
        class="ceremony-runner"
        aria-hidden="true"
      ></div>
      <img
        v-if="['simple', 'formal'].includes(n.celebration)"
        class="ceremony-table"
        src="/art/nascent-crossing/ceremony-tea-v1.webp"
        alt="礼案上摆着青瓷茶盏和封好的贺函"
      />
      <figure
        v-for="(guest, index) in guests"
        :key="guest.name"
        class="ceremony-guest"
        :style="{
          left: `${index < 2 ? 13 + index * 13 : 67 + (index - 2) * 15}%`,
          bottom: `24%`,
        }"
      >
        <button class="guest-talk" :disabled="!ceremonyConversation(game,guest.name,visitingCourt).length" :aria-label="`与${guest.name}交谈`" @click="guestName=guest.name"><img :src="guest.art" :alt="guest.name" :style="{transform:`scaleX(${index < 2 ? -guest.facing : guest.facing})`}" /></button>
        <figcaption>{{ guest.name }}</figcaption>
      </figure>
      <div class="after-receipt" role="status">
        <strong>{{
          n.celebration === "formal"
            ? "元婴观礼 · 宾客来贺"
            : n.celebration === "simple"
              ? "一盏清茶 · 与旧识行简礼"
              : n.celebration === "deferred"
                ? "观礼暂缓 · 平安信先行"
                : "出关庭前 · 待定礼仪"
        }}</strong
        ><span>{{
          guestNames.length ? "到场：" + guestNames.join("、") : "庭中暂未入席。"
        }}</span>
      </div>
    </template>
  </div>
</template>
<style scoped>
.bank-danger { position:absolute; inset:0; z-index:3; pointer-events:none; }
.bank-danger > img, .iron-judge { position:absolute; bottom:51%; height:19%; width:auto; left:48%; transform:translateX(-50%); }
.iron-judge { left:56%; height:23%; aspect-ratio:850/890; }
.iron-judge img, .iron-judge svg { position:absolute; inset:0; width:100%; height:100%; }
.iron-judge svg { overflow:visible; fill:none; filter:drop-shadow(0 0 3px #aae6ff); }
.iron-judge g { filter:drop-shadow(0 0 2px #ff581c); }
@media (prefers-reduced-motion:no-preference) {
  .bank-danger, .crew-reply { animation: bank-reveal .26s ease-out; }
  @keyframes bank-reveal { from {opacity:0} to {opacity:1} }
}
.crew-reply{position:absolute;left:29%;top:12%;max-width:290px;display:grid;gap:4px;padding:10px 14px;background:#142e28ed;border-left:2px solid #d5bb7e;color:#f4e5c8;z-index:5;font-size:14px}.crew-reply strong{color:#e9d3a0}
.guest-talk{pointer-events:auto;background:transparent;border:0;padding:0;width:100%;height:100%;cursor:pointer}.guest-talk:focus-visible{outline:2px solid #edda99}.guest-talk:disabled{pointer-events:none}

.after-world {
  isolation: isolate;
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.after-hero {
  position: absolute;
  left: 43%;
  bottom: 19%;
  height: 50%;
  width: 20%;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 12px 10px #0008);
  z-index: 2;
}
.ceremony-guest {
  position: absolute;
  margin: 0;
  width: 13%;
  height: 37%;
  z-index: 2;
  text-align: center;
}
.ceremony-guest img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 9px 8px #0008);
}
.ceremony-guest figcaption {
  position: absolute;
  top: 100%;
  opacity: 0;
  left: 50%;
  transform: translateX(-50%);
  pointer-events: none;
  font-size: 12px;
  white-space: nowrap;
  color: #f8e6bc;
  background: #182d25dc;
  padding: 3px 8px;
}
.guest-talk:is(:hover,:focus-visible) + figcaption { opacity: 1; }
.ceremony-runner {
  position: absolute;
  left: 42%;
  bottom: 12%;
  width: 19%;
  height: 36%;
  transform: perspective(300px) rotateX(55deg);
  background: #783e33b5;
  border: 3px double #ccb57d;
}
.ceremony-table {
  position: absolute;
  left: 30%;
  bottom: 16%;
  width: 12%;
  height: auto;
  filter: brightness(.86) drop-shadow(0 4px 4px #281d1566);
  z-index: 3;
}
.after-receipt {
  position: absolute;
  left: 5%;
  bottom: 4%;
  width: 48%;
  padding: 12px 16px;
  background: #10291eeb;
  border-left: 2px solid #d5bb7e;
  display: grid;
  gap: 5px;
  font-size: 14px;
  color: #f4e5c8;
  z-index: 4;
}
.after-receipt strong {
  font-size: 19px;
}
.spirit-paths {
  position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;
  fill: none; stroke: #fff6bb; stroke-width: .24; stroke-linecap: round;
  filter: drop-shadow(0 0 4px #88ffe9);
}
@media (prefers-reduced-motion: no-preference) {
  .spirit-paths path { stroke-dasharray: 60; animation: reach-tide .72s ease-out; }
  @keyframes reach-tide { from { stroke-dashoffset: 60; } to { stroke-dashoffset: 0; } }
}
@media (max-width: 900px) { .spirit-paths {transform: translateY(-21%)} }
.voyage .after-hero {
  left: 2%;
  bottom: 22%;
  height: 44%;
  width: 21%;
}
.boundary-anchor {
  position: absolute;
  left: 23%;
  bottom: 18%;
  width: 20%;
  height: 25%;
  object-fit: contain;
  transform-origin: center bottom;
  z-index: 2;
  transition:
    left 1.2s,
    bottom 1.2s,
    transform 1.2s;
}
.crossed .boundary-anchor {
  left: 45%;
  bottom: 45%;
  transform: scale(0.55);
}
.tidal-current {
  position: absolute;
  left: 29%;
  bottom: 18%;
  width: 45%;
  height: 38%;
  transform: rotate(-12deg);
}
.tidal-current i {
  position: absolute;
  inset: 15%;
  border-top: 6px double #8cb8b3a0;
  border-radius: 50%;
  transform: rotate(18deg);
}
.tidal-current i + i {
  inset: 35% 3%;
  transform: rotate(-15deg);
}
.tidal-current i + i + i {
  inset: 55% 15%;
  transform: rotate(12deg);
}
.main-held .main-current,
.shore-held .shore-current {
  opacity: 0.35;
}
.crossing-ward {
  position: absolute;
  left: 24%;
  bottom: 27%;
  width: 43%;
  height: 22%;
  border: 3px double #c4edce;
  border-radius: 50%;
  box-shadow:
    0 0 28px #a5e8c788,
    inset 0 0 38px #a5e8c755;
  transform: rotate(-17deg);
}
.shore-marker {
  position: absolute;
  left: 43%;
  bottom: 56%;
  width: 8%;
  height: auto;
  filter: drop-shadow(0 2px 2px #2c38294d);
}
.at-eddy .boundary-anchor {
  left: 35%;
  bottom: 34%;
  transform: scale(0.87);
}
.boundary-anchor {
  pointer-events:none;
  display:grid;
  place-items:center;
  color:#fff3ce;
  font:700 clamp(16px,2.1vw,36px) serif;
  text-shadow:0 1px 4px #102a38;
  background:radial-gradient(ellipse closest-side,#30646eaa,transparent);
}
.boundary-anchor > * {grid-area:1/1;}
.boundary-anchor i, .boundary-anchor b {
  width:2.15em;
  aspect-ratio:1;
  border:2px solid #f5dc91;
  box-shadow:0 0 15px #c1fdff,inset 0 0 13px #9ff8ff;
  background:#18343388;
  transform:rotate(45deg);
}
.boundary-anchor b {width:3.45em;border:3px double #a9f8ee;border-radius:50%;background:none;}
.boundary-anchor span {position:relative;}
.main-current {
  left: 23%;
  bottom: 26%;
  width: 29%;
  height: 29%;
}
.shore-current {
  left: 43%;
  bottom: 46%;
  width: 22%;
  height: 24%;
  transform: rotate(22deg);
}
.crossed .tidal-current {
  opacity: 0.35;
}
.main-ward {
  left: 23%;
  bottom: 29%;
  width: 30%;
  height: 17%;
}
.shore-ward {
  left: 43%;
  bottom: 48%;
  width: 20%;
  height: 15%;
  transform: rotate(20deg);
}
.fixed-seal {
  position: absolute;
  left: 28%;
  bottom: 45%;
  width: 8%;
  height: 12%;
  object-fit: contain;
  filter: drop-shadow(0 0 18px #d4eab0);
  z-index: 3;
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
@media (max-width: 900px) {
  .after-hero {
    bottom: 46%;
    height: 35%;
  }
  .ceremony-guest {
    bottom: 52% !important;
    height: 25%;
  }
  .ceremony-table {
    bottom: 46%;
  }
  .ceremony-runner {
    bottom: 42%;
    height: 24%;
  }
  .after-receipt {
    bottom: 46%;
    left: 3%;
    width: 42%;
    font-size: 12px;
  }
  .after-receipt strong {
    font-size: 14px;
  }
  .voyage .after-hero {
    bottom: 49%;
    height: 30%;
  }
  .boundary-anchor {
    bottom: 48%;
    height: 23%;
  }
  .crossed .boundary-anchor {
    bottom: 58%;
  }
  .crossing-ward {
    bottom: 49%;
  }
  .tidal-current {
    bottom: 45%;
  }
  .shore-marker {
    bottom: 57%;
  }
}
</style>
