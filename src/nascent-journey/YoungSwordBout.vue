<script setup lang="ts">
import { computed, ref } from "vue";
import type { State } from "../world";
import type { BattleState, Move } from "../combat";
import { readiness } from "../combat/game";
import { heroArt } from "../presentation/art";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import CombatField from "../scene2d/combat/CombatField.vue";
import BattleSettlement from '../scene2d/combat/BattleSettlement.vue';
import type { journeyBattleReceipt } from './battle-aftermath';
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { challenger } from "./people-history";
import { peopleCopy, sparringTell, youngSwordRound, type PeopleMove } from "./old-acquaintances";
import { placeArt } from "./scene-points";

const props = defineProps<{ game: State; busy: boolean; finish?: { battle: BattleState; move?: Move }; outcome?: ReturnType<typeof journeyBattleReceipt> }>();
const emit = defineEmits<{ act: [{ type: "nascentJourney"; action: { kind: PeopleMove } }]; skip: []; continue: [] }>();
const moves = { guard: "answerYoungGuard", strike: "answerYoungStrike", discern: "answerYoungDiscern" } as const;
const lastMove = ref<Move>();
const duel = computed(() => props.game.nascentJourney.people?.duel ?? props.finish!.battle);
const battle = computed(() => ({
  id: "young-sword", turn: duel.value.turn, player: duel.value.hp, enemy: duel.value.enemy,
  enemyName: "守灯的后辈", enemyMax: challenger.hp, enemyImage: "/art/hero-male/foundation-guard.webp",
  effect: props.finish?.move ?? lastMove.value ?? "none",
}));
const options = computed(() => Object.entries(moves).map(([key, kind]) => ({
  id: key, label: peopleCopy(props.game, kind)[0],
  forecast: youngSwordRound(props.game, key as Move) ?? undefined,
})));
const autoBattle = computed(() => autoBattleContext(props.game, "young-sword", "",
  challenger.pattern[duel.value.turn % challenger.pattern.length] === "guard", 0));
function play(id: string) {
  if (props.busy || !Object.hasOwn(moves, id)) return;
  lastMove.value = id as Move;
  emit("act", { type:"nascentJourney", action:{kind:moves[lastMove.value]} });
}
</script>
<template>
  <NarrativeStage :image="placeArt.pass" title="青嶂雪廊 · 灯前约剑" stage-key="young-sword" :hotspots="[]" active="" goal="" battle :battle-inspector="false">
    <template #world>
      <i class="lamp" role="img" aria-label="后辈身后的值夜灯"/>
      <CombatField :equipment="game" :realm="game.realm" :snapshot="battle" :aftermath="outcome?.tone" :hero="heroArt(game.social.gender, game.realm)" :hero-name="game.name" @skip="emit('skip')"/>
      <CombatBar v-if="!finish" :turn="duel.turn" :player="duel.hp" :player-max="readiness(game,1).hp" :enemy="duel.enemy"
        :auto-battle="autoBattle"
        :enemy-max="challenger.hp" :enemy-name="battle.enemyName" :options="options" :busy="busy"
        :tell="sparringTell(game.nascentJourney, false)" retreat-label="收剑让他重新练过"
        @move="play" @retreat="emit('act',{type:'nascentJourney',action:{kind:'endYoungBout'}})">
        <template #result><p v-if="duel.turn" class="bout-receipt" role="status">{{ game.nascentJourney.note.replace(sparringTell(game.nascentJourney, false), '') }}</p></template>
      </CombatBar>
      <BattleSettlement v-if="outcome" :receipt="outcome" :final="battle" next-label="回到雪廊" @continue="emit('continue')"/>
    </template>
  </NarrativeStage>
</template>
<style scoped>
.lamp {position:absolute;left:78%;bottom:35%;height:5%;width:1.1%;background:radial-gradient(ellipse,#fff1aa,#bc762c 42%,#44392e 52% 70%,transparent 72%);filter:drop-shadow(0 0 .35rem #e2ad67);}
.bout-receipt {margin:.25rem 0;color:#f2e6bf;}
</style>
