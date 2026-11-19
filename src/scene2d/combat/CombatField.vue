<script setup lang="ts">
import SpokenDialogue from "../../presentation/dialogue/SpokenDialogue.vue";
import { computed, ref, watch } from "vue";
import { battleSpeech, type BattleSpeech, type SpeechBattle } from "../../combat-dialogue";
import { opponentFlip } from "./facing";
import ArtifactCast from "./ArtifactCast.vue";
import { artifactEffects } from "./artifact-effects";
import CharacterSprite from "../../presentation/CharacterSprite.vue";
import type { CharacterId } from "../../presentation/art";
import type { CombatSnapshot } from "./sequence";
import { useCombatPresentation } from "./use-combat-presentation";
import { combatArts, type CombatArt } from "../../combat";
const props = defineProps<{
  snapshot: CombatSnapshot | null;
  art?: CombatArt;
  hero: CharacterId;
  heroName: string;
  restingPose?: "idle" | "meditate";
}>();
const failed = ref(false);
const speech = ref<BattleSpeech | null>(null);
let spokenSnapshot: SpeechBattle | null = null;
watch(() => props.snapshot, now => {
  if (now && spokenSnapshot && now.id === spokenSnapshot.id && now.turn === spokenSnapshot.turn && now.player === spokenSnapshot.player && now.enemy === spokenSnapshot.enemy) return;
  speech.value = battleSpeech(now, spokenSnapshot, props.art);
  spokenSnapshot = now ? {...now} : null;
}, {immediate:true,deep:true});
const artifact = computed(() => props.art ? artifactEffects[props.art] : undefined);
const medium = computed(() => props.art ? combatArts[props.art].medium : "basic");
const {beat,pose,stop}=useCombatPresentation(()=>props.snapshot);
const battlePose = computed(() => artifact.value && ["approach", "strike"].includes(beat.value?.phase ?? "") ? "guard" : pose.value);
watch(
  () => props.snapshot?.enemyImage,
  () => (failed.value = false),
);
defineExpose({ stop });
</script>
<template>
  <div
    v-if="snapshot"
    class="combat-field"
    :data-medium="medium"
    :data-art="art"
    :data-phase="beat?.phase || 'ready'"
    :class="{
      'enemy-hit': beat?.phase === 'impact' && beat.enemyLost,
      'player-hit': beat?.phase === 'impact' && beat.playerLost,
    }"
  >
    <div class="combat-player">
      <CharacterSprite :character="hero" :pose="battlePose === 'idle' ? restingPose ?? 'idle' : battlePose" :facing="1" :label="heroName" /><span
        class="combat-name"
        >{{ heroName }}</span
      ><b v-if="beat?.phase === 'impact' && beat.playerLost" class="combat-loss"
        >−{{ beat.playerLost }}</b
      >
    </div>
    <div class="combat-enemy">
      <img
        v-if="snapshot.enemyImage && !failed"
        :src="snapshot.enemyImage"
        :alt="snapshot.enemyName"
        :style="{transform: `scaleX(${opponentFlip(snapshot.enemyImage)})`}"
        @error="failed = true"
      /><span class="combat-name">{{ snapshot.enemyName }}</span
      ><b v-if="beat?.phase === 'impact' && beat.enemyLost" class="combat-loss"
        >−{{ beat.enemyLost }}</b
      >
    </div>
    <aside v-if="speech" class="battle-speech" aria-label="对手对白">
      <strong>{{speech.speaker}}<small v-if="speech.delivery"> · {{speech.delivery}}</small></strong>
      <SpokenDialogue :key="speech.speaker" :lines="[speech.text]" />
    </aside>
    <ArtifactCast v-if="beat && artifact" :effect="artifact" :phase="beat.phase" />
    <div v-if="beat && art" class="combat-art" :class="medium" aria-live="polite"><i /><span>{{ combatArts[art].name }}</span></div>
    <div v-if="beat" class="combat-skip">
      <button @click="stop">跳过招式演出</button>
    </div>
  </div>
</template>
<style scoped>
.combat-field {
  position: absolute;
  inset: 0;
  pointer-events: none;
  --combat-reach: 80px;
}
.combat-player,
.combat-enemy {
  position: absolute;
  bottom: 27%;
  height: 48%;
  width: 22%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  filter: drop-shadow(0 14px 10px #0009);
  transition: transform 180ms ease-out;
}
.combat-player {
  left: 21%;
}
.combat-enemy {
  right: 21%;
}
.combat-player :deep(.character-sprite) {
  height: 100%;
  width: 100%;
  min-height: 0;
}
.combat-enemy img {
  height: 100%;
  width: 100%;
  min-height: 0;
  object-fit: contain;
  object-position: bottom;
}
.combat-name {
  /* Keep identity beside the figure, above a multi-line command bar. */
  position: absolute;
  bottom: 35%;
  left: 50%;
  transform: translateX(-50%);
  color: #f5e6bb;
  background: #102720db;
  padding: 4px 12px;
  border-bottom: 1px solid #bda56c;
  white-space: nowrap;
  font-size: 14px;
}
[data-phase="approach"] .combat-player,
[data-phase="strike"] .combat-player {
  transform: translateX(var(--combat-reach));
}
[data-phase="approach"] .combat-enemy {
  transform: translateX(calc(var(--combat-reach) * -0.35));
}
[data-phase="strike"] .combat-enemy {
  transform: translateX(calc(var(--combat-reach) * -0.7));
}
[data-phase="impact"].enemy-hit .combat-enemy {
  transform: translateX(18px);
  filter: brightness(1.3) drop-shadow(0 14px 10px #0009);
}
[data-phase="impact"].player-hit .combat-player {
  transform: translateX(-12px);
}
.combat-loss {
  position: absolute;
  top: 10%;
  right: 8%;
  color: #ffe0ad;
  text-shadow: 0 2px 4px #4d1d08;
  font-size: 25px;
}
.battle-speech {pointer-events:auto;position:absolute;right:18%;top:5%;width:min(340px,38%);box-sizing:border-box;padding:12px 16px;background:#f2ead8f5;color:#263c36;border:1px solid #b5a781;border-radius:8px;box-shadow:0 5px 18px #0004;z-index:4;}
.battle-speech::after {content:"";position:absolute;right:28%;bottom:-9px;width:16px;height:16px;background:#f2ead8;transform:rotate(45deg);border-right:1px solid #b5a781;border-bottom:1px solid #b5a781;}
.battle-speech strong {font-size:13px;color:#586249;}
.battle-speech p {font-size:15px;line-height:1.6;margin:5px 0 0;}
@media(max-width:900px) {.battle-speech {right:5%;top:4%;width:55%;padding:8px 10px;}.battle-speech p {font-size:12px;}}
.combat-art { position:absolute; inset:30% 27% 38%; display:grid; place-items:center; }
.combat-art i { width:100%; height:4px; background:#e5f3c6; box-shadow:0 0 18px 8px #b1dbb970; transform:rotate(-16deg); }
.combat-art span { align-self:end; color:#fff0bd; background:#0c241edd; padding:5px 12px; }
.combat-art.spell i { height:40px; border-radius:50%; background:radial-gradient(ellipse,#e4f5ee,#81d6dc66,transparent); transform:none; }
.combat-art.binding i { height:70px; border:5px double #b0ce87; background:transparent; border-radius:50%; transform:rotate(-25deg); }
.combat-art.wind i {height:70px;border:3px solid #cdebe2;border-left-color:transparent;border-right-color:transparent;border-radius:50%;background:transparent;transform:rotate(-18deg);}
.combat-art.ward i { width:65px;height:95px;border:5px double #e3c582;background:#d8cb8622;border-radius:50%;transform:none;justify-self:start; }
[data-medium="spell"][data-phase="approach"] .combat-player,
[data-medium="spell"][data-phase="strike"] .combat-player,
[data-medium="ward"][data-phase="strike"] .combat-player,
[data-medium="wind"][data-phase="strike"] .combat-player,
[data-medium="binding"][data-phase="strike"] .combat-player { transform:none; }
[data-art="tideCut"] .combat-art i,[data-art="sealAnchor"] .combat-art i,[data-art="pearlReflect"] .combat-art i {visibility:hidden;}
[data-art="tideCut"] .combat-player,[data-art="sealAnchor"] .combat-player,[data-art="pearlReflect"] .combat-player {transform:none;}
.combat-skip {
  position: absolute;
  left: 50%;
  top: 19%;
  transform: translateX(-50%);
}
.combat-skip button {
  pointer-events: auto;
  cursor: pointer;
  padding: 7px 12px;
  color: #e8ddc1;
  border: 1px solid #b39b69;
  background: #112821d9;
}
@media (prefers-reduced-motion: reduce) {
  .combat-player,
  .combat-enemy {
    transition: none;
  }
}
@media (max-width: 900px) {
  .combat-field {
    --combat-reach: 28px;
  }
  .combat-player,
  .combat-enemy {
    bottom: 38%;
    height: 35%;
    width: 29%;
  }
  .combat-player {
    left: 13%;
  }
  .combat-enemy {
    right: 13%;
  }
}
</style>
