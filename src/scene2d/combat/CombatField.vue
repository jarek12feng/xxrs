<script setup lang="ts">
import { usePeerArt } from "../../presentation/use-peer-art";
const outfit = usePeerArt();
import TerrainResponse, { type Terrain } from "./TerrainResponse.vue";
import { useCombatSheets } from "./use-combat-sheets";
import { guestMotion, useGuestSheets } from "./guest-poses";
import GuestCast from "./GuestCast.vue";
import RivalCast from "./RivalCast.vue";
import RivalFrames from "./RivalFrames.vue";
import HeroFrames from "./HeroFrames.vue";
import ManualFlight from "./ManualFlight.vue";
import {
  isLineageEffect,
  isManualRelease,
  atEscapeThreshold,
  combatArts,
  isChainArt,
  rareRelics,
  resonance,
  type ArtContext,
  type CombatArt,
} from "../../combat";
import TechniqueTrace from "./TechniqueTrace.vue";
import { heroCast, heroForm } from "./hero-forms";
import { rivalClearance, rivalStance } from "./rival-poses";
import SpokenDialogue from "../../presentation/dialogue/SpokenDialogue.vue";
import DialoguePanel from "../../presentation/dialogue/DialoguePanel.vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { battleSpeech, type BattleSpeech, type SpeechBattle } from "../../combat-dialogue";
import { closingDistance, combatFootwork, stepsIntoDuel } from "./combat-footwork";
import { opponentFlip } from "./facing";
import CombatAccent from "./CombatAccent.vue";
import CombatFinish from "./CombatFinish.vue";
import ImpactPulse from "./ImpactPulse.vue";
import FinishingBlow from "./FinishingBlow.vue";
import BossTell from "./BossTell.vue";
import ComboTrail from "./ComboTrail.vue";
import { comboFor, lastStand } from "./combo";
import { refinedTool } from "../../sect-return/reward";
import ImprintCast from "./ImprintCast.vue";
import ExchangeInscription from "./ExchangeInscription.vue";
import TechniqueImpact from "./TechniqueImpact.vue";
import StyleAura from "./StyleAura.vue";
import { useStyleSound } from "./style-sound";
import RealmCastField from "./RealmCastField.vue";
import PursuitBlades from "./PursuitBlades.vue";
import EquipmentCast from "./EquipmentCast.vue";
import AscendantCast from "./AscendantCast.vue";
import ArtifactCast from "./ArtifactCast.vue";
import { artifactEffects, artImplement, handTools } from "./artifact-effects";
import { battleImplement, battleImplementImage } from "./battle-implement";
import CultivationEcho from "./CultivationEcho.vue";
import { castTraining, type BattleLoadout } from "./cultivation-echo";
import { getEquipment } from "../../equipment/catalog";
import { inspectEquipment } from "../../equipment/operations";
import CharacterSprite from "../../presentation/CharacterSprite.vue";
import { characterArt, maleHeroOutfit, type CharacterId } from "../../presentation/art";
import { realmCastArt, type CombatSnapshot } from "./sequence";
import { useCombatPresentation } from "./use-combat-presentation";
import { blockRepeatedCommand } from "./command-focus";
const props = defineProps<{
  terrain?: Terrain;
  snapshot: CombatSnapshot | null;
  /** A practice echo may borrow a stance while retaining its own school and name. */
  poseActor?: keyof typeof import("./rival-poses").rivalPoses;
  /** A story encounter can supply its own words, including silence. */
  sceneSpeech?: BattleSpeech | null;
  art?: CombatArt;
  pursuit?: ArtContext["swordPursuit"];
  realm?: number;
  equipment?: BattleLoadout;
  arrayTarget?: boolean;
  /** Leave room for a full-height ward when closing to melee range. */
  warded?: boolean;
  quickBasics?: boolean;
  practiceSound?: boolean;
  /** Recovery reported separately by the committed turn, including after taking damage. */
  healing?: number;
  hero: CharacterId;
  heroName: string;
  restingPose?: "idle" | "meditate";
  aftermath?: 'success' | 'warning' | 'neutral';
}>();
const emit = defineEmits<{ skip: []; impact: []; playing: [active: boolean]; winding: [active: boolean] }>();
const failed = ref(false);
const speech = ref<BattleSpeech | null>(null);
let spokenSnapshot: SpeechBattle | null = null;
watch(() => props.snapshot, now => {
  if (now && spokenSnapshot && now.id === spokenSnapshot.id && now.turn === spokenSnapshot.turn && now.player === spokenSnapshot.player && now.enemy === spokenSnapshot.enemy) return;
  speech.value = props.sceneSpeech === undefined ? battleSpeech(now, spokenSnapshot, props.art) : props.sceneSpeech;
  spokenSnapshot = now ? {...now} : null;
}, {immediate:true,deep:true});
const {beat,pose,stop}=useCombatPresentation(() => props.snapshot && ({
  ...props.snapshot, activeRelic: props.equipment?.treasures.ascendant?.active ?? undefined,
  playedArt: props.art,
  artMove: props.art && combatArts[props.art].move,
  playerCast: heroCast(props.snapshot.effect, props.art, props.equipment),
}), () => !!realmCastArt(props.realm, props.art), () => !!props.quickBasics && !props.art);
// A new selection must not replace the committed label, footwork, sound or impact mid-swing.
const art = computed(() => beat.value ? beat.value.snapshot.playedArt : props.art);
const artifact = computed(() => art.value ? artifactEffects[art.value] : undefined);
const realmArt = computed(() => realmCastArt(props.realm, art.value));
const chain = computed(() => art.value && isChainArt(art.value) ? combatArts[art.value].name : undefined);
const medium = computed(() => art.value ? combatArts[art.value].medium : "basic");
watch(() => beat.value?.phase === "approach" || beat.value?.phase === "strike",
  active => emit("winding", active));
watch(() => beat.value?.phase, phase => { if (phase === "impact") emit("impact"); });
watch(() => !!beat.value, active => emit('playing', active));
onBeforeUnmount(() => {
  emit("winding", false);
  emit("playing", false);
});
const move = computed(() => {
  if (art.value) return combatArts[art.value].move;
  const effect = beat.value?.snapshot.effect;
  if (effect === "strike" || effect === "guard" || effect === "discern") return effect;
});
const ascendantCast = computed(() => beat.value?.relic);
const slipping = computed(() => {
  const b = beat.value;
  return b?.relic === "sky" && (b.snapshot.answered ?? b.incomingTell === "strike") &&
    atEscapeThreshold(b.previousPlayer, b.snapshot.playerMax ?? 0);
});
const refined = computed(() => refinedTool(beat.value?.snapshot.technique));
const handTool = computed(() => {
  if (!beat.value || artifact.value) return;
  if (art.value === "swordRush") {
    return battleImplement(props.equipment, "strike") === "sword" ? "sword" : undefined;
  }
  return art.value ? handTools[art.value] :
    battleImplement(props.equipment, move.value, beat.value.incomingTell === "discern");
});
const toolImage = computed(() => handTool.value && battleImplementImage(handTool.value, props.equipment));
const guest = computed(() => beat.value ? guestMotion(beat.value) : undefined);
const guestSheets = useGuestSheets(() => beat.value ? beat.value.incomingRival : props.snapshot?.rival, () => beat.value);
const ranged = computed(()=>!!beat.value?.incomingRival && (!beat.value.incomingRival.melee || (props.realm??0)>=2));
const footwork = computed(() => beat.value && !ranged.value ? combatFootwork(move.value, art.value, handTool.value === "tideBlade") : undefined);
const advances = computed(() => footwork.value === "thrust");
const rival = computed(() => !!footwork.value && !props.arrayTarget && !failed.value &&
  stepsIntoDuel(beat.value?.snapshot.enemyImage));
const playerMark = ref<HTMLElement>();
const enemyMark = ref<HTMLElement>();
const closing = ref(0);
watch(beat, current => {
  if (current?.phase !== "approach" || !rival.value || !playerMark.value || !enemyMark.value) return;
  const reach = props.warded ? 1 : rivalClearance(props.poseActor ?? current.snapshot.enemyName, current.incomingTell);
  const blade = !!maleHeroOutfit(props.hero) && heroForm(current.snapshot.effect, art.value, props.equipment) === "blade";
  closing.value = closingDistance(playerMark.value, enemyMark.value, blade ? Math.max(.74, reach ?? 0) : reach);
});
const combo = computed(() => beat.value ? comboFor(beat.value, art.value, props.pursuit) : undefined);
const reversal = computed(() => !!beat.value && lastStand(beat.value));
const basicTrail = computed(() => !combo.value && !art.value && advances.value &&
  (!handTool.value || handTool.value === "sword"));
const contact = computed(() => {
  const exchange = beat.value;
  if ((art.value && !chain.value) || exchange?.phase !== "impact") return;
  if (move.value === "guard") {
    if (exchange.playerLost || exchange.snapshot.enemy > 0) return "guard";
  } else if (exchange.enemyLost) return move.value;
});
// Keep the same nodes through recovery so a change of pose never restarts the burst.
const landing = computed(() => {
  const b = beat.value;
  return b && (b.phase === "impact" || b.phase === "return") ? b : null;
});
// Show the two actual flows independently. A gain after healing is not a hit of zero plus the whole heal.
const restored = computed(() => beat.value && beat.value.snapshot.player > 0 &&
  (art.value || move.value === "guard")
  ? Math.max(0, props.healing ?? 0) : 0);
const springRecovery = computed(() => (!art.value || art.value === "springBloom") && restored.value > 0);
const training = computed(() => castTraining(props.equipment, art.value, springRecovery.value));
const bond = computed(() => art.value && beat.value && resonance({
  rare: props.equipment?.treasures.rare?.bonded ?? undefined,
  previous: beat.value.previousEffect,
  swordPursuit: props.pursuit,
}, combatArts[art.value].move));
const burst = computed(() => !!beat.value && (beat.value.snapshot.burst || art.value === "backlash"));
const broken = computed(() => {
  const b = landing.value;
  return !!b?.enemyLost && b.snapshot.player > 0 &&
    (b.snapshot.answered ?? (!!b.incomingTell && b.incomingTell === move.value));
});
const artSource = computed(() => {
  if (!art.value) return;
  const stance = { strike: "攻", guard: "守", discern: "辨" }[combatArts[art.value].move];
  const tool = artImplement(art.value) ?? handTool.value;
  const item = tool && props.equipment && inspectEquipment(props.equipment, tool);
  const grade = item?.active && item.rank === 2 ? "二阶" : "";
  const mastery = training.value;
  const label = mastery?.main === "blade" && tool ? "剑经" + mastery.label : mastery?.label;
  return [stance, isManualRelease(beat.value?.snapshot.playerCast?.effect) && beat.value?.snapshot.playerCast?.technique, tool && grade + getEquipment(tool).name, label, bond.value && rareRelics[bond.value].name].filter(Boolean).join(" · ");
});
const echo = computed(() => beat.value && (art.value || (landing.value && springRecovery.value)) &&
  (training.value || (props.realm ?? 0) > 0));
const aura = computed(() => {
  if (landing.value && springRecovery.value) return "spring";
  if (beat.value && !landing.value && art.value === "qiWave") return "breath";
});
const stopCommandSound = useStyleSound(beat, () => art.value, () => props.pursuit, springRecovery, () => !!props.practiceSound, restored);
const suffered = computed(() => beat.value && restored.value
  ? Math.max(0, beat.value.previousPlayer + restored.value - beat.value.snapshot.player)
  : beat.value?.playerLost ?? 0);
const heroImpact = computed(() => {
  const b = landing.value;
  if (!b) return;
  if ((move.value === "guard" || refined.value === "spiritPearl") && b.snapshot.player > 0 && (suffered.value || b.snapshot.enemy > 0)) return "ward";
  if (suffered.value) return "hurt";
});
const foeImpact = computed(() => {
  const b = landing.value;
  if (!b?.enemyLost) return;
  if (b.snapshot.enemy === 0 && b.snapshot.player > 0) return "finish";
  return move.value === "discern" ? "read" : "hit";
});
const battlePose = computed(() => {
  if (!beat.value && props.aftermath === 'warning' && props.snapshot?.player === 0) return 'hurt';
  if (!beat.value) return pose.value;
  const { phase, snapshot } = beat.value;
  if (snapshot.player === 0 && (phase === "impact" || phase === "return")) return "hurt";
  if (refined.value && phase !== "return" && (!art.value || artifact.value))
    return phase === "impact" && refined.value === "tideSeal" ? "attack" : "guard";
  if (phase === "impact" && art.value === "qiWave" && broken.value) return "guard";
  if (art.value && handTool.value && phase !== "return") return phase === "impact" && art.value === "windSnare" ? "attack" : "guard";
  if ((ascendantCast.value === "sky" || art.value === "tideCut") && phase !== "return") return phase === "approach" ? "guard" : "attack";
  if (suffered.value && phase === "impact" && move.value !== "guard" && art.value !== "pearlReflect") return "hurt";
  if (artifact.value) return artifact.value.poses[phase];
  if (phase === "approach" && footwork.value) return "guard";
  if (phase === "impact" && advances.value) return "attack";
  if (phase === "strike" && move.value) return move.value === "strike" && advances.value ? "attack" : "guard";
  if (phase === "impact" && (move.value === "guard" || move.value === "discern")) return "guard";
  return pose.value;
});
const corpseFrames = ["rise","claw","recoil"].map(p=>"/art/creature-duel/talisman-"+p+".png");
const emptyFrames:string[]=[];
const hasCorpse=computed(()=>props.snapshot?.rival?.style.school==="corpse");
const readyCorpse=useCombatSheets(()=>hasCorpse.value?corpseFrames:emptyFrames,(_,w,h)=>w===768&&h===512);
const useCorpse=ref(false);
watch(beat,b=>{if(!b)useCorpse.value=false;else if(b.phase==="approach")useCorpse.value=readyCorpse.value.size===3;});
const enemyImage = computed(() => {
  const b=beat.value;
  if(useCorpse.value&&b?.incomingRival?.style.school==="corpse"&&b.phase!=="return"){
    const cut=b.incomingRival.skill.interruptible&&(b.snapshot.artMove??b.snapshot.effect)===b.incomingTell;
    if(b.phase==="impact"&&(cut||!b.snapshot.enemy))return corpseFrames[2];
    return corpseFrames[b.phase==="approach"||["rest","shelter"].includes(b.incomingRival.tactic)?0:1];
  }
  const image = props.snapshot?.enemyImage;
  if (image && props.snapshot && !props.arrayTarget && !props.poseActor) {
    const name = props.snapshot.enemyName.split("·", 1)[0]!.trim();
    const ready = outfit(name, "ready");
    if (ready) return ready;
  }
  if (image !== "/art/characters/raider.webp" && image !== "/art/characters/golem.webp") return image;
  const id = image.includes("raider") ? "raider" : "golem";
  if (foeImpact.value === "finish" || (beat.value?.phase === "impact" && beat.value.enemyLost)) return characterArt(id, "hurt");
  if (beat.value?.phase === "strike" && (suffered.value || (rival.value && beat.value.incomingTell === "guard"))) return characterArt(id, "attack");
  return image;
});
watch(enemyImage, () => (failed.value = false));
const imageAvailable = computed(() => !!enemyImage.value && !failed.value);
const enemyRecoil = computed(() => {
  const exchange = beat.value;
  if (!exchange?.enemyLost || !imageAvailable.value) return;
  if (art.value === "tideCut" && (exchange.phase === "impact" || exchange.phase === "return")) return "tide";
  if (exchange.phase === "impact") return art.value ? "art" : move.value;
});
const pressure = computed(() => {
  const b = beat.value;
  if (ranged.value || !b || b.incomingTell !== "guard" || !imageAvailable.value || !suffered.value) return;
  const src = b.snapshot.enemyImage ?? "";
  if (/golem|corridor-guardian|platform-guardian/.test(src)) return "stone";
  if (/bestiary\/(wind|echo)|redback-badger|herb-marten|spring-python|frost-antler-deer|darkscale-salamander/.test(src)) return "beast";
  return "rival";
});
function skip() { stopCommandSound?.(); stop(); emit("skip"); }
defineExpose({ stop });
</script>
<template>
  <div
    v-if="snapshot"
    class="combat-field"
    :style="beat ? { '--impact-time': beat.impactMs + 'ms', '--beat-time': beat.phaseMs + 'ms', '--duel-scale': beat.scale, '--closing': rival ? closing + 'px' : undefined } : undefined"
    :data-creature="beat?.incomingRival && !['rest','shelter'].includes(beat.incomingRival.tactic) ? beat.incomingRival.style.school : undefined"
    :data-footwork="footwork"
    :data-rival="rival || undefined"
    :data-pressure="pressure"
    :data-medium="medium"
    :data-release="beat?.snapshot.playerCast?.effect"
    :data-lineage="isLineageEffect(beat?.snapshot.playerCast?.effect) || isLineageEffect(beat?.incomingCast?.effect) || undefined"
    :data-art="art"
    :data-move="beat ? move ?? beat.snapshot.effect : undefined"
    :data-advance="beat && advances ? '' : undefined"
    :data-tool="handTool"
    :data-human-target="refined && stepsIntoDuel(snapshot.enemyImage) || undefined"
    :data-refined="refined"
    :data-relic="artifact?.shape"
    :data-awakened="ascendantCast"
    :data-slip="slipping || undefined"
    :data-low-target="/darkscale-salamander|bestiary\/(root|wind|echo)/.test(snapshot.enemyImage ?? '') || undefined"
    :data-phase="beat?.phase || 'ready'"
    :data-aftermath="aftermath"
    :class="{ 'enemy-felled': aftermath === 'success' && snapshot.enemy === 0, 'enemy-hit': beat?.phase === 'impact' && beat.enemyLost, 'player-hit': beat?.phase === 'impact' && suffered, 'opponent-presses': !!pressure }"
  >
    <div ref="playerMark" class="combat-player" :data-gesture="beat?.snapshot.playerCast?.gesture">
      <CultivationEcho v-if="echo && beat" :key="beat.snapshot.turn" :realm="realm ?? 0" :training="training"
        :landing="!!landing" :recovery="springRecovery" />
      <CharacterSprite :character="hero" :pose="battlePose === 'idle' ? restingPose ?? 'idle' : battlePose" :facing="1" :label="heroName">
        <HeroFrames :actor="hero" :beat="beat" :art="art" :loadout="equipment" />
      </CharacterSprite>
      <TechniqueTrace v-if="beat?.snapshot.playerCast" side="player" :cast="beat.snapshot.playerCast" :phase="beat.phase" :key="beat.snapshot.turn" />
      <ImpactPulse v-if="heroImpact" :kind="heroImpact" />
      <StyleAura v-if="aura && beat" :kind="aura" :phase="beat.phase" />
      <i v-if="contact === 'guard'" class="exchange-contact" data-contact="guard" aria-hidden="true" />
      <span
        class="combat-name"
        >{{ heroName }}</span
      >
      <b v-if="landing && suffered" class="combat-loss">−{{ suffered }}</b>
      <b v-if="landing && restored" class="combat-healing">回气 +{{ restored }}</b>
    </div>
    <div ref="enemyMark" class="combat-enemy" :data-gesture="beat?.incomingCast?.gesture" :data-guest-pose="guest?.pose" :data-defeated="!beat && snapshot.enemy === 0 && snapshot.player > 0 ? '' : undefined" :data-recoil="enemyRecoil">
      <img
        v-if="imageAvailable"
        :src="enemyImage"
        :alt="snapshot.enemyName"
        :style="{transform: `scaleX(${opponentFlip(enemyImage)})`}"
        @error="failed = true"
      /><slot v-else name="enemy" :beat="beat" />
      <i v-if="guest && guestSheets[0]" aria-hidden="true" class="guest-frame"
        :style="{backgroundImage: 'url(' + guestSheets[0] + ')',backgroundPosition:guest.casterFrame}" />
      <RivalFrames v-else-if="imageAvailable && !arrayTarget" :portrait="enemyImage" :name="poseActor ?? snapshot.enemyName"
        :release="beat?.incomingCast?.effect" :stance="rivalStance(snapshot, beat)"
        :phase="beat?.phase" :duration="beat?.phaseMs" :turn="snapshot.turn" />
      <TechniqueTrace v-if="beat?.incomingCast" side="enemy" :cast="beat.incomingCast" :phase="beat.phase" :key="beat.snapshot.turn" />
      <CombatFinish v-if="foeImpact === 'finish' && beat" :key="beat.snapshot.turn" :beat="beat" :array-target="arrayTarget" :realm-lead="beat.snapshot.realmLead" />
      <slot v-if="!beat" name="enemy-cue" />
      <slot v-else name="enemy-cast" :beat="beat" />
      <ImpactPulse v-if="foeImpact" :kind="foeImpact" />
      <TerrainResponse
        v-if="terrain && beat?.phase === 'impact' && (beat.enemyLost || suffered)"
        :surface="terrain" :struck="beat.enemyLost > 0" />
      <TechniqueImpact v-if="foeImpact && imageAvailable && !realmArt && !pursuit &&
        (art === 'swordRush' || art === 'springBind' || art === 'qiWave')" :art="art" />
      <i v-if="contact && contact !== 'guard'" class="exchange-contact" :data-contact="contact" aria-hidden="true" />
      <span class="combat-name">{{ snapshot.enemyName }}</span
      ><b v-if="landing?.enemyLost" class="combat-loss"
        >−{{ landing.enemyLost }}</b
      >
    </div>
    <CombatAccent v-if="beat && (landing || beat.phase === 'strike') && (broken || advances || bond || reversal || burst)"
      :key="beat.snapshot.turn" :blade="advances && !ascendantCast && !warded" :broken="broken" :landed="!!landing"
      :clutch="reversal" :layered="!!art || !!ascendantCast" :move="move" :bond="bond ?? undefined" :burst="burst" />
    <BossTell v-if="!aftermath || beat" :snapshot="snapshot" :beat="beat" />
    <ComboTrail v-if="combo && beat" :key="beat.snapshot.turn" :kind="combo" :phase="beat.phase" />
    <ImprintCast v-if="beat?.snapshot.technique" :phase="beat.phase" :key="beat.snapshot.turn" :name="beat.snapshot.technique" />
    <ExchangeInscription v-if="beat && (combo || reversal || burst || chain || beat.snapshot.technique)" :key="beat.snapshot.turn" :link="combo"
      :reversal="reversal" :burst="burst" :technique="beat.snapshot.technique ?? chain" :landed="!!landing" />
    <i v-if="pressure && beat?.phase === 'strike'" class="incoming-stroke" aria-hidden="true">
      <i /><i /><i />
    </i>
    <div v-if="!beat && snapshot.enemy && snapshot.rival?.style.school === 'beast'" class="cast-space idle-companion">
      <GuestCast :intent="snapshot.rival" />
    </div>
    <RivalCast v-if="beat?.incomingRival" :guest="guest" :pet-sheet="guestSheets[1]" :key="beat.snapshot.turn" :intent="beat.incomingRival" :close="rival" :beat="beat" :basic="!art" />
    <ManualFlight v-if="beat && (isManualRelease(beat.snapshot.playerCast?.effect) || isManualRelease(beat.incomingCast?.effect))" :beat="beat" :healing="restored" />
    <slot name="field-effect" :phase="beat?.phase" :beat="beat" />
    <i v-if="beat?.phase === 'strike' && basicTrail && imageAvailable" class="exchange-trail" aria-hidden="true" />
    <PursuitBlades v-if="beat && art === 'swordRush'" :contact="pursuit" :phase="beat.phase" />
    <RealmCastField v-if="realmArt && beat && !(refined && art && artImplement(art) === refined)" :key="beat.snapshot.turn" :realm="realm ?? 0" :art="realmArt" :phase="beat.phase" :reflected="beat.incomingTell === 'discern'" :sheltered="beat.previousEffect === 'guard'" :array-target="arrayTarget" />
    <AscendantCast v-if="ascendantCast && beat" :slipping="slipping" :layered="!!refined || !!art" :key="ascendantCast + beat.snapshot.turn" :id="ascendantCast" :phase="beat.phase" />
    <FinishingBlow v-if="foeImpact === 'finish' && beat" :beat="beat" :move="move" :art="art" />
    <DialoguePanel as="aside" :key="speech.speaker" :content="speech.text" v-if="speech && !aftermath" class="battle-speech" aria-label="对手对白">
      <strong>{{speech.speaker}}<small v-if="speech.delivery"> · {{speech.delivery}}</small></strong>
      <SpokenDialogue :key="speech.speaker" :lines="[speech.text]" />
    </DialoguePanel>
    <ArtifactCast v-if="beat && artifact && !(refined && art && artImplement(art) === refined)" :effect="artifact" :phase="beat.phase" :reflected="beat.incomingTell === 'discern'" :sheltered="beat.previousEffect === 'guard'" :array-target="arrayTarget" />
    <EquipmentCast v-else-if="beat && handTool && handTool !== refined" :array-target="arrayTarget" :equipment="equipment" :tool="handTool" :image="toolImage" :phase="beat.phase" :ordinary="!art" :pursuit="art === 'swordRush'" :recovered="art === 'vialStream' && restored > 0" />
    <div v-if="beat && art && !chain" class="combat-art" :class="medium" aria-live="polite">
      <i v-if="!isManualRelease(beat.snapshot.playerCast?.effect) && !combo && !realmArt && !artifact && !handTool && art !== 'swordRush' &&
        (beat.phase === 'strike' || (beat.phase === 'impact' && (!imageAvailable || (art !== 'springBind' && art !== 'qiWave'))))" />
      <span><small>{{ artSource }}</small>{{ combatArts[art].name }}</span>
    </div>
    <div v-if="beat" class="combat-skip">
      <button data-combat-skip @keydown="blockRepeatedCommand" @click="skip">跳过招式演出</button>
    </div>
  </div>
</template>
<style scoped>
.combat-healing {
  position:absolute;
  left:2%;
  top:27%;
  z-index:2;
  color:#bbffda;
  text-shadow:0 1px 3px #042213,0 0 6px #12291c;
  white-space:nowrap;
  font-size:clamp(16px,1.5vw,24px);
  font-variant-numeric:tabular-nums;
}
.incoming-stroke {
  position:absolute;
  left:36%;
  right:37%;
  top:48%;
  height:12%;
  color:#f8cfa2;
  filter:drop-shadow(0 1px 4px #e58c41a8);
  pointer-events:none;
}
@supports(left:anchor(--caster center)) {
  .incoming-stroke {
    left:calc(anchor(--caster center) + 4%);
    right:calc(anchor(--foe center) + 4%);
    top:calc(anchor(--caster top) + anchor-size(--caster height) * .41);
    height:calc(anchor-size(--caster height) * .28);
  }
}
.incoming-stroke i {
  position:absolute;
  inset:0;
  background:linear-gradient(90deg,transparent,currentColor 14%,#fff6d8 24%,transparent 93%);
  clip-path:polygon(0 55%,22% 38%,80% 36%,100% 62%,79% 45%,24% 47%);
}
.incoming-stroke i:nth-child(2) { translate:3% 12%; opacity:.5; scale:.84 .64; }
.incoming-stroke i:nth-child(3) { translate:9% -14%; opacity:.35; scale:.68 .58; }
[data-pressure="stone"] .incoming-stroke { color:#b2f6ed; filter:drop-shadow(0 1px 5px #64c6ab); }
[data-pressure="stone"] .incoming-stroke i {
  clip-path:polygon(0 64%,21% 46%,28% 53%,49% 30%,61% 37%,100% 4%,61% 44%,50% 40%,29% 63%,21% 55%);
}
[data-pressure="beast"] .incoming-stroke i {
  clip-path:polygon(0 82%,15% 46%,34% 23%,60% 15%,100% 32%,61% 21%,34% 34%,16% 59%);
}
[data-pressure="beast"] .incoming-stroke i:nth-child(2) {translate:1% 22%; opacity:.86;}
[data-pressure="beast"] .incoming-stroke i:nth-child(3) {translate:3% 38%; opacity:.64;}
@media(prefers-reduced-motion:no-preference) {
  .combat-healing { animation:recover-rise var(--impact-time) ease-out both; }
  .incoming-stroke { animation:incoming-sweep var(--beat-time) ease-in both; }
  [data-pressure] .combat-enemy img { transform-origin:50% 94%; }
  [data-pressure="beast"][data-phase="approach"] .combat-enemy img {scale:1.04 .87;rotate:-3deg;}
  [data-pressure="stone"][data-phase="approach"] .combat-enemy img {translate:0 -4%;rotate:4deg;}
  [data-pressure="rival"][data-phase="approach"] .combat-enemy img {rotate:4deg;}
  [data-pressure="beast"][data-phase="strike"] .combat-enemy img {animation:pounce var(--beat-time) ease-in-out both;}
  [data-pressure="stone"][data-phase="strike"] .combat-enemy img {animation:stone-fall var(--beat-time) ease-in both;}
  [data-pressure="rival"][data-phase="strike"] .combat-enemy img {rotate:-6deg;translate:-6% 0;}
  @keyframes pounce {
    0% {translate:0 0;scale:1.04 .87}
    55% {translate:-15% -8%;rotate:-5deg}
    100% {translate:-22% 1%;rotate:-8deg}
  }
  @keyframes stone-fall {
    0%,30% {translate:0 -4%;rotate:4deg}
    88% {translate:-9% 1%;rotate:-7deg}
    100% {translate:-8% 0;rotate:-6deg}
  }
  @keyframes incoming-sweep {
    from {clip-path:inset(0 0 0 100%);opacity:0}
    65% {clip-path:inset(0 0 0 12%);opacity:1}
    to {clip-path:inset(0 36% 0 0);opacity:.65}
  }
  @keyframes recover-rise {
    from {opacity:0;translate:0 .8em}
    28%,80% {opacity:1}
    to {opacity:0;translate:0 -.25em}
  }
}
</style>
<style scoped>
.combat-field {
  position: absolute;
  inset: 0;
  pointer-events: none;
  anchor-scope: --caster, --foe;
  isolation:isolate;
  --combat-reach: 80px;
  --pose-time: min(150ms, var(--beat-time, 150ms));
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
  transition: transform min(180ms, var(--beat-time, 180ms)) ease-out;
}
.combat-field > .realm-cast { z-index:-1; }
/* Let the hit, shield and damage numbers occupy the figure during a cast. */
.combat-field:not([data-phase="ready"]) .combat-name { visibility: hidden; }
.combat-field[data-art] > .tool-cast { z-index:2; }
/* Aim below the usual chest height for low, broad opponents. */
[data-low-target] { --cast-drop: 32%; --wave-angle: 14deg; --ray-angle:27deg; --cord-angle:19deg; }
[data-low-target] :deep([data-break]) { translate:0 var(--cast-drop); }
[data-low-target] .combat-enemy :deep([data-impact]),
[data-low-target] .combat-enemy .exchange-contact { top:78%; }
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
.combat-field:has(.combat-enemy > img[src$="/bronze.webp"]) {
  bottom: 4%;
}
.combat-enemy:has(> img[src*="/bestiary/"]) .combat-name {
  bottom: 3%;
}
.combat-enemy:has(> img[src$="/wind.webp"]) .combat-name {
  left: 65%;
  bottom: 20%;
}
.combat-enemy img:is([src$="/wind.webp"],[src$="/root.webp"],[src$="/echo.webp"]) {
  width: 121%;
  max-width: none;
}
.combat-enemy img {
  height: 100%;
  width: 100%;
  min-height: 0;
  object-fit: contain;
  object-position: bottom;
  transform-origin: 50% 96%;
  transition: rotate var(--pose-time) ease-out, translate var(--pose-time) ease-out, scale var(--pose-time) ease-out;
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
  z-index:1;
}
.combat-field:not([data-footwork])[data-move="guard"][data-phase="strike"] .character-sprite {
  scale:1 .97;
  rotate:4deg;
}
.combat-field:not([data-footwork])[data-move="discern"][data-phase="strike"] .character-sprite {
  rotate:2deg;
}
.character-sprite { transform-origin:50% 95%; transition:scale var(--pose-time) ease-out, rotate var(--pose-time) ease-out; }
.opponent-presses:not([data-rival])[data-phase="strike"] .combat-enemy {
  transform: translateX(calc(var(--combat-reach) * -.44));
}
[data-phase="impact"].enemy-hit .combat-enemy {
  filter: brightness(1.14) drop-shadow(0 14px 10px #0009);
}
@media (prefers-reduced-motion:no-preference) {
  /* Kick the figure only. The anchored text and the impact centre stay still. */
  [data-slip][data-phase="strike"] .combat-player .character-sprite {
    animation: vanish var(--beat-time) ease-in both;
  }
  [data-slip][data-phase="impact"] .combat-player .character-sprite {
    animation: reappear var(--beat-time) ease-out both;
  }
  @keyframes vanish {
    to { opacity:.16; translate:14% -4%; filter:drop-shadow(-32px 0 3px #b297ff); }
  }
  @keyframes reappear {
    from { opacity:.16; translate:-23% 3%; filter:drop-shadow(26px 0 4px #c5a7ff); }
  }
  .player-hit .character-sprite {
    --kick: -7%;
    --tilt: -6deg;
    animation: stagger var(--beat-time) ease-out both;
  }
  .player-hit[data-move="guard"] .character-sprite { --kick:-3%; --tilt:-2deg; }
  .combat-enemy[data-recoil]:not([data-recoil="tide"]) > img {
    --kick: 10%;
    --tilt: 9deg;
    animation: stagger var(--beat-time) ease-out both;
  }
  .combat-enemy:is([data-recoil="guard"],[data-recoil="discern"]) > img {
    --kick: 4%;
    --tilt: 4deg;
  }

  @keyframes stagger {
    0% { translate:0 0; rotate:0deg; }
    18%,31% { translate:var(--kick) 0; rotate:var(--tilt); }
    100% { translate:calc(var(--kick) * .38) 0; rotate:calc(var(--tilt) * .4); }
  }

}
.combat-enemy > img[src*="/creature-duel/"] {width:auto;max-width:none;height:100%;aspect-ratio:1.5;}
@media(prefers-reduced-motion:no-preference){
  [data-creature="wild"][data-phase="approach"] .combat-enemy {translate:3% 2%;rotate:3deg;}
  [data-creature="wild"][data-phase="strike"] .combat-enemy {animation:wild-lunge var(--beat-time) ease-out both}
  [data-creature="construct"][data-phase="strike"] .combat-enemy {animation:core-drive var(--beat-time) steps(4) both}
  [data-creature="corpse"][data-phase="strike"] .combat-enemy {animation:stiff-step var(--beat-time) ease-in both}
  [data-creature]:is([data-creature="wild"],[data-creature="construct"],[data-creature="corpse"])[data-phase="impact"] .combat-enemy {animation:creature-return var(--beat-time) ease-out both}
  @keyframes wild-lunge {0%{translate:3% 2%}48%{translate:-17% -9%;rotate:-4deg}100%{translate:-25% 0}}
  @keyframes core-drive {from{translate:0 -5%}to{translate:-8% 1%}}
  @keyframes stiff-step {from{translate:0 -4%}to{translate:-17% 0}}
  [data-creature="wild"] {--advance:-25%}
  [data-creature="corpse"] {--advance:-17%}
  @keyframes creature-return {from{translate:var(--advance,-8%) 0}to{translate:0 0}}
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
  text-shadow: 0 1px 3px #1b0e04, 0 0 6px #241607;
  font-size: clamp(20px, 2.1vw, 34px);
  font-variant-numeric: tabular-nums;
  z-index:1;
  white-space:nowrap;
}
.combat-field:has(.rival-cast:not([data-melee])) .combat-player .combat-loss { left:auto;right:85%;top:0; }
.combat-player .combat-loss { color: #ffb39c; right: auto; left: 8%; }
.combat-player:has([data-impact="ward"]) .combat-loss { color: #c5efff; }
.combat-enemy:has([data-impact="finish"]) .combat-loss { color: #ffed9e; font-size: clamp(24px, 2.6vw, 40px); }
@media (prefers-reduced-motion: no-preference) {
  .combat-loss { animation: loss-rise var(--impact-time) ease-out both; }
  @keyframes loss-rise {
    from { transform: translateY(.4em) scale(.82); }
    20% { transform: translateY(0) scale(1.12); }
    44% { transform: translateY(-.07em); }
    77% { opacity: 1; }
    to { transform: translateY(-.48em); opacity: 0; }
  }
}
.combat-enemy[data-recoil="tide"] .combat-loss { left:92%; right:auto; top:4%; }
.exchange-contact {
  position:absolute;
  top:45%;
  left:50%;
  width:clamp(34px, 5.5vw, 100px);
  height:16%;
  pointer-events:none;
  animation:exchange-contact min(260ms, var(--beat-time, 260ms)) ease-out both;
}
.exchange-contact[data-contact="strike"] {
  left:44%;
  transform:translate(-55%,-50%) rotate(-23deg);
  background:linear-gradient(90deg, transparent, #e3b981 30%, #fff2c6 66%, transparent);
  clip-path:polygon(0 68%, 52% 25%, 100% 43%, 56% 53%);
}
.exchange-contact[data-contact="guard"] {
  width:clamp(24px, 4vw, 70px);
  height:32%;
  left:64%;
  top:37%;
  border-radius:50%;
  border-right:2px solid #ead5a0;
  background:radial-gradient(ellipse at right, #cfad6655, transparent 73%);
  transform:rotate(14deg);
}
.exchange-contact[data-contact="discern"] {
  transform:translate(-50%,-40%);
  background:radial-gradient(ellipse, #effff2 0 4%, #92cdb7bb 10%, #92cdb700 57%);
  height:6%;
}
@keyframes exchange-contact {
  from { opacity:.9; scale:.72; }
  46% { opacity:.87; }
  to { opacity:0; scale:1.16; }
}
.exchange-trail {
  position:absolute;
  top:52%;
  left:41%;
  width:23%;
  height:7%;
  rotate:-7deg;
  background:linear-gradient(90deg, #d4a57400 4%, #d4a57477 52%, #ffebc8 93%, #fff2d200);
  clip-path:polygon(0 77%, 45% 46%, 77% 36%, 100% 51%, 77% 53%, 46% 58%);
  animation:exchange-trail var(--beat-time, 240ms) ease-out both;
}
@keyframes exchange-trail {
  0% { translate:-18% 7%; opacity:0; }
  32% { opacity:.9; }
  100% { translate:14% -5%; opacity:.3; }
}
@supports (left:anchor(--caster center)) {
  .exchange-trail {
    left:calc(anchor(--caster center, 38%) + 3%);
    right:calc(anchor(--foe center, 36%) + 3%);
    top:calc(anchor(--foe top, 25%) + anchor-size(--foe height, 48%) * .55);
    width:auto;
  }
}
.battle-speech {pointer-events:auto;position:absolute;right:18%;top:5%;width:min(340px,38%);box-sizing:border-box;padding:12px 16px;background:#f2ead8f5;color:#263c36;border:1px solid #b5a781;border-radius:8px;box-shadow:0 5px 18px #0004;z-index:4;}
.combat-field:not([data-phase="ready"]) .battle-speech {visibility:hidden;}
.battle-speech::after {content:"";position:absolute;right:28%;bottom:-9px;width:16px;height:16px;background:#f2ead8;transform:rotate(45deg);border-right:1px solid #b5a781;border-bottom:1px solid #b5a781;}
.battle-speech strong {font-size:13px;color:#586249;}
.battle-speech p {font-size:15px;line-height:1.6;margin:5px 0 0;}
@media(max-width:900px) {.battle-speech {right:5%;top:4%;width:55%;padding:8px 10px;}.battle-speech p {font-size:12px;}}
[data-release="bloom"] .combat-art { bottom:22%; z-index:6; }
[data-lineage] .combat-art { bottom:26%; z-index:6; }
[data-lineage] :deep(.rival-cast b) {
  z-index: 2;
  padding: 2px 12px;
  background: linear-gradient(90deg, transparent, #10241ff5 10% 90%, transparent);
}
[data-release="needles"] .combat-art, [data-release="rebound"] .combat-art { bottom:30%; z-index:6; }
.combat-art { position:absolute; inset:30% 27% 38%; display:grid; grid-template-rows:1fr auto; place-items:center; }
/* Read the setup first. Leave the centre line clear for the two implements. */
[data-awakened][data-phase="impact"] > [data-link],
[data-awakened][data-phase="return"] > [data-link] { visibility:hidden; }
[data-awakened] .combat-art { bottom:21%; }
[data-awakened] .combat-art small { display:none; }
[data-awakened] .combat-art span { padding:1px 24px; font-size:clamp(14px,1.27vw,20px); }
.combat-art i { width:100%; height:4px; background:#e5f3c6; box-shadow:0 0 18px 8px #b1dbb970; transform:rotate(-16deg); }
.combat-art span {
  grid-row:2; align-self:end; text-align:center; white-space:nowrap;
  color:#fff0bd; background:linear-gradient(90deg,transparent,#0c241efa 19% 81%,transparent);
  padding:5px 32px; font-size:clamp(16px,1.45vw,23px); font-weight:600; letter-spacing:.09em;
}
.combat-art small { display:block; font-size:13px; color:#ffd497; }
[data-move="guard"] .combat-art small { color:#b0efff; }
[data-move="discern"] .combat-art small { color:#98ffe3; }
.combat-art.spell i { height:40px; border-radius:50%; background:radial-gradient(ellipse,#e4f5ee,#81d6dc66,transparent); transform:none; }
.combat-art.binding i {
  height:min(10dvh,90px); border:0; background:transparent; box-shadow:0 4px 2px -2px #dfffb4,0 10px 12px -7px #9de988;
  border-radius:50%; transform:rotate(6deg);
}
.combat-art.binding i::before,.combat-art.binding i::after {
  content:""; position:absolute; width:6%; aspect-ratio:2.6; bottom:-4%; right:12%; border-radius:100% 0;
  background:linear-gradient(140deg,#578e44 25%,#e9ffb5 53%,#80be68 55%); box-shadow:0 0 8px #c0ff88;
}
.combat-art.binding i::after { right:39%; bottom:0; rotate:38deg; scale:.68; }
@media(prefers-reduced-motion:no-preference) {
  [data-phase="strike"] .combat-art.binding i { animation:cast-vine var(--beat-time) ease-out both; }
  @keyframes cast-vine {
    from { translate:-21% -52%; scale:.25 .35; opacity:.2; }
    to { translate:19% 11%; scale:.91 1; opacity:1; }
  }
}
.combat-art.wind i {height:70px;border:3px solid #cdebe2;border-left-color:transparent;border-right-color:transparent;border-radius:50%;background:transparent;transform:rotate(-18deg);}
.combat-art.ward i { width:65px;height:95px;border:5px double #e3c582;background:#d8cb8622;border-radius:50%;transform:none;justify-self:start; }
/* Apply weight to the figures while names and damage stay level. */
[data-relic] .character-sprite,[data-relic] .combat-enemy img {
  transform-origin:50% 96%;transition:rotate var(--pose-time),translate var(--pose-time),scale var(--pose-time);
}
[data-relic] .combat-enemy {transform:none;}
[data-relic="seal"][data-phase="strike"] .character-sprite {translate:0 -3%;rotate:-3deg;}
[data-relic="seal"][data-phase="impact"] .character-sprite {rotate:5deg;}
[data-relic].player-hit .character-sprite {translate:-2% 0;}
[data-relic="seal"].enemy-hit .combat-enemy img {scale:1.03 .93;rotate:2deg;}
[data-relic="sword"][data-phase="strike"] .character-sprite {rotate:6deg;}
[data-relic="sword"][data-phase="return"] .character-sprite {rotate:-4deg;}
[data-recoil="tide"] img {translate:15% 2%;rotate:15deg;scale:.98 .94;}
[data-phase="return"] [data-recoil="tide"] img {translate:7% 1%;rotate:7deg;scale:1 .98;}
[data-relic="pearl"][data-phase="strike"] .character-sprite {rotate:-4deg;scale:.98;}
[data-relic="pearl"].enemy-hit .combat-enemy img {filter:drop-shadow(0 0 5px #ccf6df);}
@media (prefers-reduced-motion:no-preference) {
  [data-refined="tideSeal"][data-phase="strike"] .character-sprite { translate:0 -4%; rotate:-4deg; }
  [data-refined="tideSeal"].enemy-hit .character-sprite { rotate:6deg; translate:3% 1%; }
  [data-refined="tideSeal"].enemy-hit .combat-enemy img {
    transform-origin:50% 95%; animation: yield-under-seal var(--beat-time) ease-out both;
  }
  [data-refined="spiritPearl"][data-phase="strike"] .character-sprite { rotate:-5deg; }
  [data-refined="spiritPearl"].enemy-hit .character-sprite { rotate:3deg; }
  [data-refined="spiritPearl"].enemy-hit .combat-enemy img { translate:7% -2%; rotate:5deg; }
  @keyframes yield-under-seal {
    0%, 26% { scale:1.05 .84; translate:0 5%; }
    45% { scale:1.02 .94; translate:0 1%; }
    to { scale:1; translate:0; }
  }
}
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
  .character-sprite,
  .combat-enemy img,
  .combat-player,
  .combat-enemy {
    transition: none;
  }
  .exchange-contact,.exchange-trail { animation:none; }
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
  .combat-player .combat-name { left: 4%; }
  .combat-enemy .combat-name { left: 94%; width: max-content; max-width: 90%; white-space: normal; }
  .combat-enemy[data-recoil="tide"] .combat-loss { left:auto; right:0; top:-10%; }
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

<style scoped src="./combat-footwork.css"></style>
<style scoped src="./cast-space.css"></style>
<style scoped>
.idle-companion { z-index: 3; }
.combat-enemy > img[src*="/guest-duel/"], .guest-frame {
  height: 105%;
  aspect-ratio: 576/544;
  width: auto;
  max-width: none;
  flex: none;
}
.guest-frame {
  position: absolute;
  bottom: 0;
  left: 50%;
  translate: -50% 0;
  background-size: 300% 200%;
  background-repeat: no-repeat;
}
.combat-enemy:has(> .guest-frame) > img { opacity: 0 }
.combat-enemy[data-guest-pose] .combat-loss { right:-5%; top:1%; }
@media (prefers-reduced-motion: no-preference) {
  [data-guest-pose="stagger"] .guest-frame {
    --kick: 5%;
    --tilt: 3deg;
    transform-origin: center bottom;
    animation: stagger var(--beat-time) ease-out both;
  }
}
</style>
