<script setup lang="ts">
import ThunderHorizon from "./ThunderHorizon.vue";
import ThunderImplement from "./ThunderImplement.vue";
import { computed, watch } from "vue";
import { useBattleTempo } from "../combat/battle-tempo";
import {useActorPlayback} from "../../presentation/actor-action/use-actor-playback";
import type { TribulationPresentation } from "./presentation";
const props = defineProps<{ scene: TribulationPresentation }>();
const emit = defineEmits<{ performing: [value: boolean] }>();
const playback=useActorPlayback<boolean>({onEnd:()=>emit('performing',false)});
const playing=computed(()=>playback.frame.value===true);
const finish=playback.stop;
const tempo = useBattleTempo();
const duration = computed(() => 1300 / (tempo?.rate.value || 1));
const form=computed(()=>playing.value ? props.scene.result?.form : props.scene.phase?.form);
watch(()=>props.scene.result?.serial,()=>{
 finish();
 if(!props.scene.result || tempo?.rate.value === 0)return;
 playback.play([{value:true,durationMs:duration.value}]);
 if(playing.value)emit('performing',true);
});
</script>
<template>
  <div
    class="thunder-world"
    :class="[{ playing, cleared: scene.cleared }, form ? `form-${form}` : '']"
    :style="{
      '--exchange-duration': duration + 'ms',
      '--light':
        (playing ? scene.result?.color : scene.phase?.color) || '#a6ecff',
    }"
  >
    <ThunderHorizon v-if="playing && form" :key="scene.result?.serial" :form="form" :illusion="scene.result?.illusion" />
    <div v-if="form" class="phase-field" aria-hidden="true"><i/><i/><i/></div>
    <div class="cloud-ring" aria-hidden="true"></div>
    <img
      class="thunder-hero"
      :src="playing ? scene.result?.hero || scene.hero : scene.hero"
      alt="渡劫中的主角"
    />
    <img
      v-if="playing && !scene.result?.illusion"
      :key="scene.result?.serial"
      class="bolt"
      :src="scene.assets.strike"
      alt=""
    />
    <img v-if="playing && !scene.result?.illusion" class="impact" :src="scene.assets.impact" alt="" />
    <img
      v-if="playing && scene.result?.ward && !scene.result.implement"
      class="ward"
      :src="scene.assets.ward"
      alt=""
    />
    <svg v-if="playing && scene.result?.contact" :key="'cut'+scene.result.serial" class="arc"
      :class="scene.result.contact" viewBox="0 0 600 480" aria-hidden="true">
      <path d="M280 348 338 276 335 258 399 222 385 221 530 52 405 216 427 212 342 264 345 277 Z" />
      <path d="M280 348 233 222 177 193 194 193 56 97 183 188 157 184 226 226 Z" />
      <path d="M280 348 312 159 298 164 378 0 310 152 319 150 Z" />
    </svg>
    <ThunderImplement
      v-if="playing && scene.result?.implement"
      :key="scene.result.serial"
      :implement="scene.result.implement"
    />
    <div v-if="scene.phase" class="thunder-readout" aria-live="polite">
      <small>{{ scene.phase.title }} · 第{{ scene.phase.turn }}合</small
      ><strong>{{ scene.phase.signal }}</strong>
      <p>{{ scene.phase.tell }}</p>
      <label
        >气势 {{ scene.phase.hp }} / {{ scene.phase.maxHp
        }}<meter :value="scene.phase.hp" :max="scene.phase.maxHp"
      /></label>
      <label
        >雷势 {{ scene.phase.pressure
        }}<meter :value="scene.phase.pressure" :max="scene.phase.maxPressure"
      /></label>
    </div>
    <div v-else-if="scene.cleared" class="thunder-readout victory">
      <strong>{{ scene.victoryTitle }}</strong>
      <p>{{ scene.victoryText }}</p>
    </div>
    <div v-if="playing && scene.result" class="exchange">
      {{ scene.result.label
      }}<small
        >雷势 −{{ scene.result.damage }} · 承伤
        {{ scene.result.incoming }}</small
      >
    </div>
    <button v-if="playing" class="skip" @click="finish">略过演出</button>
  </div>
</template>
<style scoped>
.arc { position:absolute; pointer-events:none; width:64%; left:10%; bottom:12%; height:84%; fill:#fffde9; filter:drop-shadow(0 0 9px var(--light)); transform-origin:47% 73%; animation:cleave var(--exchange-duration) both }
.arc.recoil { animation-name:rebound; fill:#ffd1a5 }
@keyframes cleave { 0%,24% {opacity:0;transform:scale(.04)} 42% {opacity:1;transform:scale(1)} 78%,100% {opacity:0;transform:scale(1.22)} }
@keyframes rebound { 0%,16% {opacity:0;transform:scale(1.15)} 42% {opacity:.85;transform:scale(.62)} 63%,100% {opacity:0;transform:scale(.09)} }
@media(prefers-reduced-motion:reduce){.arc{display:none}}
.thunder-world {
  position: absolute;
  inset: 0;
  --light: #a6ecff;
  pointer-events: none;
}
.phase-field { position:absolute; left:20%; width:38%; top:8%; height:66%; opacity:.55; }
.phase-field i { position:absolute; border:1px solid var(--light); box-shadow:0 0 18px color-mix(in srgb, var(--light), transparent 75%); }
.playing :deep(.thunder-horizon > *), .playing :deep(.thunder-implement > *) {
  animation-duration: var(--exchange-duration);
}
.playing.form-body .phase-field { animation: pressure-ring var(--exchange-duration) ease both; }
.playing.form-mind .phase-field { animation: split-current var(--exchange-duration) ease both; }
.playing.form-mind .bolt { width:15%;left:33%; }
.playing.form-unity .phase-field { animation: converge var(--exchange-duration) ease both; }
.playing.form-unity .bolt { width:30%;left:25%; }
@keyframes pressure-ring { 40% {transform:scale(.86);opacity:.9} 100% {transform:scale(1.06);opacity:.4} }
@keyframes split-current { 35% {transform:translateX(-3%);opacity:.8} 70% {transform:translateX(3%)} }
@keyframes converge { from {transform:scaleX(1.3);opacity:.3} 50% {transform:scaleX(.7);opacity:.85} to {transform:scaleX(1);opacity:.55} }
.form-body .phase-field i { left:0; right:0; bottom:0; height:12%; border-radius:50%; transform:rotate(-5deg); }
.form-body .phase-field i:nth-child(2) { bottom:8%; left:8%;right:8%; }
.form-body .phase-field i:nth-child(3) { bottom:16%; left:16%;right:16%; }
.form-mind .phase-field i { width:18%;height:60%;top:8%;border-radius:50%;transform:rotate(18deg);background:linear-gradient(transparent,#b598e91a,transparent); }
.form-mind .phase-field i:nth-child(2) { right:0;transform:rotate(-18deg);opacity:.45; }
.form-mind .phase-field i:nth-child(3) { left:32%;width:36%;height:28%;top:4%;border-style:dashed;transform:none; }
.form-unity .phase-field i { left:2%;width:45%;height:70%;border-radius:50%;transform:rotate(-22deg); }
.form-unity .phase-field i:nth-child(2) { left:auto;right:2%;transform:rotate(22deg); }
.form-unity .phase-field i:nth-child(3) { left:49%;width:2%;height:70%;border-width:0 1px;box-shadow:0 0 14px var(--light); }
.thunder-hero {
  position: absolute;
  left: 30%;
  bottom: 22%;
  width: 19%;
  height: 44%;
  object-fit: contain;
  filter: drop-shadow(0 12px 13px #000b);
  z-index: 2;
}
.cloud-ring {
  position: absolute;
  left: 13%;
  top: 3%;
  width: 49%;
  height: 27%;
  border-radius: 50%;
  box-shadow: inset 0 -15px 50px #658d9b33;
  animation: gather 5s ease-in-out infinite;
}
.bolt {
  position: absolute;
  left: 28%;
  top: -6%;
  height: 100%;
  width: 23%;
  object-fit: contain;
  z-index: 4;
  animation: fall var(--exchange-duration) both;
  filter: drop-shadow(0 0 16px var(--light));
}
.impact {
  position: absolute;
  left: 16%;
  bottom: 15%;
  width: 50%;
  height: 26%;
  object-fit: contain;
  z-index: 3;
  animation: impact var(--exchange-duration) both;
}
.ward {
  position: absolute;
  left: 25%;
  bottom: 19%;
  height: 50%;
  width: 29%;
  object-fit: contain;
  z-index: 3;
  animation: ward var(--exchange-duration) both;
}
.thunder-readout {
  position: absolute;
  left: 4%;
  bottom: 4%;
  width: 25%;
  padding: 16px 20px;
  background: #101c29e6;
  border-left: 2px solid var(--light);
  color: #f4edd9;
}
.thunder-readout strong {
  display: block;
  font-size: 24px;
  margin: 5px 0;
}
.thunder-readout p {
  margin: 6px 0;
  font-size: 14px;
  line-height: 1.6;
}
.thunder-readout label {
  display: block;
  font-size: 13px;
  margin-top: 6px;
}
.thunder-readout meter {
  display: block;
  width: 100%;
  height: 8px;
  accent-color: #badddd;
}
.exchange {
  position: absolute;
  left: 22%;
  top: 30%;
  width: 30%;
  text-align: center;
  color: #fff3ca;
  font-size: 27px;
  text-shadow: 0 2px 8px #000;
  z-index: 5;
  animation: receipt var(--exchange-duration) both;
}
.exchange small {
  display: block;
  font-size: 15px;
  margin-top: 8px;
}
.skip {
  position: absolute;
  bottom: 3%;
  left: 44%;
  pointer-events: auto;
  background: #142434df;
  color: #eee;
  border: 1px solid #acb3b7;
  padding: 8px;
  z-index: 6;
}
.cleared .cloud-ring {
  display: none;
}
.playing .thunder-hero {
  animation: brace var(--exchange-duration) both;
}
@keyframes fall {
  0%,
  12% {
    opacity: 0;
    transform: translateY(-35%) scaleX(0.4);
  }
  25%,
  45% {
    opacity: 1;
    transform: translateY(0) scaleX(1);
  }
  100% {
    opacity: 0;
  }
}
@keyframes impact {
  0%,
  25% {
    opacity: 0;
    transform: scale(0.3);
  }
  45% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(1.12);
  }
}
@keyframes ward {
  0% {
    opacity: 0;
    transform: scale(0.75);
  }
  20%,
  60% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(1.08);
  }
}
@keyframes brace {
  30% {
    transform: translateY(0);
  }
  42% {
    transform: translate(3px, 2px);
  }
  65% {
    transform: translate(0);
  }
}
@keyframes receipt {
  0%,
  30% {
    opacity: 0;
  }
  50%,
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@keyframes gather {
  50% {
    opacity: 0.5;
    transform: scale(1.08);
  }
}
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
  }
  .bolt,
  .impact {
    opacity: 0.65;
  }
  .exchange {
    opacity: 1;
  }
}
@media (max-width: 900px) {
  .thunder-readout {
    top: 21%;
    bottom: auto;
    left: 3%;
    width: 32%;
    padding: 8px;
  }
  .thunder-readout strong {
    font-size: 17px;
  }
  .thunder-hero {
    left: 39%;
    bottom: 42%;
    height: 33%;
    width: 23%;
  }
  .bolt {
    left: 39%;
    height: 65%;
  }
  .ward {
    left: 34%;
    bottom: 37%;
    height: 40%;
  }
  .impact {
    left: 25%;
    bottom: 34%;
  }
  .exchange {
    left: 37%;
    top: 20%;
  }
  .skip {
    left: 65%;
    bottom: 48%;
  }
}
</style>
