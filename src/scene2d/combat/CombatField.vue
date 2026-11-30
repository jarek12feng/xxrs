<script setup lang="ts">
import SpokenDialogue from "../../presentation/dialogue/SpokenDialogue.vue";
import DialoguePanel from "../../presentation/dialogue/DialoguePanel.vue";
import { computed, ref, watch } from "vue";
import { battleSpeech, type BattleSpeech, type SpeechBattle } from "../../combat-dialogue";
import { opponentFlip } from "./facing";
import RealmCastField from "./RealmCastField.vue";
import PursuitBlades from "./PursuitBlades.vue";
import type { ArtContext } from "../../combat";
import EquipmentCast from "./EquipmentCast.vue";
import ArtifactCast from "./ArtifactCast.vue";
import { artifactEffects, handTools } from "./artifact-effects";
import { battleImplement, battleImplementImage } from "./battle-implement";
import type { EquipmentContext } from "../../equipment/context";
import CharacterSprite from "../../presentation/CharacterSprite.vue";
import { characterArt, type CharacterId } from "../../presentation/art";
import { realmCastArt, type CombatSnapshot } from "./sequence";
import { useCombatPresentation } from "./use-combat-presentation";
import { combatArts, type CombatArt } from "../../combat";
const props = defineProps<{
  snapshot: CombatSnapshot | null;
  art?: CombatArt;
  pursuit?: ArtContext["swordPursuit"];
  realm?: number;
  equipment?: EquipmentContext;
  hero: CharacterId;
  heroName: string;
  restingPose?: "idle" | "meditate";
  aftermath?: 'success' | 'warning' | 'neutral';
}>();
const emit = defineEmits<{ skip: [] }>();
const failed = ref(false);
const speech = ref<BattleSpeech | null>(null);
let spokenSnapshot: SpeechBattle | null = null;
watch(() => props.snapshot, now => {
  if (now && spokenSnapshot && now.id === spokenSnapshot.id && now.turn === spokenSnapshot.turn && now.player === spokenSnapshot.player && now.enemy === spokenSnapshot.enemy) return;
  speech.value = battleSpeech(now, spokenSnapshot, props.art);
  spokenSnapshot = now ? {...now} : null;
}, {immediate:true,deep:true});
const artifact = computed(() => props.art ? artifactEffects[props.art] : undefined);
const realmArt = computed(() => realmCastArt(props.realm, props.art));
const medium = computed(() => props.art ? combatArts[props.art].medium : "basic");
const {beat,pose,stop}=useCombatPresentation(()=>props.snapshot, () => !!realmArt.value);
const move = computed(() => {
  if (props.art) return combatArts[props.art].move;
  const effect = beat.value?.snapshot.effect;
  if (effect === "strike" || effect === "guard" || effect === "discern") return effect;
});
const handTool = computed(() => {
  if (!beat.value || artifact.value) return;
  if (props.art === "swordRush") {
    return battleImplement(props.equipment, "strike") === "sword" ? "sword" : undefined;
  }
  return props.art ? handTools[props.art] :
    battleImplement(props.equipment, move.value, beat.value.incomingTell === "discern");
});
const toolImage = computed(() => handTool.value && battleImplementImage(handTool.value, props.equipment));
const advances = computed(() => move.value === "strike" &&
  (props.art === "swordRush" || (!props.art && handTool.value !== "tideBlade")));
const battlePose = computed(() => {
  if (!beat.value && props.aftermath === 'warning' && props.snapshot?.player === 0) return 'hurt';
  if (!beat.value) return pose.value;
  const { phase, snapshot, playerLost } = beat.value;
  if (snapshot.player === 0 && (phase === "impact" || phase === "return")) return "hurt";
  if (playerLost && phase === "impact" && move.value !== "guard" && props.art !== "pearlReflect") return "hurt";
  if (artifact.value) return artifact.value.poses[phase];
  if (phase === "strike" && move.value) return move.value === "strike" && advances.value ? "attack" : "guard";
  if (phase === "impact" && (move.value === "guard" || move.value === "discern")) return "guard";
  return pose.value;
});
const enemyImage = computed(() => {
  const image = props.snapshot?.enemyImage;
  if (image !== "/art/characters/raider.webp" && image !== "/art/characters/golem.webp") return image;
  const id = image.includes("raider") ? "raider" : "golem";
  if (beat.value?.phase === "impact" && beat.value.enemyLost) return characterArt(id, "hurt");
  if (beat.value?.phase === "strike" && beat.value.playerLost) return characterArt(id, "attack");
  return image;
});
watch(enemyImage, () => (failed.value = false));
function skip() { stop(); emit("skip"); }
defineExpose({ stop });
</script>
<template>
  <div
    v-if="snapshot"
    class="combat-field"
    :data-medium="medium"
    :data-art="art"
    :data-move="beat ? move ?? beat.snapshot.effect : undefined"
    :data-advance="beat && advances ? '' : undefined"
    :data-tool="handTool"
    :data-relic="artifact?.shape"
    :data-phase="beat?.phase || 'ready'"
    :data-aftermath="aftermath"
    :class="{ 'enemy-felled': aftermath === 'success' && snapshot.enemy === 0, 'enemy-hit': beat?.phase === 'impact' && beat.enemyLost, 'player-hit': beat?.phase === 'impact' && beat.playerLost, 'opponent-presses': beat?.playerLost && beat.incomingTell === 'guard' && enemyImage }"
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
        v-if="enemyImage && !failed"
        :src="enemyImage"
        :alt="snapshot.enemyName"
        :style="{transform: `scaleX(${opponentFlip(enemyImage)})`}"
        @error="failed = true"
      /><slot v-else name="enemy" />
      <span class="combat-name">{{ snapshot.enemyName }}</span
      ><b v-if="beat?.phase === 'impact' && beat.enemyLost" class="combat-loss"
        >−{{ beat.enemyLost }}</b
      >
    </div>
    <slot name="field-effect" :phase="beat?.phase" />
    <PursuitBlades v-if="beat && art === 'swordRush'" :contact="pursuit" :phase="beat.phase" />
    <RealmCastField v-if="realmArt && beat" :key="beat.snapshot.turn" :realm="realm ?? 0" :art="realmArt" :phase="beat.phase" :reflected="beat.incomingTell === 'discern'" />
    <DialoguePanel as="aside" :key="speech.speaker" :content="speech.text" v-if="speech && !aftermath" class="battle-speech" aria-label="对手对白">
      <strong>{{speech.speaker}}<small v-if="speech.delivery"> · {{speech.delivery}}</small></strong>
      <SpokenDialogue :key="speech.speaker" :lines="[speech.text]" />
    </DialoguePanel>
    <ArtifactCast v-if="beat && artifact" :effect="artifact" :phase="beat.phase" :reflected="beat.incomingTell === 'discern'" :sheltered="beat.previousEffect === 'guard'" />
    <EquipmentCast v-else-if="beat && handTool" :tool="handTool" :image="toolImage" :phase="beat.phase" :ordinary="!art" :pursuit="art === 'swordRush'" />
    <div v-if="beat && art" class="combat-art" :class="medium" aria-live="polite">
      <i v-if="!realmArt && !artifact && !handTool && art !== 'swordRush' && (beat.phase === 'strike' || beat.phase === 'impact')" />
      <span>{{ combatArts[art].name }}</span>
    </div>
    <div v-if="beat" class="combat-skip">
      <button @click="skip">跳过招式演出</button>
    </div>
  </div>
</template>
<style scoped>
.combat-field {
  position: absolute;
  inset: 0;
  pointer-events: none;
  anchor-scope: --caster, --foe;
  isolation:isolate;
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
.combat-field > .realm-cast { z-index:-1; }
.combat-player {
  anchor-name: --caster;
  left: 21%;
}
.combat-enemy {
  anchor-name: --foe;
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
.combat-field[data-advance][data-phase="approach"] .combat-player {
  transform: translateX(calc(var(--combat-reach) * .34));
}
.combat-field[data-advance][data-phase="strike"] .combat-player {
  transform: translateX(var(--combat-reach));
}
.combat-field[data-advance][data-phase="impact"] .combat-player {
  transform: translateX(calc(var(--combat-reach) * .72));
}
.opponent-presses[data-phase="strike"] .combat-enemy {
  transform: translateX(calc(var(--combat-reach) * -.44));
}
[data-phase="impact"].enemy-hit .combat-enemy {
  transform: translateX(18px);
  filter: brightness(1.3) drop-shadow(0 14px 10px #0009);
}
[data-phase="impact"].player-hit .combat-player {
  translate: -12px 0;
}
[data-phase="impact"].player-hit[data-move="guard"] .combat-player {
  translate: -5px 0;
}
.combat-field[data-phase="ready"].enemy-felled .combat-enemy { opacity:.58; rotate:6deg; transform-origin:50% 90%; }
.combat-field[data-phase="ready"][data-aftermath="neutral"] .combat-player { translate:-12% 0; }
@media (prefers-reduced-motion:no-preference) {
  .combat-field[data-phase="ready"][data-aftermath="neutral"] .combat-player { transition:translate .18s ease-out; }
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
.combat-art { position:absolute; inset:30% 27% 38%; display:grid; grid-template-rows:1fr auto; place-items:center; }
.combat-art i { width:100%; height:4px; background:#e5f3c6; box-shadow:0 0 18px 8px #b1dbb970; transform:rotate(-16deg); }
.combat-art span { grid-row:2; align-self:end; color:#fff0bd; background:#0c241edd; padding:5px 12px; }
.combat-art.spell i { height:40px; border-radius:50%; background:radial-gradient(ellipse,#e4f5ee,#81d6dc66,transparent); transform:none; }
.combat-art.binding i { height:70px; border:5px double #b0ce87; background:transparent; border-radius:50%; transform:rotate(-25deg); }
.combat-art.wind i {height:70px;border:3px solid #cdebe2;border-left-color:transparent;border-right-color:transparent;border-radius:50%;background:transparent;transform:rotate(-18deg);}
.combat-art.ward i { width:65px;height:95px;border:5px double #e3c582;background:#d8cb8622;border-radius:50%;transform:none;justify-self:start; }
/* Apply weight to the figures while names and damage stay level. */
[data-relic] .character-sprite,[data-relic] .combat-enemy img {
  transform-origin:50% 96%;transition:rotate 130ms,translate 130ms,scale 130ms;
}
[data-relic] .combat-enemy {transform:none;}
[data-relic="seal"][data-phase="strike"] .character-sprite {translate:0 -3%;rotate:-3deg;}
[data-relic="seal"][data-phase="impact"] .character-sprite {rotate:5deg;}
[data-relic].player-hit .character-sprite {translate:-2% 0;}
[data-relic="seal"].enemy-hit .combat-enemy img {scale:1.03 .93;rotate:2deg;}
[data-relic="sword"][data-phase="strike"] .character-sprite {rotate:6deg;}
[data-relic="sword"][data-phase="return"] .character-sprite {rotate:-4deg;}
[data-relic="sword"].enemy-hit .combat-enemy img {translate:6% 0;rotate:4deg;}
[data-relic="pearl"][data-phase="strike"] .character-sprite {rotate:-4deg;scale:.98;}
[data-relic="pearl"].enemy-hit .combat-enemy img {filter:drop-shadow(0 0 5px #ccf6df);}
.combat-skip {
  position: absolute;
  left: 50%;
  bottom: 12%;
  transform: translateX(-50%);
  z-index: 5;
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
  [data-relic] .character-sprite,[data-relic] .combat-enemy img,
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

/* Weight leaves the ground on a full retreat. A feint pivots on the planted foot. */
[data-retreat="retreat"][data-phase="ready"] .combat-enemy img {
  translate: 9% -3%;
  rotate: 3deg;
}
[data-retreat="feint"][data-phase="ready"] .combat-enemy img {
  transform-origin: 55% 96%;
  rotate: 5deg;
}
@media (prefers-reduced-motion: no-preference) {
  [data-retreat][data-phase="ready"] .combat-enemy img { transition: translate .32s ease-out, rotate .28s ease-out; }
}
</style>
