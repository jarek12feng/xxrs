<script setup lang="ts">
import { computed } from 'vue';
import { techniques } from '../techniques/catalog';
import { floodPassage } from './high-water';
import VaultRetry from "./VaultRetry.vue";
import type { Intent, State } from '../world';
import { qiRoutes, qiSites } from './content';
import { qiPower, qiQuote } from './rules';
import type { QiRoute } from './state';
import { vaultPreparation } from './vault-preparation';

const props = defineProps<{ game: State; busy: boolean; invitation?: string }>();
const emit = defineEmits<{
  equip: [id: "guard" | "lantern"];
  act:[intent:Intent];
  enter: [action: `enter:${QiRoute}` | "enter:ledge"];
  cultivate: [];
  prepare: [];
  cave: [];
}>();
const site = qiSites[1];
const availableSupport = computed(() => props.game.journey.support ? [] :
  (['guard', 'lantern'] as const).filter(id => props.game.journey.known.includes(id)));
const road = computed(() => floodPassage(props.game));
const progress = computed(() => vaultPreparation(props.game));
const approaches = computed(() => progress.value.ready
  ? (Object.keys(qiRoutes) as QiRoute[]).map(route => {
    const action = `enter:${route}` as const;
    const quote = qiQuote(props.game, action);
    return {
      action, label: qiRoutes[route].name, error: quote.error,
      hint: route === 'medicine'
        ? `耗灵草 ${quote.settlement.cost.herbs} 株，气势上限 +12。`
        : qiRoutes[route].hint,
      vigor: qiPower(props.game, route).hp,
    };
  }) : []);
</script>

<template>
  <section class="vault-entry" aria-label="凝元内府行前">
    <button v-if="invitation && progress.trained" :disabled="busy" @click="emit('prepare')">
      回看{{ invitation }}的邀约 · 取到晶髓后失效
    </button>
    <template v-if="!progress.ready">
      <p>内府石台藏有凝元晶髓。入府前须备齐这三项。</p>
      <ul class="vault-conditions">
        <li>修为 {{ game.qi }} / {{ site.qi }} <small>{{ progress.qiMissing ? `还差 ${progress.qiMissing}` : '已达' }}</small></li>
        <li>青石遗府丹方与内府图 <small>{{ progress.hasMap ? '已取得' : '待取得' }}</small>
          <p v-if="progress.mapHint">{{ progress.mapHint }}</p>
        </li>
        <li>凝元历练 <small>{{ progress.trained ? '已走通一条' : '药谷、宗门、散修择一' }}</small></li>
      </ul>
      <div class="vault-navigation">
        <button v-if="progress.qiMissing || progress.canReturnAlone" :disabled="busy" @click="emit('cultivate')">回洞府</button>
        <button v-if="!progress.qiMissing && !progress.trained" :disabled="busy" @click="emit('prepare')">比较三条凝元历练</button>
      </div>
    </template>
    <template v-else>
      <VaultRetry v-if="game.qiJourney.vaultTrail" :game="game" :busy="busy" @enter="emit('enter','enter:ledge')" @act="emit('act',$event)" />
      <h4 v-if="game.qiJourney.vaultTrail">重走巡廊</h4>
      <div v-if="availableSupport.length" class="vault-support">
        <span>辅修空缺</span>
        <button v-for="id in availableSupport" :key="id" type="button" :disabled="busy"
          @click="emit('equip', id)">装配{{ techniques[id].name }} · {{ id === 'guard' ? '护体' : '辨影' }}</button>
      </div>
      <p v-else-if="!game.qiJourney.vaultTrail">过巡廊后可用淬脉行气穿阵，再战守台傀儡。</p>
      <p>入府一月，花 {{ site.fee }} 灵石。现有灵石 {{ game.stones }}、灵草 {{ game.herbs }} 株。</p>
      <div class="vault-approaches">
        <button v-for="option in approaches" :key="option.action"
          :disabled="busy || !!option.error" @click="emit('enter', option.action)">
          <strong>{{ option.label }}{{ option.error ? '' : ` · 入府气势 ${option.vigor}` }}</strong>
          <small>{{ option.hint }}</small>
          <small v-if="option.error">{{ option.error }}</small>
        </button>
      </div>
      <button v-if="approaches.every(option => option.error)" class="vault-resupply"
        :disabled="busy" @click="emit('cultivate')">回洞府筹备</button>
    </template>
    <aside class="vault-cave">
      <p v-if="road">{{ road.label }} · {{ road.cost }}。</p>
      <p v-if="progress.caveApplied">药窟护脉法已试成，入府护甲 +1{{ progress.notesDamage ? `、札记伤害 +${progress.notesDamage}` : '' }}。</p>
      <template v-else>
        <p>石涧药窟可选。护脉法入府护甲 +1，札记可增伤。</p>
        <button :disabled="busy" @click="emit('cave')">查看石涧药窟去路</button>
      </template>
    </aside>
  </section>
</template>

<style scoped>
.vault-entry p { margin: 0 0 7px; line-height: 1.45; }
.vault-conditions { padding-inline-start: 1.2em; margin: 8px 0; }
.vault-conditions li { margin-block: 5px; }
.vault-conditions li p { margin: 2px 0 0; font-size: var(--scene-panel-detail, 14px); }
.vault-entry .vault-conditions small { display: inline; margin-inline-start: .4em; }
.vault-support { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.vault-entry .vault-support button { width: auto; padding: 5px 8px; }
.vault-navigation { display: flex; flex-wrap: wrap; gap: 6px; }
.vault-approaches { display: grid; gap: 5px; }
.vault-approaches button { text-align: left; padding-block: 6px; }
.vault-entry .vault-approaches button:disabled { opacity: 1; background: #22352c; color: #d5d4c5; }
.vault-approaches small { display: block; }
.vault-resupply { margin-top: 6px; }
.vault-cave { border-top: 1px solid #ac966b66; margin-top: 8px; padding-top: 6px; }
</style>
