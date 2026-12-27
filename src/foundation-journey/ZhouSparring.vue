<script setup lang="ts">
import {rivalCast} from "../combat/rivals";
import { usePracticeScore } from "../presentation/practice-score";
import { computed, ref, shallowRef } from "vue";
import type { CombatArt, Move } from "../combat";
import { moves } from "../expedition/content";
import { heroArt } from "../presentation/art";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import CombatBar, { type CombatOption } from "../scene2d/combat/CombatBar.vue";
import CombatField from "../scene2d/combat/CombatField.vue";
import type { State } from "../world";
import { foundationBattleCue, foundationBattleHint } from "./battle-cues";
import { foundationArts } from "./combat-arts";
import { challenges } from "./content";
import { expectedMove } from "./tactics";
import { pursuitReading, retreatWindow, swordPursuit } from "./sword-pursuit";
import { practiceExchange, practiceView, startZhouPractice } from "./zhou-sparring";

const props = defineProps<{ game: State; busy: boolean; round?: number }>();
const emit = defineEmits<{ close: [] }>();
const practice = shallowRef(startZhouPractice(props.game, props.round));
const view = computed(() => practiceView(props.game, practice.value));
const duel = computed(() => practice.value.duel);
const outcome = ref<"win"|"loss"|"ongoing">("ongoing");
usePracticeScore(() => outcome.value === "ongoing" ? { battle: duel.value, danger:false, practice:true } : undefined);
const result = ref("");
const art = ref<CombatArt>();
const recovered = ref(0);
const contact = ref<ReturnType<typeof swordPursuit>>();
const arts = computed(() => foundationArts(view.value));
const snapshot = computed(() => ({
  rival:rivalCast(duel.value,challenges.rank2.foe,duel.value.maxEnemy!),
  id: "rank2", turn: duel.value.turn, player: duel.value.hp, enemy: duel.value.enemy,
  enemyMax: duel.value.maxEnemy, enemyName: challenges.rank2.foe, enemyImage: challenges.rank2.image,
  effect: duel.value.effect, tell: expectedMove(view.value),
}));
const choices = computed<CombatOption[]>(() => [
  ...Object.entries(moves).map(([id,label]) => ({id,label})),
  ...arts.value.map(a => ({id:a.id, label:a.name, category:"art" as const, disabled:!!a.error, detail:a.error || a.hint})),
]);
function play(id: string) {
  if (props.busy || outcome.value !== "ongoing") return;
  const technique = arts.value.find(a => a.id === id);
  if (!technique && !Object.hasOwn(moves,id)) return;
  const move = technique?.move ?? id as Move;
  const turn = practiceExchange(view.value, move, technique?.id);
  if (!turn) return;
  const reading = pursuitReading(view.value, move, technique?.id, turn.outcome === "win");
  const { damage, incoming, healing, herbs, resultText } = turn.exchange;
  const response = resultText ? resultText + "。" : "";
  result.value = `第${turn.battle.turn}合 · ${response}${reading} 伤敌 ${damage}，承伤 ${incoming}` +
    (healing ? `，回气 ${healing}` : "") + (herbs ? `，演练耗草 ${herbs}` : "") + "。";
  contact.value = technique?.id === "swordRush" ? swordPursuit(view.value) : undefined;
  art.value = technique?.id;
  recovered.value = healing;
  outcome.value = turn.outcome;
  practice.value = turn.practice;
}
</script>
<template>
  <NarrativeStage stage-key="zhou-sparring" :title="round ? `拆第 ${round} 合 · 按当前行装重新起势` : '试剑石台 · 周雁回复练'" image="/scenes/sect-arena.png"
    :hotspots="[]" battle :battle-inspector="false">
    <template #world>
      <CombatField :equipment="view" :snapshot="snapshot" :hero="heroArt(game)" :hero-name="game.name"
        :realm="game.realm" :art="art" :healing="recovered" :pursuit="contact" :data-retreat="retreatWindow(view)"/>
      <CombatBar v-if="outcome==='ongoing' && !(round && result)" :turn="duel.turn" :battle="duel" :player="duel.hp" :player-max="duel.maxHp!"
        :enemy="duel.enemy" :enemy-max="duel.maxEnemy!" enemy-name="周雁回" :options="choices"
        :tell="foundationBattleCue(view)" :help="foundationBattleHint(view)" :busy="busy"
        retreat-label="收剑歇手" @move="play" @retreat="emit('close')">
        <template #result><p v-if="result" class="spar-result" role="status">{{result}}</p></template>
      </CombatBar>
      <aside v-else class="spar-end" role="status">
        <strong>{{round ? '周雁回收势，退回原处' : outcome==='win' ? '周雁回收剑揖手' : '你收住剑势，退回石线'}}</strong>
        <p>{{result}}</p><button @click="emit('close')">回到试剑石台</button>
      </aside>
    </template>
  </NarrativeStage>
</template>
<style scoped>
.spar-result {color:#f2dfaa;margin:.3em 0;}
.spar-end {position:absolute;z-index:6;left:5%;bottom:6%;max-width:85%;padding:14px 20px;pointer-events:auto;background:#152c25ef;border-left:2px solid #bda475;color:#f1ead6;}
.spar-end p {margin:.5em 0 1em;}
</style>
