<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../world';
import { herbBundle } from "../economy/prices";
import { qiEntryMedicineHerbs } from "./entry";
import { formatStones } from '../economy';
import { qiSites } from './content';
import { springCord } from "./caravan";
import { passageHerbs } from './passage';
import { qiRoutePower } from './preparation';
import { springEntryOptions, springEntryTactic } from './spring-entry';
import type { QiRoute } from './state';

const props = defineProps<{ game: State; busy: boolean; herbReceipt?: string }>();
const emit = defineEmits<{ buyHerbs: []; enter: [action: `enter:${QiRoute}`] }>();
const cord = computed(() => springCord(props.game, props.game.month + 1));
const site = qiSites[0];
const options = computed(() => springEntryOptions(props.game));
const tactic = computed(() => springEntryTactic(props.game.journey.main));
const learned = computed(() => qiRoutePower(props.game));
</script>

<template>
  <section class="spring-entry" aria-label="淬脉泉入谷办法">
    <p class="spring-course"><strong>岩獾 → 逆流 → 青蟒</strong> 两战间气势不自动回满。</p>
    <p v-if="tactic" class="spring-tactic">{{ tactic }}</p>
    <p v-if="learned.medicine" class="spring-benefit">
      药谷守势已计入下方气势（+{{ learned.hp }}）。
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
          <strong>{{ option.name }} · 入谷气势 {{ option.vigor }}</strong>
          <span v-if="option.herbsLeft !== null">余草 {{ option.herbsLeft }} 株</span>
        </span>
        <small>{{ option.hint }}</small>
        <small v-if="option.error">{{ option.error }}</small>
      </button>
    </div>
  </section>
</template>

<style scoped>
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
