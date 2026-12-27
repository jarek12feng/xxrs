<script setup lang="ts">
import {luPresent} from "./timeline/cultivators";
import { computed } from "vue";
import {
  opponents,
  challengeDetails,
  explorationError,
  aidError,
  type State,
  type Intent,
  type TrialPlace,
} from "./core";
const props = defineProps<{
  game: State;
  place: TrialPlace;
  locked: boolean;
}>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const encounter = computed(() => props.game.journey.encounters[props.place]);
const details = computed(() => challengeDetails(props.game, props.place));
</script>
<template>
  <section v-if="encounter && details" class="challenge-card" aria-label="商量过阵">
    <h3>{{ opponents[encounter.kind].name }}</h3>
    <p v-if="encounter.outcome === 'loss'" class="setback" role="status">
      上次未过阵。<span v-if="encounter.turns">交锋 {{ encounter.turns }} 合后退回。</span>你记得退路，养好伤还可以再来。
    </p>
    <p v-if="encounter.aid !== 'none'">
      {{ encounter.aid === 'mentor' ? '执事守住阵外，替你压住乱流。' : !luPresent(game)?'你依着陆家留下的剑式，在阵脚系牢了归绳。':'陆迟将归绳在腕上绕了两圈。“你先走，我在这头接你。”' }}
      护持已计入准备（+20）。
    </p>
    <div class="crossings">
      <button :disabled="locked || !!explorationError(game, place) || game.stones < 4"
        @click="emit('act', { type: 'challenge', place, mode: 'fight', duel:'open' })">
        {{ encounter.kind === 'guardian' ? '从瘴阵中闯过去' : '破开乌灯客的劫阵' }} · 逐合斗法
        <small>一月 · 灵石 4 · {{ details.damage ? "失手伤势 +" + details.damage : "失手不添伤" }}{{ game.stones < 4 ? ' · 灵石不足' : '' }}</small>
      </button>
      <button v-if="encounter.kind === 'guardian'"
        :disabled="locked || !!explorationError(game, place) || (!game.adventure.mist.garden && (game.herbs < 6 || game.study < 2))"
        @click="emit('act', { type: 'challenge', place, mode: 'parley' })">
        {{ game.adventure.mist.garden ? '凭救草旧交，请石角撤阵' : '带药向石角借道' }}
        <small>一月 · {{ game.adventure.mist.garden ? '不耗灵草' : '灵草 6 株 · 需心得 2' }} · 稳妥通行</small>
      </button>
    </div>
    <details><summary>查看闯阵准备 · {{ details.chance }}/100</summary>
      <p v-for="term in details.terms" :key="term.name">{{ term.name }} {{ term.value >= 0 ? "+" : "" }}{{ term.value }}</p>
      <p>准备越足，出手越重，护体越稳。八合内击退对手方可通行。</p>
    </details>
    <details v-if="encounter.aid === 'none'" class="aid-options">
      <summary>{{luPresent(game)?"找人护阵 · 可邀一人":"护阵之法 · 择一"}}</summary>
      <div class="crossings">
        <button :disabled="locked || !!aidError(game, place, 'mentor')" @click="emit('act', {type:'aid',place,helper:'mentor'})">
          请执事护持<small>{{ aidError(game, place, 'mentor') || '替你稳住阵脚 · 准备 +20' }}</small>
        </button>
        <button :disabled="locked || !!aidError(game, place, 'luchi')" @click="emit('act', {type:'aid',place,helper:'luchi'})">
          {{luPresent(game)?'与陆迟商定护阵':'照陆家剑谱护阵'}}<small>{{ aidError(game, place, 'luchi') || (luPresent(game)?'替你守住归绳 · 准备 +20':'按旧剑式系归绳 · 准备 +20') }}</small>
        </button>
      </div>
    </details>
  </section>
</template>
<style scoped>
.challenge-card { border:0; border-top:1px solid #97825577; border-radius:0; }
.challenge-card h3 { margin:0 0 6px; color:#efdfbc; }
.challenge-card p { margin:6px 0; line-height:1.6; }
.crossings { display:flex; flex-wrap:wrap; gap:8px; margin:10px 0 4px; }
.crossings button { display:grid; gap:4px; text-align:left; padding:9px 12px; color:#f1e4c6; border:1px solid #a89468; background:#223c32; }
.crossings button:disabled { opacity:.68; }
.crossings small { font-size:.84em; color:#d3cbb5; }
.challenge-card summary { padding:5px 0; cursor:pointer; color:#dfcfae; }
.setback { border-left:2px solid #c99869; padding-left:8px; }
</style>
