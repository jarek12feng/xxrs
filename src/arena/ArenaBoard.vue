<script setup lang="ts">
import { adultAgeMonths } from "../hero-age";
import { characterArt, rivalArt } from '../presentation/art';
import { computed } from 'vue';
import type { Intent, State } from '../world';
import { arenaError, arenaPrizeText, currentRival, rivals } from '../social';
import { opponentRealmName, realmPressure } from '../realm-pressure';
import { practiceClue } from './formation';
import { trialBoard } from '../world-ambition';
import { withinPeerYears } from "./peer-dates";
import { canTakeFlag, flagMonths, flagNotice, flagRace, flagResult } from './escort-flag';

const props = defineProps<{ game: State; locked: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const arena = computed(() => props.game.social.arena);
const rival = computed(() => arena.value.wins < rivals.length ? currentRival(props.game) : null);
const observed = computed(() => arena.value.scouted.includes(arena.value.wins));
const ranking = computed(() => trialBoard(props.game));
const race = computed(() => flagRace(props.game));
const blocked = computed(() => arenaError(props.game));
import {useTraining} from "../scene2d/combat/training";
const training=useTraining();
</script>

<template>
  <div class="trial-board" aria-label="本届试剑榜">
    <strong>{{ game.name }} · {{ ranking.title }}</strong>
    <span>胜 {{ arena.wins }}/3　负 {{ arena.losses }}</span>
  </div>
  <article v-if="rival" class="rival-current">
    <h3>{{ rival.name }}{{ withinPeerYears(game) ? '' : '留影' }} · {{ opponentRealmName(rival) }} · {{ rival.style }}</h3>
    <p v-if="canTakeFlag(game)" class="pledge">可另争药车头旗。接约后 {{ flagMonths }} 个月内胜出，学磐石步。{{ withinPeerYears(game) ? '逾期巩砚掌旗，之后胜他仍可学横辙步。' : '逾期错过头旗，胜过留影仍可学横辙步。' }}两招都能过药谷与内府的逆流。</p>
    <p v-else-if="race" class="pledge" role="status">
      {{ flagNotice(game) }}{{ race.missed ? '胜他可学横辙步。' : ' · 胜者掌旗，习磐石步。' }}
    </p>
    <p v-if="observed" class="watching" role="status">{{ rival.story }}</p>
    <p v-if="game.realm === 0 && rival.stage > 0">{{ realmPressure(game, rival).description }}</p>
    <small>首胜 · {{ arenaPrizeText(game, arena.wins) }}</small>
    <div class="actions">
      <button v-if="canTakeFlag(game)" :disabled="locked" @click="emit('act', {type:'arenaScout',flag:true})">接下争旗之约 · 不耗月</button>
      <button v-if="!observed" :disabled="locked" @click="emit('act',{type:'arenaScout'})">观摩招式 · 不耗时间</button>
      <button v-else class="primary" :disabled="locked || !!blocked" @click="emit('act',{type:'arenaStart'})">登台挑战 · 一月 / 灵石 4</button>
    </div>
    <p v-if="(observed || game.age < adultAgeMonths) && blocked">{{ blocked }}</p>
    <small>六合内胜出。第四合起对手伤害 +2。落败伤势 +1，认负免伤，报名费不退。</small>
    <details v-if="observed">
      <summary>再看一遍身法</summary>
      <p>{{ practiceClue(arena.wins) }}</p>
      <small v-if="arena.wins && training">观摩后可推演首合。识阵后能看清下一合的伤害，攻守之后仍能判断败险。</small>
    </details>
  </article>
  <p v-else>{{ ranking.response }} {{ ranking.requirement }}</p>
  <details>
    <summary>看全榜与胜赏</summary>
    <p v-for="(foe, i) in rivals" :key="foe.name" class="roll"><img loading="lazy" :src="characterArt(rivalArt[foe.name]!)" alt="" />{{ foe.name }} · {{ i < arena.wins ? '已胜' : arenaPrizeText(game,i) }}</p>
    <p v-if="arena.flag?.won">{{ flagResult(game) }}</p>
    <p v-if="rival">{{ ranking.response }}</p>
  </details>
</template>

<style scoped>
.trial-board { display:flex; flex-wrap:wrap; gap:8px; justify-content:space-between; padding:8px 10px; border-bottom:1px solid #c3ad7655; }
.rival-current h3 { margin:10px 0; color:#ffe2a0; font-size:19px; }
.watching { color:#c3e8d9; }
.rival-current p { margin:7px 0; line-height:1.5; }
.rival-current small { display:block; font-size:14px; line-height:1.55; }
.pledge { padding:8px 11px; background:#774d2229; border-left:2px solid #e3b76b; }
.actions { display:flex; gap:8px; margin:10px 0; flex-wrap:wrap; }
.actions button { flex:1 1 156px; padding:9px; margin:0; white-space:normal; }
.roll { display:flex; align-items:center; gap:10px; }
.roll img { width:58px; height:78px; object-fit:contain; }
details { margin:10px 0; }
</style>
