<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../world';
import { formatStones } from '../economy';
import { qiRoutes, qiSites } from './content';
import { qiPower, qiQuote } from './rules';
import { qiRoutePower } from './preparation';
import { qiEntryMedicineHerbs } from './entry';
import type { QiRoute } from './state';

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ enter: [action: `enter:${QiRoute}`] }>();
const site = qiSites[0];
const options = computed(() => (Object.keys(qiRoutes) as QiRoute[]).map(route => {
  const action = `enter:${route}` as const;
  return { action, ...qiRoutes[route], quote: qiQuote(props.game, action), vigor: qiPower(props.game, route).hp };
}));
const learned = computed(() => qiRoutePower(props.game));
</script>

<template>
  <section class="spring-entry" aria-label="淬脉泉入谷办法">
    <p>打过岩獾后，须带着余下的气势穿过逆流，再迎战青蟒取凝露草。</p>
    <p v-if="learned.medicine" class="spring-benefit">药谷守势已计入下方气势（+{{ learned.hp }}）。顺着妖兽起手守势，识兽护身可少承伤 2。</p>
    <p>入谷一月，花 {{ site.fee }} 灵石。现有灵石 {{ formatStones(game.stones) }}、灵草 {{ game.herbs }} 株。</p>
    <div class="spring-approaches">
      <button
        v-for="option in options"
        :key="option.action"
        :disabled="busy || !!option.quote.error"
        @click="emit('enter', option.action)"
      >
        <strong>{{ option.name }} · 入谷气势 {{ option.vigor }}</strong>
        <small>{{ option.hint }}</small>
        <small v-if="option.quote.error">{{ option.quote.error }}</small>
      </button>
    </div>
    <p v-if="game.journey.main === 'spring' && game.herbs >= qiEntryMedicineHerbs" class="spring-supply">
      若用药理护身，余 {{ game.herbs - qiEntryMedicineHerbs }} 株灵草可用来守势回气或过逆流。
    </p>
  </section>
</template>

<style scoped>
.spring-entry { line-height: 1.55; }
.spring-benefit { color: #f4dfaa; }
.spring-entry p { margin: 0 0 6px; line-height: 1.45; }
.spring-entry .spring-supply { margin: 7px 0 0; font-size: var(--scene-panel-detail, 14px); }
.spring-approaches { display: grid; gap: 5px; }
.spring-approaches button { text-align: left; white-space: normal; padding-block: 6px; }
.spring-entry .spring-approaches button:disabled { opacity: 1; background: #22352c; border-color: #8b927d; color: #d5d4c5; }
.spring-approaches small { display: block; margin-top: 2px; }
</style>
