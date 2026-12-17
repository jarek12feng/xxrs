<script setup lang="ts">
import GearPower from "../feedback/GearPower.vue";
import { computed } from "vue";
import { aptitudes, relics, techniques, type Intent, type State } from "../core";
import { formatStones } from "../economy";
import { hasCultivationKit } from "../initiation/rules";
import { monthlyStudy } from "../preparation-rates";
import { cultivationMonthlyGain, formatLifeMonths, realmStageLabel, remainingLifeMonths } from "../progression";
import CultivationStatus from "../CultivationStatus.vue";
import InjuryImpact from "../InjuryImpact.vue";
import SpiritSummary from "../spirit/SpiritSummary.vue";
import HeroPortrait from "./HeroPortrait.vue";
import "./collection.css";

const props = defineProps<{ game: State; busy: boolean }>();
const nextGain = computed(() => cultivationMonthlyGain(props.game));
const emit = defineEmits<{ act: [intent: Intent]; open: [panel: "skills" | "inventory" | "equipment"] }>();
</script>

<template>
  <section class="profile">
    <div class="identity">
      <HeroPortrait :gender="game.social.gender" :realm="game.realm" :age="game.age" />
      <div>
        <strong>{{ game.name }}</strong> {{ realmStageLabel(game) }} · {{ aptitudes[game.aptitude].name }}
        <CultivationStatus v-if="hasCultivationKit(game)" :game="game" />
      </div>
      <div class="lifetime">
        <b>剩余寿元 {{ formatLifeMonths(remainingLifeMonths(game)) }}</b>
        <small>年岁 / 寿元　{{ formatLifeMonths(game.age) }} / {{ formatLifeMonths(game.limit) }}</small>
      </div>
    </div>
    <nav v-if="hasCultivationKit(game)" aria-label="随身物品与功法">
      <button @click="emit('open', 'inventory')">
        {{ game.itemGrowth.ring ? '储物戒' : '储物袋' }}
        <small>灵石 {{ formatStones(game.stones) }}</small>
      </button>
      <button @click="emit('open', 'equipment')">
        装备 <small>{{ game.journey.equipped ? relics[game.journey.equipped].name : '未装备主器' }}</small>
      </button>
      <button @click="emit('open', 'skills')">
        功法 <small>{{ game.journey.main ? techniques[game.journey.main].name : '未选主修' }} · {{ game.journey.support ? techniques[game.journey.support].name : '未选辅修' }}</small>
      </button>
    </nav>
    <GearPower v-if="hasCultivationKit(game)" :game="game" />
    <div class="profile-columns">
      <section>
        <h3>根基与资质</h3>
        <dl>
          <div><dt>根骨</dt><dd>{{ game.root }}</dd><dd>{{ nextGain ? "下月吐纳 +" + nextGain : "下月吐纳无增益" }}</dd></div>
          <div><dt>悟性</dt><dd>{{ game.wisdom }}</dd><dd>{{ game.study >= 4 ? "心得已满" : "下月研读 +" + Math.min(4 - game.study, monthlyStudy(game.wisdom)) + " 心得" }}</dd></div>
          <div><dt>心得</dt><dd>{{ game.study }} / 4</dd><dd>修行 {{ formatLifeMonths(game.month) }}</dd></div>
          <div><dt>根基</dt><dd>{{ game.foundation }}</dd><dt>剑意</dt><dd>{{ game.mastery }}</dd></div>
          <div><dt>灵草</dt><dd>{{ game.herbs }}</dd><dt>筑基丹</dt><dd>{{ game.pills }}</dd></div>
        </dl>
        <slot />
      </section>
      <section>
        <h3>调养 <b>{{ game.injury ? '伤势 ' + game.injury : '无伤' }}</b></h3>
        <InjuryImpact v-if="game.injury" compact show-details :game="game" :busy="busy" @act="emit('act', $event)" />
        <h3>神识与御器</h3>
        <SpiritSummary :game="game" :busy="busy" @act="emit('act', $event)" />
      </section>
    </div>
  </section>
</template>

<style scoped>
.profile { color: #e8dec3; line-height: 1.55; font-variant-numeric: tabular-nums; }
.profile .identity {
  display: flex; gap: 16px; align-items: center; padding: 12px 18px;
  border-block: 1px solid #c3a36977;
  background: linear-gradient(90deg,#172b23ed,#182d24ad,#10251eeb), url("/scenes/moon-terrace.png") center 55% / cover;
}
.profile .hero-portrait { width: 68px; border-radius: 50%; }
.profile strong { color: #ffebbe; font-size: 1.45em; letter-spacing: .1em; margin-right: 10px; }
.lifetime { margin-left: auto; text-align: right; }
.profile small { display: block; font-size: .92em; color: #d5cfb8; }
.profile nav, .profile-columns { display: grid; gap: 12px; margin-top: 12px; }
.profile nav { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.modal .profile nav button { color: #f2d394; margin: 0; padding: 8px; background: #294537; }
.modal .profile nav button:hover { background: #3a5c49; border-color: #e4c383; }
.profile-columns { grid-template-columns: 1fr 1.15fr; gap: 24px; }
.modal .profile h3 { color: #ebcc90; font-size: 1.08em; margin: 0 0 8px; padding: 6px 0; border-bottom: 1px solid #bb9b5e70; }
.profile h3 b { font-size: .9em; float: right; color: #f6dfb8; }
.profile dl { margin: 0; }
.profile dl > div { display: grid; grid-template-columns: 4em 1fr 5em 1fr; padding: 8px; }
.profile dl > div:nth-child(odd) { background: #29423694; }
.profile dd { margin: 0; font-weight: 600; color: #f3daa7; }
.profile dd:nth-child(3) { grid-column: 3/-1; font-size: .92em; font-weight: normal; color: #bfdbc9; }
.profile :deep(.injury-impact button), .profile :deep(.spirit-summary button) { margin: 0; padding: 6px 10px; }
.profile :deep(.spirit-summary) { gap: 6px; }
@media (max-width: 780px) {
  .profile-columns, .profile nav { grid-template-columns: 1fr; }
  .profile .identity { flex-wrap: wrap; }
  .profile nav small { display: inline; margin-left: 8px; }
}
</style>
