<script setup lang="ts">
import { computed, ref } from 'vue';
import type { State } from '../world';
import { herbBundle } from "../economy/prices";
import { formatStones } from '../economy';
import { qiSites } from './content';
import { springCord } from "./caravan";
import { passageHerbs } from './passage';
import { qiRoutePower } from './preparation';
import { springEntryOptions, springEntryTactic } from './spring-entry';
import { qiEntryMedicineHerbs, knowsSpringBank, type SpringEntry } from './entry';

const props = defineProps<{ game: State; busy: boolean; herbReceipt?: string }>();
const emit = defineEmits<{ buyHerbs: []; enter: [action: SpringEntry] }>();
const cord = computed(() => springCord(props.game, props.game.month + 1));
const site = qiSites[0];
const canDrawRoots = computed(() => props.game.journey.main === 'spring' && props.game.growth.training.spring >= 1);
const known = computed(() => knowsSpringBank(props.game));
const useBank = ref(false);
const bank = computed(() => known.value && useBank.value);
const options = computed(() => springEntryOptions(props.game, bank.value));
const tactic = computed(() => springEntryTactic(props.game.journey.main));
const learned = computed(() => qiRoutePower(props.game));
</script>

<template>
  <section class="spring-entry" aria-label="淬脉泉入谷办法">
    <div v-if="known" class="paths" role="group" aria-label="入谷路径">
      <button :aria-pressed="!bank" @click="useBank = false">正路 · 再战岩獾</button>
      <button :aria-pressed="bank" @click="useBank = true">旧径 · 绕过岩獾</button>
    </div>
    <p v-if="bank">直抵回水，沿用上次战后气势（至多 {{ game.qiJourney.vigor }}）。<template v-if="!canDrawRoots">仍须迎战青蟒。</template></p>
    <p v-else-if="!canDrawRoots" class="spring-course"><strong>岩獾 → 逆流 → 青蟒</strong> 两战间气势不自动回满。</p>
    <p v-if="canDrawRoots" class="spring-course">到回水时留草一株，可引根取草避开青蟒，也会错过泉底机缘。</p>
    <p v-if="tactic" class="spring-tactic">{{ tactic }}</p>
    <p v-if="(learned.medicine && !bank) || game.qiJourney.people.beastLesson" class="spring-benefit">
      <template v-if="learned.medicine && !bank">药谷守势已计入下方气势（+{{ learned.hp }}）。</template>
      <template v-if="game.qiJourney.people.beastLesson">看准妖兽起手再守，识兽护身可少承伤 2。</template>
    </p>
    <p class="spring-supply">
      入谷一月，花 {{ site.fee }} 灵石。现有灵石 {{ formatStones(game.stones) }}、灵草 {{ game.herbs }} 株。
      <br><template v-if="cord">{{ cord === 'knotted' ? '季衡在泉边留了双结绳' : '此时启程，到泉边正赶上药队递绳' }}，可借力过水。</template>
      <template v-else>过逆流时，若选草药护脉须留 {{ passageHerbs }} 株灵草。</template>
    </p>
    <small v-if="herbReceipt" role="status">{{ herbReceipt }}</small>
    <button v-else-if="game.journey.main === 'spring' && game.herbs <= qiEntryMedicineHerbs &&
        game.stones >= site.fee + herbBundle.cost.stones"
      class="entry-herbs" :disabled="busy" @click="emit('buyHerbs')">
      补灵草 {{ herbBundle.reward.herbs }} 株 · 灵石 −{{ herbBundle.cost.stones }} · 不耗月
    </button>
    <div class="spring-approaches">
      <button
        v-for="option in options"
        :key="option.action"
        :disabled="busy || !!option.error"
        @click="emit('enter', option.action)"
      >
        <span class="spring-route">
          <strong>{{ option.name }} · {{ bank ? '抵达回水气势' : '入谷气势' }} {{ option.vigor }}</strong>
          <span v-if="option.herbsLeft !== null">余草 {{ option.herbsLeft }} 株</span>
        </span>
        <small v-if="bank && !option.error">循旧径出发 · {{ option.fare }}</small>
        <small v-else>{{ option.hint }}</small>
        <small v-if="option.error">{{ option.error }}<template v-if="game.journey.main === 'blade' && game.mastery < 4 && option.action.endsWith(':sword')">。回洞府选「修行与杂务 → 历练」，还差 {{ 4 - game.mastery }} 重。</template></small>
        <small v-else-if="canDrawRoots && !option.herbsLeft" class="spring-tactic">入谷后无草回气，也不能引根取草。</small>
      </button>
    </div>
  </section>
</template>

<style scoped>
.paths { display:flex; gap:5px; margin-bottom:6px }
.paths button { flex:1; padding:6px 2px }
.paths [aria-pressed=true] { border-color:#f8d798; color:#ffedbb; background:#465438 }
.spring-entry { line-height: 1.55; }
.spring-course strong, .spring-tactic, .spring-route > span { color: #f4dfaa; }
.spring-entry p { margin: 0 0 5px; line-height: 1.45; }
.spring-entry :is(.spring-supply, .spring-benefit) { font-size: var(--scene-panel-detail, 14px); }
.spring-route { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; }
.spring-route > span { margin-inline-start: auto; font-size: var(--scene-panel-detail, 14px); }
.entry-herbs { padding: 5px 9px; margin-bottom: 6px; color: #ffdfa3; }
.spring-approaches { display: grid; gap: 5px; }
.spring-approaches button { text-align: left; white-space: normal; padding-block: 6px; }
.spring-entry .spring-approaches button:disabled { opacity: 1; background: #22352c; border-color: #8b927d; color: #d5d4c5; }
.spring-approaches small { display: block; margin-top: 2px; }
@media (min-width: 960px) and (max-height: 800px) {
  .spring-entry p { margin-bottom: 2px; }
  .spring-entry .spring-approaches button { padding-block: 4px; }
  .spring-approaches small { margin-top: 0; line-height: 1.35; }
  .spring-entry .entry-herbs { margin-block: 0 3px; padding-block: 4px; }
}
</style>
